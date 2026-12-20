import { services } from "./data/services";
export const landing = "https://drumable02-stack.github.io/ai-invite-app/";
export function inviteLink(service: string, id: string) {
  return (
    landing +
    "?ai=" +
    encodeURIComponent(service) +
    "&ref=" +
    encodeURIComponent(id)
  );
}
export function routeFor(path: string) {
  try {
    const u = new URL(path, "https://local.invalid");
    const ai = u.searchParams.get("ai");
    if (!services.some((s) => s.id === ai)) return path;
    const ref = u.searchParams.get("ref");
    return (
      "/?ai=" +
      ai +
      (ref && /^[a-z0-9-]{1,64}$/i.test(ref) ? "&ref=" + ref : "")
    );
  } catch {
    return "/";
  }
}
