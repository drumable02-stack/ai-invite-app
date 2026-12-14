import "react-native-url-polyfill/auto";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { randomUUID } from "expo-crypto";
import { createClient } from "@supabase/supabase-js";
import { services } from "./data/services";
import { Action, change, Ticket } from "./model";
import { purchase, restore } from "./billing";
const url = process.env.EXPO_PUBLIC_SUPABASE_URL,
  key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const db =
  url && key
    ? createClient(url, key, {
        auth: {
          storage: AsyncStorage,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;
export const demo = !db;
const seed = services.map((s) => ({
  id: s.id,
  service: s.id,
  value: "DEMO-" + s.id,
  total: 10,
  left: s.stock,
  paused: false,
  reports: 0,
  boost: false,
  mine: false,
  received: false,
}));
async function sync(a: Action) {
  let uuid = await AsyncStorage.getItem("device");
  if (!uuid) {
    uuid = randomUUID();
    await AsyncStorage.setItem("device", uuid);
  }
  const s = services.find((s) => s.id === a.id);
  if (!db) {
    const name = "local:" + uuid;
    const rows = change(
      JSON.parse((await AsyncStorage.getItem(name)) ?? "null") ?? seed,
      a,
      randomUUID(),
      s?.domains,
    );
    if (a.op !== "list") await AsyncStorage.setItem(name, JSON.stringify(rows));
    return rows;
  }
  if (!(await db.auth.getSession()).data.session) {
    const { error } = await db.auth.signInAnonymously();
    if (error) throw error;
  }
  const { data, error } = await db.rpc("invite", { a });
  if (error) throw Error(error.message);
  return data as Ticket[];
}
function useStateStore() {
  const [rows, setRows] = useState<Ticket[]>([]),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [free, setFree] = useState(false);
  const lock = useRef(false);
  async function run(a: Action, before?: () => Promise<boolean>) {
    if (lock.current) return;
    lock.current = true;
    const quiet = a.op === "list";
    if (!quiet) {
      setBusy(true);
      setMessage("");
    }
    try {
      if (before && !(await before())) throw Error("완료되지 않았어요.");
      const next = await sync(a);
      setRows(next);
      return next;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "연결을 확인하세요.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    void run({ op: "list", id: "" });
    restore()
      .then(setFree)
      .catch(() => setMessage("구매 복원 실패"));
    const refresh = () => void run({ op: "list", id: "" });
    const channel = db
      ?.channel("inventory")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "inventory_clock" },
        refresh,
      )
      .subscribe();
    const timer = setInterval(refresh, db ? 15000 : 5000);
    return () => {
      clearInterval(timer);
      if (channel) void channel.unsubscribe();
    };
  }, []);
  async function removeAds() {
    try {
      if (await purchase("remove_ads")) setFree(true);
    } catch {
      setMessage("구매를 완료하지 못했어요.");
    }
  }
  return { rows, run, message, setMessage, busy, free, removeAds };
}
const Context = createContext<ReturnType<typeof useStateStore> | null>(null);
export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <Context.Provider value={useStateStore()}>{children}</Context.Provider>
  );
}
export const useStore = () => useContext(Context)!;
