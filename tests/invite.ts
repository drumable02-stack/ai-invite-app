import { openNewClaim, inviteUrl } from "../src/claim";
import {
  catalog,
  languages,
  matchLanguage,
  errorKey,
  translator,
  type Key,
} from "../src/i18n";
import { services, serviceName, guideFor } from "../src/data/services";
import { normalizeRequest, submitAfterAd } from "../src/request";

import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import {
  matches,
  needsAd,
  normalizeInvite,
  valid,
  change,
  Ticket,
} from "../src/model";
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
test("공유 문구에서 HTTPS 링크를 추출하고 코드와 링크의 대소문자를 보존한다", () => {
  assert.equal(normalizeInvite(" \r\n Ab_cd-12 \t"), "Ab_cd-12");
  assert.equal(
    normalizeInvite(
      "초대합니다!\n(HTTPS://Pickle.COM/i/ABC?token=X%2By&x=3#Go).\n지금 가입하세요",
    ),
    "https://pickle.com/i/ABC?token=X%2By&x=3#Go",
  );
  for (const length of [3, 4, 100, 101])
    assert.equal(valid("A".repeat(length)), length === 4 || length === 100);
  for (const { home, domains } of services) {
    const host = new URL(home).hostname;
    assert.ok(valid("https://" + host + "/i/ABC", domains));
    assert.ok(valid("https://invite." + host + "/i/ABC", domains));
    for (const bad of [
      "evil" + host.split(".").slice(-2).join("."),
      host + ".evil.test",
      host + "@evil.test",
      host + "\\.evil.test",
    ])
      assert.ok(!valid("https://" + bad + "/i/ABC", domains));
  }
});
const inviteLinks = [
  ["pickle", "https://pickle.com/i/Ab12"],
  ["duet", "https://claude.ai/referral/XYZ?via=invite"],
  ["guest", "https://share.claude.ai/referral/test"],
  ["cue", "https://cue.im?invite=Ab12"],
] as const;
test("피클과 클로드 공유 문구를 등록하면 URL만 저장하고 중복을 막는다", () => {
  for (const [id, url] of inviteLinks) {
    const domains = services.find((s) => s.id === id)!.domains;
    const a = {
      id,
      op: "add",
      value: "초대 링크입니다.\n" + url + "\n가입하기",
      count: 1,
    } as const;
    const rows = change([], a, "1", domains);
    assert.equal(rows[0].value, url);
    assert.throws(
      () => change(rows, { ...a, value: url }, "2", domains),
      /이미 등록/,
    );
  }
});
test("로컬 수량과 중복, 소유권, 등록 순서", () => {
  const a = { op: "add", value: "abcd", count: 1, id: "cue" } as const;
  const r = change([], a, "1");
  assert.throws(() => change(r, a, "2"));
  assert.throws(() => change([], { ...a, count: 51 }, "2"));
  const claim = { op: "claim", id: "cue" } as const;
  assert.throws(() => change(r, claim, ""));
  const other = { ...r[0], mine: false };
  assert.deepEqual(
    change([...r, { ...other, id: "keep" }], { op: "delete", id: "1" }, "").map(
      (t) => t.id,
    ),
    ["keep"],
  );
  const next = change([other, { ...other, id: "2" }], claim, "");
  assert.deepEqual(
    next.map((t) => t.left),
    [0, 1],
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
    await call(1, "list", "");
    await db.exec("set role authenticated");
    await assert.rejects(db.query("select * from public.service_requests"));
    await assert.rejects(db.query("select submit_service_request('   ')"));
    await db.query("select submit_service_request('My AI', null, true)");
    await db.query("select submit_service_request(' My  AI ', '설명')");
    await assert.rejects(db.query("select submit_service_request('my ai')"));
    await assert.rejects(
      db.query("select submit_service_request('MY AI',null,true)"),
    );
    await db.exec("reset role");
    await call(2, "list", "");
    await db.query("select submit_service_request('My AI')");
    assert.equal(
      (await db.query("select * from public.service_requests")).rows.length,
      2,
    );
    await db.exec("set role anon");
    await assert.rejects(db.query("select submit_service_request('anon')"));
    await db.exec("reset role");
    const a = { value: "https://manus.im/test", count: 4 };
    await assert.rejects(call(1, "add", "cue", a));
    const [{ id }] = await call(1, "add", "manus", a);
    await assert.rejects(call(2, "add", "manus", a));
    assert.equal((await call(2, "list", ""))[0].value, "");
    await assert.rejects(call(2, "delete", id));
    const [, single] = await call(1, "add", "cue", {
      value: "SINGLE",
      count: 1,
    });
    assert.equal(single.left, 1);
    assert.equal((await call(5, "claim", "cue"))[1].left, 0);
    await assert.rejects(call(6, "claim", "cue"));
    await call(1, "more", single.id);
    await call(1, "toggle", single.id);
    await assert.rejects(call(6, "claim", "cue"));
    await call(1, "toggle", single.id);
    await call(6, "claim", "cue");
    const resize = (count: unknown) =>
      call(1, "set_count", single.id, { count });
    const revision = async () =>
      Number(
        (
          await db.query<{ revision: number }>(
            "select revision from public.inventory_clock where singleton",
          )
        ).rows[0].revision,
      );
    const before = await revision();
    await assert.rejects(call(2, "set_count", single.id, { count: 3 }));
    for (const invalid of [undefined, null, 0, 1, 51, 3.5, "4"])
      await assert.rejects(resize(invalid));
    assert.equal(await revision(), before);
    const expanded = (await resize(50))[1];
    assert.deepEqual([expanded.total, expanded.left], [50, 48]);
    assert.equal(await revision(), before + 1);
    await call(1, "toggle", single.id);
    const reduced = (await resize(2))[1];
    assert.deepEqual(
      [reduced.total, reduced.left, reduced.paused],
      [2, 0, true],
    );
    await call(1, "delete", single.id);
    await assert.rejects(resize(4));
    for (const i of [2, 3, 4]) {
      assert.equal((await call(i, "claim", "manus"))[0].value, a.value);
      await assert.rejects(call(i, "claim", "manus"));
      assert.equal((await call(i, "list", ""))[0].reported, false);
      await call(i, "report", id, { reason: "invalid" });
      assert.equal((await call(i, "list", ""))[0].reported, true);
      await assert.rejects(call(i, "report", id, { reason: "invalid" }));
    }
    await assert.rejects(call(5, "claim", "manus"));
    await assert.rejects(call(1, "set_count", id, { count: 5 }));
    await assert.rejects(call(1, "toggle", id));
    await call(1, "delete", id);
    assert.equal((await call(2, "list", ""))[0].value, "");
    await db.exec("update public.providers set domains='{}' where id='pickle'");
    await db.exec(
      readFileSync("supabase/migrations/202612150001_invite_links.sql", "utf8"),
    );
    // Simulate upgrading a v1.0.1 installation with existing receipts.
    await db.exec(
      "alter table public.receipts drop column reason, drop column report_result; delete from public.providers where id in ('momo','bird','click')",
    );
    const upgrade = readFileSync(
      "supabase/migrations/202612180001_report_replace.sql",
      "utf8",
    );
    await db.exec(upgrade);
    await db.exec(upgrade);
    assert.equal(
      (await call(2, "list", "")).find((t) => t.id === id)?.received,
      false,
    );
    for (const service of ["bird", "click", "momo"]) {
      await call(2, "add", service, { value: "MINE" + service, count: 1 });
      for (let i = 0; i < (service === "momo" ? 1 : 5); i++)
        await call(1, "add", service, {
          value: "CODE" + service + i,
          count: 3,
        });
      const initial = await call(2, "claim", service);
      let current = initial.find((t) => t.service === service && t.received)!;
      assert.ok(!current.mine);
      await assert.rejects(
        call(3, "report", current.id, { reason: "invalid" }),
      );
      await assert.rejects(call(2, "report", current.id, { reason: "bogus" }));
      for (const reason of ["exhausted", "invalid", "connection", "phishing"]) {
        const next = await call(2, "report", current.id, { reason });
        const removed = next.find((t) => t.id === current.id)!;
        assert.equal(removed.value, "");
        assert.ok(removed.reported && !removed.received);
        const receipt = await db.query<{ reason: string }>(
          "select reason from public.receipts where ticket=$1",
          [current.id],
        );
        assert.equal(receipt.rows[0].reason, reason);
        await assert.rejects(call(2, "report", current.id, { reason }));
        const incoming = next.filter(
          (t) => t.service === service && t.received,
        );
        const expected =
          service === "momo"
            ? "noStock"
            : reason === "phishing"
              ? "limit"
              : "replaced";
        assert.equal(removed.reportResult, expected);
        if (expected !== "replaced") {
          assert.equal(incoming.length, 0);
          if (service === "momo")
            await assert.rejects(call(2, "claim", service));
          else
            assert.ok(
              next.some(
                (t) =>
                  t.service === service && !t.mine && !t.reported && t.left > 0,
              ),
            );
          break;
        }
        assert.equal(incoming.length, 1);
        current = incoming[0];
        assert.equal(current.left, 2);
        assert.ok(!current.mine);
      }
    }
    for (const [service, value] of inviteLinks) {
      const registered = await call(1, "add", service, { value, count: 1 });
      assert.ok(
        registered.some((t) => t.service === service && t.value === value),
      );
    }
    for (const host of [
      "pickle.com.evil.test",
      "fakepickle.com",
      "pickle.com@evil.test",
      "claude.ai",
    ]) {
      await assert.rejects(
        call(1, "add", "pickle", {
          value: "https://" + host + "/i/123",
          count: 1,
        }),
        /잘못된 링크/,
      );
    }
    const migration = readFileSync(
      "supabase/migrations/202612180002_muse_48h_expiry.sql",
      "utf8",
    );
    const addMuse = async (value: string) =>
      (await call(1, "add", "muse", { value, count: 4 })).find(
        (t) => t.value === value,
      )!;
    const legacy = await addMuse("LEGACY");
    await db.exec(
      "update public.tickets set created=now()-interval '49 hours' where service='muse'",
    );
    await db.exec(migration);
    await db.exec(migration);
    assert.ok(!(await call(1, "list", "")).some((t) => t.id === legacy.id));

    const stale = await addMuse("EXPIRING");
    await call(2, "claim", "muse");
    await db.exec("begin");
    await db.exec(
      "update public.tickets set created=now()-interval '48 hours'+interval '1 millisecond' where service in ('muse','pickle') and not deleted",
    );
    assert.ok(
      (await call(2, "list", "")).some((t) => t.id === stale.id && t.received),
    );
    const startRevision = await revision();
    await db.exec(
      "update public.tickets set created=now()-interval '48 hours' where service in ('muse','pickle') and not deleted",
    );
    const list = await call(2, "list", "");
    assert.ok(!list.some((t) => t.service === "muse"));
    assert.ok(list.some((t) => t.service === "pickle" && !t.paused));
    assert.equal(await revision(), startRevision + 1);
    assert.ok(!(await call(1, "list", "")).some((t) => t.id === stale.id));
    assert.equal(await revision(), startRevision + 1);
    assert.equal(
      (
        await db.query<{ deleted: boolean }>(
          "select deleted from public.tickets where id=$1",
          [stale.id],
        )
      ).rows[0].deleted,
      true,
    );
    await db.exec("commit");
    await assert.rejects(call(3, "claim", "muse"));
    await assert.rejects(call(1, "toggle", stale.id));
    await assert.rejects(call(2, "report", stale.id, { reason: "invalid" }));

    const original = await addMuse("EXPIRING");
    await call(2, "claim", "muse");
    const age = async (id: string) =>
      db.query(
        "update public.tickets set created=now()-interval '49 hours' where id=$1",
        [id],
      );
    await age((await addMuse("LATE")).id);
    const ordinary = await call(3, "claim", "muse");
    assert.ok(ordinary.some((t) => t.id === original.id && t.received));
    await age((await addMuse("OLDREPLACE")).id);
    const fresh = await addMuse("FRESH");
    const report = await call(2, "report", original.id, { reason: "invalid" });
    assert.ok(report.some((t) => t.id === fresh.id && t.received));
    assert.equal(report.filter((t) => t.service === "muse").length, 2);
  } finally {
    await db.close();
  }
});

