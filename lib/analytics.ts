import { clickContexts, firstTouch, publicPath, type ClickContext } from "@/lib/inquiry-attribution";

declare global {
  interface Window {
    gtag?: (command: string, ...args: unknown[]) => void;
  }
}

export type AnalyticsEvent =
  | "whatsapp_click" | "generate_lead" | "quote_request"
  | "compare_add" | "compare_view" | "catalog_filter" | "cta_click"
  | "plan_open" | "plan_first_edit" | "plan_summary_open" | "plan_inquiry_started";

// Only the optional GA4 transport is shared by all events. Canonical input has no
// free-text query, UTM value, phone, draft message, or contact details.
export function trackEvent(name: AnalyticsEvent, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const { query, ...safe } = params;
  if (typeof query === "string") safe.query_length = query.length;
  window.gtag?.("event", name, {
    ...safe,
    page_location: window.location.origin + publicPath(window.location.pathname),
  });
}

export function trackWhatsApp(context: string, detail: Record<string, string | null> = {}) {
  const safeContext = clickContexts.includes(context as ClickContext) ? context as ClickContext : "general";
  const acquisition = firstTouch();
  const body = JSON.stringify({
    id: crypto.randomUUID(), context: safeContext, page_path: publicPath(window.location.pathname), acquisition,
  });
  const send = () => fetch("/api/inquiry/whatsapp-click", {
    method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true, referrerPolicy: "origin",
  });
  // Reuse the action ID on a network retry. Opening WhatsApp must never wait on analytics.
  void send().catch(() => send()).catch(() => {});
  trackEvent("whatsapp_click", { ...detail, context: safeContext, acquisition_channel: acquisition.channel, acquisition_source: acquisition.source });
}
