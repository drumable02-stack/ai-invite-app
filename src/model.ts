export const reportReasons = [
  "exhausted",
  "invalid",
  "connection",
  "phishing",
] as const;
export type ReportReason = (typeof reportReasons)[number];
export type ReportResult = "replaced" | "noStock" | "limit";
export const hour = 3600000;
export const dayKey = (now = Date.now()) =>
  new Date(now).toISOString().slice(0, 10);
export type Ticket = {
  recent?: number;
  expiresAt?: number;
  priorityUntil?: number;
  boostDay?: string;
  bonusDay?: string;
  id: string;
  service: string;
  value: string;
  total: number;
  left: number;
  paused: boolean;
  reported: boolean;
  reason?: ReportReason;
  reportResult?: ReportResult;
  reports: number;
  mine: boolean;
  received: boolean;
};
export type Action = {
  op:
    | "list"
    | "add"
    | "boost"
    | "share_bonus"
    | "claim"
    | "report"
    | "toggle"
    | "set_count"
    | "more"
    | "delete";
  id: string;
  value?: string;
  ref?: string;
  count?: number;
  reason?: ReportReason;
};
// Keep path, query, fragment and code case intact, including signed parameters.
export function normalizeInvite(input: string) {
  const text = input.trim();
  const link = text.match(/https:\/\/[^\s<>"“”‘’「」【】]+/i)?.[0];
  if (!link) return text;
  return link
    .replace(/[.,!;:。！、，）)\]}'’]+$/u, "")
    .replace(/^https:\/\/[^/?#]+/i, (host) => host.toLowerCase());
}
export function valid(value: string, domains?: string[]) {
  if (/^[A-Za-z0-9_-]{4,100}$/.test(value)) return true;
  const host = /^https:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)*)(?:[/?#][^\s\\]+)$/i
    .exec(value)?.[1]
    .toLowerCase();
  return !!host && !!domains?.some((d) => host === d || host.endsWith("." + d));
}
export const available = (t: Ticket) =>
  (!t.expiresAt || t.expiresAt > Date.now()) &&
  !t.reported &&
  !t.paused &&
  t.reports < 3 &&
  t.left > 0;
export function change(
  data: Ticket[],
  a: Action,
  uuid: string,
  domains?: string[],
) {
  const rows = data
    .filter((t) => !t.expiresAt || t.expiresAt > Date.now())
    .map((t) => ({ ...t }));
  const { id, op, count = 0 } = a;
  if (op === "list") return rows;
  if (op === "add") {
    const value = normalizeInvite(a.value ?? "");
    if (
      !valid(value, domains) ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 50
    )
      throw Error("초대 링크나 코드와 공유 횟수를 확인해 주세요.");
    if (rows.some((t) => t.service === id && t.value === value))
      throw Error("이미 등록된 초대장이에요.");
    rows.push({
      id: uuid,
      service: id,
      ...(id === "muse" ? { expiresAt: Date.now() + 48 * hour } : {}),
      value,
      total: count,
      left: count,
      mine: true,
      received: false,
      reports: 0,
      reported: false,
      paused: false,
    });
    return rows;
  }
  const t = rows.find((t) => t.id === id);
  if (op === "boost" || op === "share_bonus") {
    if (!t?.mine || !available(t)) throw Error("변경 권한 없음");
    const key = op === "boost" ? "boostDay" : "bonusDay";
    if (rows.some((x) => x.mine && x[key] === dayKey()))
      throw Error("DAILY_LIMIT");
    t.priorityUntil =
      Math.max(t.priorityUntil ?? 0, Date.now()) +
      (op === "boost" ? 24 : 12) * hour;
    rows.forEach((x) => {
      if (x.mine) x[key] = dayKey();
    });
    return rows;
  }
  if (op === "claim" || op === "report") {
    let original: Ticket | undefined;
    if (op === "report") {
      if (
        !t?.received ||
        t.reported ||
        !a.reason ||
        !reportReasons.includes(a.reason)
      )
        throw Error("신고 불가 또는 중복 신고");
      original = t;
      t.reported = true;
      t.reason = a.reason;
      t.received = false;
      t.value = "";
      if (++t.reports >= 3) t.paused = true;
      if (
        rows.filter(
          (x) => x.service === t.service && x.reportResult === "replaced",
        ).length >= 3
      ) {
        t.reportResult = "limit";
        return rows;
      }
    }
    const service = original?.service ?? id;
    const next = [...rows]
      .sort(
        (a, b) =>
          Number((b.priorityUntil ?? 0) > Date.now()) -
          Number((a.priorityUntil ?? 0) > Date.now()),
      )
      .find(
        (x) =>
          x.service === service &&
          (original || !a.ref || x.id === a.ref) &&
          available(x) &&
          !x.mine &&
          !x.received,
      );
    if (!next) {
      if (!original) throw Error("새로 받을 초대장이 없어요.");
      original.reportResult = "noStock";
      return rows;
    }
    next.left--;
    next.received = true;
    if (original) original.reportResult = "replaced";
  } else if (t?.mine && (t.reports < 3 || op === "delete")) {
    if (op === "toggle") t.paused = !t.paused;
    if (op === "set_count") {
      const used = t.total - t.left;
      if (!Number.isInteger(count) || count < Math.max(1, used) || count > 50)
        throw Error("수량은 1~50회이며 이미 배정된 횟수보다 적을 수 없어요.");
      t.total = count;
      t.left = count - used;
    }
    if (op === "more" && t.total < 50) {
      t.left++;
      t.total++;
    }
    if (op === "delete") return rows.filter((x) => x !== t);
  } else throw Error("처리할 수 없어요.");
  return rows;
}

export function matches(
  filter: import("./config/appPreset").Filter,
  status: string,
  left: number,
) {
  switch (filter) {
    case "all":
      return true;
    case "available":
      return left > 0;
    case "hot":
      return status === "HOT";
    case "new":
      return status === "NEW";
  }
}
export const needsAd = (op: Action["op"]) =>
  op !== "list" && op !== "report" && op !== "share_bonus";

export function reminders(rows: Ticket[], now = Date.now()) {
  return rows
    .filter(
      (t) =>
        t.mine &&
        t.service === "muse" &&
        t.left > 0 &&
        t.expiresAt &&
        t.expiresAt - 6 * hour > now,
    )
    .map((t) => ({ id: "muse:" + t.id, date: t.expiresAt! - 6 * hour }));
}