test("필터 키와 광고 대상", () => {
  assert.ok(matches("all", "NEW", 0));
  assert.ok(matches("hot", "HOT", 0));
  assert.ok(!matches("new", "HOT", 1));
  assert.ok(!matches("available", "NEW", 0));
  assert.ok(matches("available", "HOT", 1));
  for (const op of [
    "claim",
    "add",
    "toggle",
    "set_count",
    "more",
    "delete",
  ] as const)
    assert.ok(needsAd(op));
  assert.ok(!needsAd("list") && !needsAd("report"));
});

test("서비스별 연습 코드 재고와 이전 수령 기록 유지", async () => {
  const { localTickets } = await import("../src/seed");
  const { services } = await import("../src/data/services");
  const rows = localTickets();
  assert.equal(new Set(rows.map((t) => t.value)).size, rows.length);
  for (const s of services) {
    const group = rows.filter((t) => t.service === s.id);
    assert.equal(
      group.reduce((n, t) => n + t.left, 0),
      s.stock,
    );
    assert.ok(group.length >= 2 && group.length <= 3);
    const next = change(rows, { op: "claim", id: s.id }, "");
    assert.ok(
      next.some((t) => t.service === s.id && !t.received && t.left > 0),
    );
    const reported = change(
      next,
      { op: "report", id: s.id, reason: "phishing" },
      "",
    );
    assert.deepEqual(localTickets(reported), reported);
  }
  const mine = change(
    [],
    { op: "add", id: "cue", value: "MINE", count: 4 },
    "user",
  );
  const old = { ...rows[0], received: true, total: 10, reports: 1 };
  const migrated = localTickets([old, ...mine]);
  assert.ok(migrated[0].reported && !migrated[0].received);
  assert.deepEqual(
    migrated.filter((t) => t.mine),
    mine,
  );
});
test("제안 검증 및 광고 미완료 시 저장 방지", async () => {
  assert.throws(() => normalizeRequest("　 \t", "내용"));
  assert.throws(() => normalizeRequest("가".repeat(81), ""));
  assert.deepEqual(normalizeRequest(" My   AI ", "  "), {
    name: "My AI",
    details: "",
  });
  const calls: string[] = [];
  const check = async () => {
    calls.push("check");
  };
  const save = async () => {
    calls.push("save");
  };
  await assert.rejects(submitAfterAd(check, async () => false, save));
  assert.deepEqual(calls, ["check"]);
  await submitAfterAd(
    check,
    async () => {
      calls.push("ad");
      return true;
    },
    save,
  );
  assert.deepEqual(calls, ["check", "check", "ad", "save"]);
});
test("8개 언어에 각각 16종 × 2장의 폰 예시가 모두 있다", () => {
  assert.equal(languages.length, 8);
  assert.equal(services.length, 16);
  for (const l of languages) {
    const titles = new Set<string>();
    for (const service of services) {
      const cards = guideFor(service, l).examples;
      assert.equal(cards.length, 2);
      for (const card of cards) {
        assert.deepEqual(Object.keys(card).sort(), [
          "prompt",
          "reply",
          "summary",
          "title",
        ]);
        for (const value of Object.values(card))
          assert.ok(value.trim(), l + " " + service.id);
        titles.add(card.title);
      }
    }
    assert.equal(titles.size, 32, l);
  }
});

