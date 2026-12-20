import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { reminders, available, type Ticket } from "./model";
import { services, serviceName } from "./data/services";
import { translator, type Language } from "./i18n";

import { native } from "./notificationSdk";
const channelId = "invites";
native?.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldShowList: true,
    shouldShowBanner: true,
    shouldSetBadge: false,
  }),
});
export async function permission() {
  if (!native)
    return (
      typeof Notification !== "undefined" &&
      (await Notification.requestPermission()) === "granted"
    );
  if (Platform.OS === "android")
    await native.setNotificationChannelAsync(channelId, {
      name: "AI Invite",
      importance: native.AndroidImportance.HIGH,
    });
  return (await native.requestPermissionsAsync()).granted;
}
const key = (id: string) => "restock:" + id;
export const watching = async (id: string) =>
  !!(await AsyncStorage.getItem(key(id)));
export async function watch(id: string, on: boolean) {
  if (!on) {
    await AsyncStorage.removeItem(key(id));
    return;
  }
  if (!(await permission())) throw Error("permission");
  await AsyncStorage.setItem(key(id), "1");
}
let processing = Promise.resolve();
export function checkAlerts(rows: Ticket[], language: Language) {
  processing = processing
    .then(async () => {
      const tr = translator(language);
      const keys = new Set(await AsyncStorage.getAllKeys());
      for (const s of services) {
        if (
          !keys.has(key(s.id)) ||
          !rows.some(
            (t) => t.service === s.id && available(t) && !t.mine && !t.received,
          )
        )
          continue;
        const body = tr("restocked", { name: serviceName(s, language) });
        if (native)
          await native.scheduleNotificationAsync({
            identifier: key(s.id),
            content: { title: tr("brand"), body },
            trigger: { channelId },
          });
        else if (
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        )
          new Notification(tr("brand"), { body });
        else continue;
        await watch(s.id, false);
      }
      if (!native) return;
      const desired = reminders(rows);
      const cache = "scheduledMuse";
      const state = JSON.stringify({ language, desired });
      if ((await AsyncStorage.getItem(cache)) === state) return;
      if (desired.length && !(await native.getPermissionsAsync()).granted)
        return;
      const existing = await native.getAllScheduledNotificationsAsync();
      for (const note of existing)
        if (note.identifier.startsWith("muse:"))
          await native.cancelScheduledNotificationAsync(note.identifier);
      for (const r of desired)
        await native.scheduleNotificationAsync({
          identifier: r.id,
          content: { title: tr("brand"), body: tr("sixHours") },
          trigger: {
            type: native.SchedulableTriggerInputTypes.DATE,
            date: r.date,
            channelId,
          },
        });
      await AsyncStorage.setItem(cache, state);
    })
    .catch(() => {
      /* Retry on next foreground or inventory refresh. */
    });
}
