import { AppState, Platform } from "react-native";
import { checkAlerts, permission } from "./alerts";
import { errorKey } from "./i18n";
import { useLocale } from "./Locale";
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
import { Action, change, Ticket, needsAd, dayKey } from "./model";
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
    const saved = await AsyncStorage.getItem(name);
    const ledgerKey = name + ":priority";
    const ledger = JSON.parse((await AsyncStorage.getItem(ledgerKey)) ?? "{}");
    const field =
      a.op === "boost"
        ? "boostDay"
        : a.op === "share_bonus"
          ? "bonusDay"
          : undefined;
    if (field && ledger[field] === dayKey()) throw Error("DAILY_LIMIT");
    const rows = change(
      localTickets(JSON.parse(saved ?? "[]")),
      a,
      randomUUID(),
      s?.domains,
    );
    if (field) ledger[field] = dayKey();
    for (const t of rows) if (t.mine) Object.assign(t, ledger);
    const serialized = JSON.stringify(rows);
    if (saved !== serialized)
      await AsyncStorage.multiSet([
        [name, serialized],
        [ledgerKey, JSON.stringify(ledger)],
      ]);
    return rows;
  }
  await ensureSession();
  const { data, error } = await db.rpc("invite", { a });
  if (error) throw Error(error.message);
  return data as Ticket[];
}
function useStateStore() {
  const { t: tr, language } = useLocale();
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
          if (!done) {
            setMessage(tr("adFail"));
            return;
          }
        }
        const next = await sync(a);
        setRows(next);
        if (a.op === "add" && a.id === "muse" && Platform.OS !== "web") {
          void permission()
            .then((ok) => {
              if (ok) checkAlerts(next, language);
              else setMessage(tr("alertFail"));
            })
            .catch(() => setMessage(tr("alertFail")));
        } else checkAlerts(next, language);
        if (a.op === "boost") setMessage(tr("boostDone"));
        if (a.op === "share_bonus") setMessage(tr("bonusDone"));
        if (a.op === "set_count") setMessage(tr("changed", { n: a.count! }));
        return next;
      } catch (e) {
        setMessage(tr(errorKey(e)));
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [setMessage, tr, language],
  );
  useEffect(() => {
    setMessage("");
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
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    const timer = setInterval(refresh, db ? 15000 : 5000);
    return () => {
      clearTimeout(toast.current);
      sub.remove();
      clearInterval(timer);
      if (channel) void channel.unsubscribe();
    };
  }, [run, setMessage]);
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