test("로컬 수량 변경은 배정 수와 정지 상태를 보존하고 범위와 소유권을 검사한다", () => {
  const [initial] = change(
    [],
    { op: "add", id: "cue", value: "ABCD", count: 5 },
    "mine",
  );
  const t = { ...initial, left: 2, paused: true };
  const resize = (count: number, row = t) =>
    change([row], { op: "set_count", id: t.id, count }, "")[0];
  for (const n of [0, 2, 3.5, 51, NaN]) assert.throws(() => resize(n));
  assert.throws(() => resize(8, { ...t, mine: false }));
  assert.throws(() => resize(8, { ...t, reports: 3 }));
  assert.deepEqual(resize(3), { ...t, total: 3, left: 0 });
  assert.deepEqual(resize(50), { ...t, total: 50, left: 47 });
  assert.equal(resize(1, initial).left, 1);
  assert.equal(t.total, 5);
});

test("8개 언어의 번역 키, 문장 변수, 서비스 안내와 예시가 모두 일치한다", () => {
  const keys = Object.keys(catalog.en.ui) as Key[];
  assert.deepEqual(languages, ["ko", "en", "ja", "zh", "es", "de", "fr", "ru"]);
  const placeholders = (text: string) => text.match(/\{\w+\}/g)?.sort() ?? [];
  for (const l of languages) {
    const { ui, guides } = catalog[l];
    assert.deepEqual(Object.keys(ui).sort(), [...keys].sort());
    for (const k of keys) {
      assert.ok(ui[k].trim(), l + " " + k);
      assert.deepEqual(
        placeholders(ui[k]),
        placeholders(catalog.en.ui[k]),
        l + " " + k,
      );
    }
    assert.deepEqual(
      Object.keys(guides).sort(),
      services.map((s) => s.id).sort(),
    );
    for (const s of services) {
      const g = guideFor(s, l);
      assert.deepEqual(Object.keys(g).sort(), [
        "examples",
        "features",
        "join",
        "languages",
        "summary",
      ]);
      assert.equal(g.examples.length, 2);
      assert.ok(
        [g.features, g.summary, g.languages, g.join].every((x) => x.trim()),
      );
      assert.equal(serviceName(s, l), l === "ko" ? s.name : s.en);
    }
    if (l !== "ko") assert.doesNotMatch(JSON.stringify(catalog[l]), /[가-힣]/);
  }
});
test("지역 태그, 영어 기본값 및 서버 오류 번역", () => {
  for (const l of languages)
    assert.equal(matchLanguage(l.toUpperCase() + "-XX"), l);
  assert.equal(matchLanguage("zh_Hans_CN"), "zh");
  assert.equal(matchLanguage("pt-BR"), "en");
  assert.equal(matchLanguage(), "en");
  assert.equal(translator("en")("left", { left: 5, total: 8 }), "5 of 8 left");
  assert.equal(errorKey(new Error("변경 권한 없음")), "denied");
  assert.equal(
    errorKey(new Error("이미 제안한 서비스예요.")),
    "duplicateRequest",
  );
  assert.equal(errorKey(new Error("unknown")), "network");
});

