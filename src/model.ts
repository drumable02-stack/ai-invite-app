export type Ticket = {
  id: string;
  service: string;
  value: string;
  total: number;
  left: number;
  paused: boolean;
  boost: boolean;
  reports: number;
  mine: boolean;
  received: boolean;
};
export type Action = {
  op:
    "list" | "add" | "claim" | "report" | "toggle" | "more" | "delete" | "pin";
  id: string;
  value?: string;
  count?: number;
  boost?: boolean;
};
export function valid(value: string, domains?: string[]) {
  const match = /^https:\/\/([a-z0-9.-]+)\/[^\s\\]+$/.exec(value);
  return match
    ? !!domains?.includes(match[1])
    : /^[A-Za-z0-9_-]{4,100}$/.test(value);
}
export const available = (t: Ticket) =>
  !t.paused && t.reports < 3 && t.left > 0;
export function change(
  data: Ticket[],
  a: Action,
  uuid: string,
  domains?: string[],
) {
  const rows = data.map((t) => ({ ...t }));
  const { id, op, count = 0, value = "" } = a;
  if (op === "list") return rows;
  if (op === "add") {
    if (
      !valid(value, domains) ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 50
    )
      throw Error(
        "허용 도메인의 HTTPS 링크 또는 영문·숫자·_·- 코드(4~100자)와 1~50회를 입력하세요.",
      );
    if (rows.some((t) => t.service === id && t.value === value))
      throw Error("이미 등록된 초대장이에요.");
    rows.push({
      id: uuid,
      service: id,
      value,
      total: count,
      left: count,
      mine: true,
      received: false,
      reports: 0,
      boost: !!a.boost,
      paused: false,
    });
    return rows;
  }
  const t = rows.find((t) => t.id === id);
  if (op === "claim") {
    const next = rows
      .filter((x) => x.service === id && available(x) && !x.mine && !x.received)
      .sort((x, y) => Number(y.boost) - Number(x.boost))[0];
    if (!next) throw Error("새로 받을 초대장이 없어요.");
    next.left--;
    next.received = true;
  } else if (op === "report" && t?.received) {
    if (t.reports) throw Error("이미 신고했어요.");
    t.reports++;
  } else if (t?.mine && t.reports < 3) {
    if (op === "toggle") t.paused = !t.paused;
    if (op === "more" && t.total < 50) {
      t.left++;
      t.total++;
    }
    if (op === "delete") return rows.filter((x) => x !== t);
    if (op === "pin") t.boost = true;
  } else throw Error("처리할 수 없어요.");
  return rows;
}
