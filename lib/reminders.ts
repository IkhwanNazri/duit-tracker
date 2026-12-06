import * as Notifications from "expo-notifications";
import type { SubscriptionRow } from "./db";
import { formatRM } from "./format";
import { nextRenewal, paymentSen } from "./subscriptions";

const CHANNEL_ID = "renewals";
const REMIND_HOUR = 9;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Creates the channel and asks for permission (Android 13+ needs the channel first). */
export const ensureReminderPermission = async (): Promise<boolean> => {
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Peringatan langganan",
    importance: Notifications.AndroidImportance.HIGH,
  });
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
};

const at = (date: Date, daysBefore: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysBefore, REMIND_HOUR, 0);

/** Replaces all scheduled reminders: one day before and on each subscription's next renewal. */
export const rescheduleRenewalReminders = async (
  subscriptions: SubscriptionRow[],
  rate: number,
  feePercent: number,
): Promise<void> => {
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return;

  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = Date.now();

  for (const s of subscriptions) {
    const due = nextRenewal({ anchorDate: s.anchor_date, cycle: s.cycle });
    const amount = formatRM(
      paymentSen({ amountMinor: s.amount_minor, currency: s.currency }, rate, feePercent),
    );
    const reminders = [
      { when: at(due, 1), title: `${s.icon} ${s.name} renew esok`, body: `Anggaran ${amount}. Pastikan baki cukup.` },
      { when: at(due, 0), title: `${s.icon} ${s.name} renew hari ini`, body: `Anggaran ${amount}.` },
    ];
    for (const r of reminders) {
      if (r.when.getTime() <= now) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: r.title, body: r.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.when, channelId: CHANNEL_ID },
      });
    }
  }
};