test("새 수령 건만 복사 완료 후 열고, 기존 수령 기록은 다시 열지 않는다", async () => {
  const { localTickets } = await import("../src/seed");
  const service = services.find((s) => s.id === "pickle")!;
  const [a, b] = localTickets().filter((t) => t.service === service.id);
  const old = { ...a, received: true };
  const fresh = { ...b, received: true, value: "https://pickle.com/i/Ab12" };
  const other = { ...fresh, id: "other", service: "cue" };
  const calls: string[] = [];
  const copy = async (value: string) => {
    await Promise.resolve();
    calls.push("copy " + value);
    return true;
  };
  const open = async (url: string) => {
    calls.push("open " + url);
  };
  const previous = [old, b];
  assert.equal(
    await openNewClaim(service, previous, [old, other, b], copy, open),
    undefined,
  );
  assert.deepEqual(calls, []);
  assert.equal(
    await openNewClaim(service, previous, [other, fresh, old], copy, open),
    "claimed",
  );
  assert.deepEqual(calls, ["copy " + fresh.value, "open " + fresh.value]);
  calls.length = 0;
  const code = { ...fresh, value: "HELLO-1" };
  assert.equal(await openNewClaim(service, [], [code], copy, open), "claimed");
  assert.deepEqual(calls, ["copy HELLO-1", "open " + service.home]);
  assert.equal(
    inviteUrl("https://pickle.com.evil.test/i/x", service),
    service.home,
  );
  calls.length = 0;
  assert.equal(
    await openNewClaim(
      service,
      [],
      [code],
      async () => {
        throw new Error("denied");
      },
      open,
    ),
    "copyFail",
  );
  assert.deepEqual(calls, ["open " + service.home]);
  assert.equal(
    await openNewClaim(service, [], [code], copy, async () => {
      throw new Error("blocked");
    }),
    "openFail",
  );
});

