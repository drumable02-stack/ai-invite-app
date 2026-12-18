// Live check of the ai-invite Supabase backend (anonymous auth + invite RPC).
// Usage: node scripts/verify-supabase.mjs   (reads EXPO_PUBLIC_* from .env)
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(new URL("../.env", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.trim() && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const url = env.EXPO_PUBLIC_SUPABASE_URL;
const key = env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const mk = async () => {
  const c = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await c.auth.signInAnonymously();
  if (error) throw new Error("익명 로그인 실패: " + error.message);
  return { c, uid: data.user.id };
};
const call = async (c, a) => {
  const { data, error } = await c.rpc("invite", { a });
  if (error) throw new Error(`${a.op} 실패: ${error.message}`);
  return data;
};
const out = {};
try {
  const A = await mk();
  out.anon_login = "OK";
  out.uid_A = A.uid;

  const empty = await call(A.c, { op: "list" });
  out.list_initial = empty;
  if (!Array.isArray(empty)) throw new Error("list가 배열이 아님");

  const added = await call(A.c, { id: "pickle", op: "add", value: "testverify01", count: 2 });
  const mine = added.filter((r) => r.mine);
  out.add = mine.length === 1 ? { id: mine[0].id, left: mine[0].left, total: mine[0].total } : added;
  const tid = mine[0]?.id;

  const B = await mk();
  out.uid_B = B.uid;
  const seenByB = (await call(B.c, { op: "list" })).find((r) => r.id === tid);
  out.before_claim_value_hidden = seenByB?.value === "";

  const claimed = await call(B.c, { id: "pickle", op: "claim" });
  const got = claimed.find((r) => r.id === tid);
  out.claim = { received: got?.received, value: got?.value, left: got?.left };

  await call(A.c, { id: tid, op: "more" });
  out.more_total = (await call(A.c, { op: "list" })).find((r) => r.id === tid)?.total;

  const reported = await call(B.c, { id: tid, op: "report", reason: "exhausted" });
  out.report = reported.find((r) => r.id === tid)?.reported;

  const { error: srErr } = await B.c.rpc("submit_service_request", {
    p_name: "테스트 서비스 검증",
  });
  out.submit_service_request = srErr ? "실패: " + srErr.message : "OK";
  const { error: dupErr } = await B.c.rpc("submit_service_request", {
    p_name: "테스트 서비스 검증",
  });
  out.submit_duplicate_blocked = dupErr?.message ?? "중복이 막히지 않음";

  const { error: badErr } = await A.c.rpc("invite", { a: { op: "add", id: "pickle", value: "x" } });
  out.bad_code_rejected = badErr?.message ?? "잘못된 코드가 통과됨";

  out.ticket_id = tid;
  out.users = [A.uid, B.uid];
} catch (e) {
  out.error = e.message;
}
console.log(JSON.stringify(out, null, 2));
process.exit(out.error ? 1 : 0);
