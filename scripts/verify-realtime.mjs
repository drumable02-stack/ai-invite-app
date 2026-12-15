// Live check that the app's realtime channel (inventory_clock) receives updates.
// Usage: node scripts/verify-realtime.mjs   (reads EXPO_PUBLIC_* from .env)
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(new URL("../.env", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.trim() && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const db = createClient(env.EXPO_PUBLIC_SUPABASE_URL, env.EXPO_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});
const { error: authErr } = await db.auth.signInAnonymously();
if (authErr) {
  console.log(JSON.stringify({ ok: false, error: authErr.message }));
  process.exit(1);
}

const result = { subscribed: false, event: null, error: null };
const channel = db.channel("inventory");
channel.on("postgres_changes", { event: "UPDATE", schema: "public", table: "inventory_clock" }, (p) => {
  result.event = p.new;
});

const done = new Promise((resolve) => setTimeout(resolve, 12000));
channel.subscribe(async (status) => {
  if (status !== "SUBSCRIBED") {
    result.error = "subscribe status: " + status;
    return;
  }
  result.subscribed = true;
  // Let the server confirm the postgres_changes binding before we write.
  await new Promise((r) => setTimeout(r, 2000));
  const { data, error } = await db.rpc("invite", {
    a: { id: "pickle", op: "add", value: "rtcheck" + Date.now().toString(36), count: 1 },
  });
  if (error) result.error = "rpc: " + error.message;
  result.ticket = data?.find((r) => r.mine)?.id ?? null;
});
await done;
await db.removeChannel(channel);
console.log(JSON.stringify({ ...result, ok: !!result.subscribed && !!result.event }, null, 2));
process.exit(result.subscribed && result.event ? 0 : 1);