test("로컬 신고는 재고 부족 시에도 저장하고 실제 교체만 한도에 포함한다", async () => {
  const { localTickets } = await import("../src/seed");
  const first = { ...localTickets()[0], received: true };
  const report = (rows: Ticket[], id: string) =>
    change(rows, { op: "report", id, reason: "exhausted" }, "");
  let rows = report([first], first.id);
  assert.equal(rows[0].reportResult, "noStock");
  assert.throws(() => change(rows, { op: "claim", id: first.service }, ""));
  rows.push(
    ...Array.from({ length: 5 }, (_, i) => ({
      ...first,
      id: "new" + i,
      received: false,
    })),
  );
  rows = change(rows, { op: "claim", id: first.service }, "");
  for (let i = 0; i < 4; i++) {
    rows = report(rows, "new" + i);
    assert.equal(rows[i + 1].reportResult, i === 3 ? "limit" : "replaced");
    assert.throws(() => report(rows, "new" + i));
  }
  assert.ok(!rows.some((t) => t.received));
  assert.equal(rows[5].left, first.left);
});

test("로컬 뮤즈 등록만 48시간에 만료되고 이전 기록은 최초 조회부터 계산한다", async () => {
  const { localTickets } = await import("../src/seed");
  const muse = change(
    [],
    { id: "muse", op: "add", value: "MUSE1", count: 1 },
    "mine",
  )[0];
  const other = { ...muse, id: "other", service: "pickle" };
  const end = muse.localCreatedAt! + 48 * 3600000;
  assert.ok(localTickets([muse], end - 1).some((t) => t.mine));
  assert.deepEqual(
    localTickets([muse, other], end).filter((t) => t.mine),
    [other],
  );
  const old = localTickets([{ ...muse, localCreatedAt: undefined }], end);
  assert.equal(old.find((t) => t.mine)?.localCreatedAt, end);
  assert.ok(!localTickets(old, end + 48 * 3600000).some((t) => t.mine));
});
