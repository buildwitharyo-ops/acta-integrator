import { retiredToolDestination } from "./links";

/** A relative Location keeps the visitor on the same browser-storage origin,
 * including reverse-proxy hostnames and local 127.0.0.1 previews. */
export function redirectRetiredTool(request: Request): Response {
  const url = new URL(request.url);
  const location = retiredToolDestination(url.pathname, Boolean(url.search));
  if (!location) return new Response(null, { status: 404 });
  return new Response(null, { status: 308, headers: { Location: location } });
}
