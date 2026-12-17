import type { Service } from "./data/services";
import { valid, type Ticket } from "./model";

export function inviteUrl(value: string, service: Service) {
  return value.startsWith("https:") && valid(value, service.domains)
    ? value
    : service.home;
}

export async function openNewClaim(
  service: Service,
  previous: Ticket[],
  next: Ticket[],
  copy: (value: string) => Promise<boolean>,
  open: (url: string) => Promise<unknown>,
) {
  const received = new Set(previous.filter((t) => t.received).map((t) => t.id));
  const ticket = next.find(
    (t) => t.service === service.id && t.received && !received.has(t.id),
  );
  if (!ticket?.value) return;

  // Clipboard access can be denied on the web. The receipt still allows a retry.
  let copied = false;
  try {
    copied = await copy(ticket.value);
  } catch {
    copied = false;
  }
  try {
    await open(inviteUrl(ticket.value, service));
  } catch {
    return "openFail";
  }
  return copied ? "claimed" : "copyFail";
}
