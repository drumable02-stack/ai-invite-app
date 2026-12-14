import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { valid, change, Ticket } from "../src/model";
import { sql } from "../scripts/sql";
test("허용 도메인 및 코드 검증", () => {
  for (const value of [
    "http://manus.im/x",
    "https://manus.im.evil/x",
    "https://manus.im@evil/x",
    "bad",
    "abcd ",
  ])
    assert.equal(valid(value, ["manus.im"]), false);
  assert.ok(valid("https://manus.im/test", ["manus.im"]));
});
test("로컬 수량과 중복, 소유권, 우선 배정", () => {
  const a = { op: "add", value: "abcd", count: 1, id: "cue" } as const;
  const r = change([], a, "1");
  assert.throws(() => change(r, a, "2"));
  assert.throws(() => change([], { ...a, count: 51 }, "2"));
  const claim = { op: "claim", id: "cue" } as const;
  assert.throws(() => change(r, claim, ""));
  const other = { ...r[0], mine: false };
  const next = change([other, { ...other, id: "2", boost: true }], claim, "");
  assert.deepEqual(
    next.map((t) => t.left),
    [1, 0],
  );
  assert.throws(() => change(next, { op: "delete", id: "2" }, ""));
});
test("PostgreSQL RPC 보호, 배정, 신고 정지 및 기록 보존", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      "create role anon; create role authenticated; create schema auth; create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;" +
        sql,
    );
    async function call(user: number, op: string, id: string, extra = {}) {
      await db.exec(
        "set test.uid='00000000-0000-4000-a000-00000000000" + user + "'",
      );
      return (
        await db.query<{ items: Ticket[] }>("select invite($1::jsonb) items", [
          JSON.stringify({ op, id, ...extra }),
        ])
      ).rows[0].items;
    }
    const a = { value: "https://manus.im/test", count: 4 };
    await assert.rejects(call(1, "add", "cue", a));
    const [{ id }] = await call(1, "add", "manus", a);
    await assert.rejects(call(2, "add", "manus", a));
    assert.equal((await call(2, "list", ""))[0].value, "");
    await assert.rejects(call(2, "delete", id));
    const [single] = await call(1, "add", "cue", {
      value: "SINGLE",
      count: 1,
      boost: true,
    });
    assert.equal(single.left, 1);
    assert.equal((await call(5, "claim", "cue"))[0].left, 0);
    await assert.rejects(call(6, "claim", "cue"));
    await call(1, "more", single.id);
    await call(1, "toggle", single.id);
    await assert.rejects(call(6, "claim", "cue"));
    await call(1, "toggle", single.id);
    await call(6, "claim", "cue");
    await call(1, "delete", single.id);
    for (const i of [2, 3, 4]) {
      assert.equal((await call(i, "claim", "manus"))[0].value, a.value);
      await assert.rejects(call(i, "claim", "manus"));
      await call(i, "report", id);
      await assert.rejects(call(i, "report", id));
    }
    await assert.rejects(call(5, "claim", "manus"));
    await assert.rejects(call(1, "toggle", id));
    await call(1, "delete", id);
    assert.equal((await call(2, "list", ""))[0].value, a.value);
  } finally {
    await db.close();
  }
});
