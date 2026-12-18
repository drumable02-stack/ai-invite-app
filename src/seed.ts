import { services } from "./data/services";
import type { Ticket } from "./model";

// A device can claim each code only once. Split the stock across distinct codes.
export const seed: Ticket[] = services.flatMap((s, i) => {
  const count = Math.min(3, s.stock);
  // Include previously shared copies in the demo capacity, never in availability.
  const capacity = Math.max(10, s.stock);
  return Array.from({ length: count }, (_, j) => {
    const left = Math.floor(s.stock / count) + (j < s.stock % count ? 1 : 0);
    return {
      id: j === 0 ? s.id : s.id + "-" + j,
      service: s.id,
      value: "AI-" + (83001 + i + j * 100),
      total: Math.floor(capacity / count) + (j < capacity % count ? 1 : 0),
      left,
      paused: false,
      reports: 0,
      reported: false,
      mine: false,
      received: false,
    };
  });
});
export function localTickets(saved: Ticket[] = [], now = Date.now()) {
  // Older local registrations have no timestamp. Start their clock on first load.
  const mine = saved
    .filter((t) => t.mine)
    .map((t) =>
      t.service === "muse" && t.localCreatedAt == null
        ? { ...t, localCreatedAt: now }
        : t,
    )
    .filter(
      (t) =>
        t.service !== "muse" || t.localCreatedAt! > now - 48 * 60 * 60 * 1000,
    );
  const byId = new Map(saved.map((t) => [t.id, t]));
  return [
    ...seed.map((t) => {
      const old = byId.get(t.id);
      if (old?.reported || (old?.received && old.reports > 0))
        return { ...old, received: false, reported: true, value: "" };
      if (!old?.received) return t;
      return {
        ...t,
        received: true,
        left: t.left - 1,
        reports: old.reports,
        reported: old.reports > 0,
      };
    }),
    ...mine,
  ];
}
