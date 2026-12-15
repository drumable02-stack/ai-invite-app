import { normalizeRequest, submitAfterAd } from "./request";
import { localTickets } from "./seed";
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
import { Action, change, Ticket, needsAd } from "./model";
import { showAd } from "./ads";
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

async function deviceId() {
  let uuid = await AsyncStorage.getItem("device");
  if (!uuid) {
    uuid = randomUUID();
    await AsyncStorage.setItem("device", uuid);
  }
  return uuid;
}
async function sync(a: Action) {
  const uuid = await deviceId();
  const s = services.find((s) => s.id === a.id);
  if (!db) {
    const name = "local:" + uuid;
    const rows = change(
      localTickets(JSON.parse((await AsyncStorage.getItem(name)) ?? "[]")),
      a,
      randomUUID(),
      s?.domains,
    );
    if (a.op !== "list") await AsyncStorage.setItem(name, JSON.stringify(rows));
    return rows;
  }
  await ensureSession();
  const { data, error } = await db.rpc("invite", { a });
  if (error) throw Error(error.message);
  return data as Ticket[];
}
function useStateStore() {
  const [rows, setRows] = useState<Ticket[]>([]),
    [message, setText] = useState(""),
    [busy, setBusy] = useState(false);
  const toast = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const setMessage = React.useCallback((value: string) => {
    clearTimeout(toast.current);
    setText(value);
    if (value) toast.current = setTimeout(() => setText(""), 3500);
  }, []);

  const lock = useRef(false);
  const run = React.useCallback(
    async (a: Action) => {
      if (lock.current) return;
      lock.current = true;
      const quiet = a.op === "list";
      if (!quiet) {
        setMessage("");
      }
      try {
        if (needsAd(a.op)) {
          setBusy(true);
          const done = await showAd().catch(() => false);
          setBusy(false);
          if (!done)
            throw Error(
              "광고를 끝까지 봐야 진행할 수 있어요. 다시 시도해 주세요.",
            );
        }
        const next = await sync(a);
        setRows(next);
        if (a.op === "set_count")
          setMessage("공유 수량을 " + a.count + "회로 변경했어요.");
        if (a.op === "claim")
          setMessage("초대장을 받았어요! 복사해서 바로 쓰세요");
        return next;
      } catch (e) {
        setMessage(
          e instanceof Error && /^[가-힣]/.test(e.message)
            ? e.message
            : "연결을 확인한 뒤 다시 시도해 주세요.",
        );
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [setMessage],
  );
  useEffect(() => {
    void run({ op: "list", id: "" });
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
      clearTimeout(toast.current);
      clearInterval(timer);
      if (channel) void channel.unsubscribe();
    };
  }, [run]);
  return { rows, run, message, setMessage, busy };
}
const Context = createContext<ReturnType<typeof useStateStore> | null>(null);
export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <Context.Provider value={useStateStore()}>{children}</Context.Provider>
  );
}
export const useStore = () => useContext(Context)!;

async function ensureSession() {
  if (!db) return;
  if (!(await db.auth.getSession()).data.session) {
    const { error } = await db.auth.signInAnonymously();
    if (error) throw error;
  }
}
export async function sendSuggestion(input: string, description: string) {
  const { name, details } = normalizeRequest(input, description);
  if (db) await ensureSession();
  const key = db
    ? ""
    : "suggestion:" + (await deviceId()) + ":" + name.toLowerCase();
  async function submit(checkOnly: boolean) {
    if (db) {
      const { error } = await db.rpc("submit_service_request", {
        p_name: name,
        p_details: details,
        p_check_only: checkOnly,
      });
      if (error) throw Error(error.message);
      return;
    }
    if (await AsyncStorage.getItem(key)) throw Error("이미 제안한 서비스예요.");
    if (!checkOnly)
      await AsyncStorage.setItem(
        key,
        JSON.stringify({ name, details, createdAt: new Date().toISOString() }),
      );
  }
  await submitAfterAd(
    () => submit(true),
    showAd,
    () => submit(false),
  );
}
