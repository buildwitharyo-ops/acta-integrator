import { beforeEach, expect, it, vi } from "vitest";
import { submitLead } from "@/lib/actions/leads";

const { from, forward, notify } = vi.hoisted(() => ({ from: vi.fn(), forward: vi.fn(), notify: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from }) }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/acta-os", () => ({ forwardLeadToActaOs: forward }));
vi.mock("@/lib/notify", () => ({ notifyOwnerOfLead: notify }));

const id = "38eb3bef-582e-4986-abda-5f1578cba3fe";
const attribution = { channel: "ai_referral", source: "perplexity", landing_path: "/solutions/smart-meeting-room" };
function input() {
  const fd = new FormData();
  for (const [key, value] of Object.entries({
    name: "Test Inquiry", email: "isolated@example.invalid", form_type: "contact_form", page_url: "/contact",
    acquisition: JSON.stringify(attribution), submission_id: id,
  })) fd.set(key, value);
  return fd;
}
type Row = Record<string, unknown>;
let records: Map<string, Row>;
let insertFailure: boolean;
beforeEach(() => {
  records = new Map(); insertFailure = false;
  notify.mockReset().mockResolvedValue(undefined);
  forward.mockReset().mockResolvedValue({ ok: true });
  from.mockReset().mockImplementation((table: string) => {
    if (table === "lead_throttle") return {
      select: () => ({ eq: () => ({ maybeSingle: async () => ({data:null}) }) }),
      insert: async () => ({}),
    };
    if (table !== "leads") throw Error("unexpected table");
    return {
      select: () => ({ eq: (_key: string, value: string) => ({ maybeSingle: async () => ({data:records.get(value) ?? null}) }) }),
      insert: (row: Row) => ({ select: () => ({ single: async () => {
        if (insertFailure) return { data: null, error: { code: "unavailable" } };
        if (records.has(String(row.id))) return { data: null, error: { code: "23505" } };
        records.set(String(row.id), row);
        return { data: { id: row.id }, error: null };
      } }) }),
      update: () => ({ eq: async () => ({}) }),
    };
  });
});
it("acknowledges one durable row, stable CRM reference and one notification under concurrent retries", async () => {
  const [first, repeated] = await Promise.all([submitLead(input()), submitLead(input())]);
  expect(first).toEqual({ ok:true, leadId:id }); expect(repeated).toEqual(first);
  expect(records.size).toBe(1);
  expect(records.get(id)).toMatchObject({ acquisition_channel:"ai_referral", acquisition_source:"perplexity", landing_path:attribution.landing_path });
  expect(forward).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ website_lead_id:id, acquisition:attribution }));
  expect(notify).toHaveBeenCalledTimes(1);
  expect(await submitLead(input())).toEqual(first);
  expect(notify).toHaveBeenCalledTimes(1);
});
it("does not accept changed payload on replay of a used ID", async () => {
  await submitLead(input());
  const fd = input(); fd.set("message", "different");
  expect((await submitLead(fd)).ok).toBe(false);
  expect(forward).toHaveBeenCalledTimes(1);
});
it("keeps validation, honeypots and failed inserts out of real conversion counts", async () => {
  const bot = input(); bot.set("website", "bot");
  expect(await submitLead(bot)).toEqual({ ok:true, leadId:null });
  const invalid = input(); invalid.delete("email");
  expect((await submitLead(invalid)).ok).toBe(false);
  insertFailure = true;
  expect((await submitLead(input())).ok).toBe(false);
  expect(records.size).toBe(0);
  expect(forward).not.toHaveBeenCalled(); expect(notify).not.toHaveBeenCalled();
});
it("continues to accept old forms and marks absent attribution as unknown", async () => {
  const legacy = input(); legacy.delete("submission_id"); legacy.delete("acquisition");
  const result = await submitLead(legacy);
  expect(result.ok && result.leadId).toMatch(/^[\da-f-]{36}$/);
  expect([...records.values()][0]).toMatchObject({ acquisition_channel:null, acquisition_source:null, landing_path:null });
});
