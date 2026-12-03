export const channels = ["direct", "organic_search", "ai_referral", "paid", "social", "email", "campaign", "referral", "unknown"] as const;
export const sources = ["direct", "google", "bing", "yahoo", "duckduckgo", "chatgpt", "perplexity", "gemini", "copilot", "claude", "instagram", "facebook", "linkedin", "youtube", "other", "unknown"] as const;
export type Acquisition = { channel: typeof channels[number]; source: typeof sources[number]; landing_path: string };
export const clickContexts = ["general", "product", "solution", "compare", "catalog_empty", "card", "detail", "footer", "contact_info", "article", "learn", "learn_search", "plan", "navbar", "hero", "final_cta", "contact"] as const;
export type ClickContext = typeof clickContexts[number];

const providers: Record<string, Acquisition["source"]> = {
  "google.com": "google", "google.co.id": "google", "bing.com": "bing", "yahoo.com": "yahoo", "duckduckgo.com": "duckduckgo",
  "chatgpt.com": "chatgpt", "chat.openai.com": "chatgpt", "perplexity.ai": "perplexity", "gemini.google.com": "gemini",
  "copilot.microsoft.com": "copilot", "claude.ai": "claude", "instagram.com": "instagram", "facebook.com": "facebook",
  "linkedin.com": "linkedin", "youtube.com": "youtube", "youtu.be": "youtube",
};
const pathPattern = /^\/(?:$|(?:about|contact|plan|privasi)$|(?:solutions|news)(?:\/[a-z0-9-]+)?$|products(?:\/(?:c\/)?[a-z0-9-]+)?$|learn(?:\/[a-z0-9-]+){0,3}$)/;

// Keep only public route patterns. A query, hash, e-mail, phone-like identifier,
// unknown route or admin path must never enter measurement or CRM attribution.
export function publicPath(input: unknown): string {
  if (typeof input !== "string") return "/other";
  if (!input.startsWith("/") || input.startsWith("//")) return "/other";
  const path = (input.split(/[?#]/, 1)[0] ?? "").replace(/\/$/, "") || "/";
  return path.length <= 200 && pathPattern.test(path) && !/\d{7,}/.test(path) ? path : "/other";
}

function provider(host: string): Acquisition["source"] {
  const value = host.toLowerCase().replace(/^www\./, "");
  if (sources.some((s) => s !== "direct" && s === value)) return value as Acquisition["source"];
  if (value === "openai") return "chatgpt";
  // Match more specific hosts (e.g. gemini.google.com) before their parent.
  const exact = providers[value];
  if (exact) return exact;
  return Object.entries(providers).find(([domain]) => value.endsWith("." + domain))?.[1] ?? "other";
}

export function classifyAcquisition(href: string, referrer: string): Acquisition {
  const url = new URL(href);
  const landing_path = publicPath(url.pathname);
  let refHost = "";
  try { refHost = new URL(referrer).hostname; } catch { /* No external referrer supplied. */ }
  const tagged = url.searchParams.get("utm_source")?.toLowerCase();
  const medium = url.searchParams.get("utm_medium")?.toLowerCase() ?? "";
  const source = tagged ? provider(tagged) : refHost ? provider(refHost) : "direct";
  let channel: Acquisition["channel"];
  if (url.searchParams.has("gclid") || url.searchParams.has("msclkid") || /^(cpc|ppc|paid|paid_search|paid_social|display|cpm)$/.test(medium)) channel = "paid";
  else if (medium === "email") channel = "email";
  else if (["chatgpt", "perplexity", "gemini", "copilot", "claude"].includes(source)) channel = "ai_referral";
  else if (["social", "organic_social"].includes(medium) || ["instagram", "facebook", "linkedin", "youtube"].includes(source)) channel = "social";
  else if (medium === "organic" || (!tagged && ["google", "bing", "yahoo", "duckduckgo"].includes(source))) channel = "organic_search";
  else if (tagged || medium) channel = "campaign";
  else if (!refHost) channel = "direct";
  else channel = refHost === url.hostname ? "unknown" : "referral";
  const origin = url.searchParams.has("gclid") ? "google" : url.searchParams.has("msclkid") ? "bing" : source;
  return { channel, source: origin === "direct" && channel !== "direct" ? "other" : origin, landing_path };
}

export function readAcquisition(value: unknown): Acquisition | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Partial<Acquisition>;
  if (!data.channel || !channels.includes(data.channel) || !data.source || !sources.includes(data.source)) return null;
  if (typeof data.landing_path !== "string" || data.landing_path !== publicPath(data.landing_path)) return null;
  return { channel: data.channel, source: data.source, landing_path: data.landing_path };
}

const storageKey = "acta.inquiry.first-touch.v1";
let currentTouch: Acquisition | null = null;

// A tab's first public landing survives client navigation and reloads. No cross-visit identifier.
export function firstTouch(): Acquisition {
  if (typeof window === "undefined") return { channel: "unknown", source: "unknown", landing_path: "/other" };
  if (currentTouch) return currentTouch;
  try {
    const saved = readAcquisition(JSON.parse(window.sessionStorage.getItem(storageKey) ?? "null"));
    if (saved) return currentTouch = saved;
  } catch { /* Storage may be unavailable in private browsing. */ }
  const navigation = window.performance?.getEntriesByType?.("navigation")[0];
  currentTouch = classifyAcquisition(navigation?.name || window.location.href, document.referrer);
  try { window.sessionStorage.setItem(storageKey, JSON.stringify(currentTouch)); } catch { /* Keep the in-memory copy. */ }
  return currentTouch;
}
