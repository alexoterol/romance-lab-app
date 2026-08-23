/**
 * Daily reminder — a *local* notification, scheduled on device. Nothing is
 * sent to a server and no push token is registered, which is the whole reason
 * the app needs no network at all.
 *
 * The reminder is rescheduled whenever the setting changes rather than kept
 * in sync incrementally: cancelling and re-adding one notification is cheap
 * and avoids drift between what's stored and what's actually scheduled.
 */

import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useProgress } from '../state/ProgressProvider';

const REMINDER_IDENTIFIER = 'romance-lab-daily-reminder';
const ANDROID_CHANNEL_ID = 'daily-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export function parseReminderTime(value: string): { hour: number; minute: number } {
  const [rawHour, rawMinute] = value.split(':');
  const hour = Number(rawHour);
  const minute = Number(rawMinute);
  return {
    hour: Number.isFinite(hour) ? Math.min(23, Math.max(0, hour)) : 19,
    minute: Number.isFinite(minute) ? Math.min(59, Math.max(0, minute)) : 0,
  };
}

export async function requestReminderPermission(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  if (!existing.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Daily reminder',
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: null,
    vibrationPattern: [0, 200],
    lightColor: '#3E5C55',
  });
}

export async function cancelReminder(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_IDENTIFIER).catch(() => undefined);
}

export async function scheduleReminder(time: string): Promise<boolean> {
  const granted = await requestReminderPermission();
  if (!granted) return false;

  await ensureAndroidChannel();
  await cancelReminder();

  const { hour, minute } = parseReminderTime(time);

  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_IDENTIFIER,
    content: {
      title: 'Time for today’s lesson',
      body: 'A few minutes keeps your streak going.',
      ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  return true;
}

/** Keeps the scheduled reminder in step with the learner's settings. */
export function useReminderScheduler(): void {
  const { ready, settings } = useProgress();

  useEffect(() => {
    if (!ready) return;

    let cancelled = false;
    (async () => {
      try {
        if (settings.reminderEnabled) {
          await scheduleReminder(settings.reminderTime);
        } else {
          await cancelReminder();
        }
      } catch {
        // Notifications are unavailable in Expo Go on some platforms and in
        // simulators without permission; a failed reminder must never break
        // the app.
      }
      if (cancelled) return;
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, settings.reminderEnabled, settings.reminderTime]);
}
