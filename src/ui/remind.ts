import type * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { textIn } from "../content/i18n";
import { notices } from "../core/remind";
import type { AppState } from "../core/state";

let lib: typeof Notifications | null = null;
try {
  lib = require("expo-notifications") as typeof Notifications;
  // Con la app abierta no hace falta avisar.
  lib.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }) });
} catch {
  lib = null;
}
export const canRemind = !!lib;
const CHANNEL = "repaso";

/** Pide permiso. Devuelve si lo dieron. */
export async function allowReminders(): Promise<boolean> {
  if (!lib) return false;
  if (Platform.OS === "android") await lib.setNotificationChannelAsync(CHANNEL, { name: "Recordatorio diario", importance: lib.AndroidImportance.DEFAULT });
  const now = await lib.getPermissionsAsync();
  return now.granted || (now.canAskAgain && (await lib.requestPermissionsAsync()).granted);
}

/** Borra los avisos pendientes y pone los que tocan según lo que hay por repasar. */
export async function planReminders(s: AppState): Promise<void> {
  if (!lib) return;
  await lib.cancelAllScheduledNotificationsAsync();
  const ui = s.settings?.ui ?? "es";
  for (const n of notices(s))
    await lib.scheduleNotificationAsync({
      content: { title: "RomanicaLang", body: textIn(n.text, ui) },
      trigger: { type: lib.SchedulableTriggerInputTypes.DATE, date: n.at, channelId: CHANNEL },
    });
}
