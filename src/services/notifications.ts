import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { DoseLog, Medication } from '../types';
import { buildDoseLogId, formatDateISO, getScheduledDate, isValidTime } from '../utils/schedule';
import i18n from '../i18n';

export const NOTIFICATION_CATEGORY_ID = 'MEDICATION_REMINDER';
export const ACTION_MARK_TAKEN = 'MARK_TAKEN';
export const ACTION_SNOOZE_10 = 'SNOOZE_10';
const DAYS_TO_SCHEDULE = 14;
const REPEAT_DELAY_MINUTES = 10;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function setupNotifications(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('medications', {
      name: 'Rappels de médicaments',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 300, 200, 300],
      lightColor: '#1f7a52',
      sound: 'default',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return false;
  }

  await Notifications.setNotificationCategoryAsync(NOTIFICATION_CATEGORY_ID, [
    {
      identifier: ACTION_MARK_TAKEN,
      buttonTitle: i18n.t('notifications.actionTaken'),
      options: { opensAppToForeground: false },
    },
    {
      identifier: ACTION_SNOOZE_10,
      buttonTitle: i18n.t('notifications.actionSnooze'),
      options: { opensAppToForeground: false },
    },
  ]);

  return true;
}

/**
 * Schedules local notifications for the next 14 days for all untaken doses,
 * including an automatic +10 min repeat reminder.
 */
export async function rescheduleAllNotifications(
  medications: Medication[],
  logs: DoseLog[]
): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const now = Date.now();
    const logSet = new Set(logs.map((l) => l.id));

    for (let dayOffset = 0; dayOffset < DAYS_TO_SCHEDULE; dayOffset++) {
      const targetDay = new Date();
      targetDay.setDate(targetDay.getDate() + dayOffset);
      const dateStr = formatDateISO(targetDay);

      for (const med of medications) {
        for (const rawTime of med.times) {
          const time = rawTime.trim();
          if (!isValidTime(time)) continue;

          const doseId = buildDoseLogId(med.id, dateStr, time);
          if (logSet.has(doseId)) continue;

          const triggerDate = getScheduledDate(dateStr, time);
          const mealLabel = i18n.t(`meal.${med.mealTiming}`);
          const data = {
            doseId,
            medicationId: med.id,
            date: dateStr,
            time,
            medName: med.name,
            dose: med.dose,
            mealLabel,
          };

          if (triggerDate.getTime() > now) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: i18n.t('notifications.title'),
                body: i18n.t('notifications.body', {
                  name: med.name,
                  dose: med.dose,
                  meal: mealLabel,
                }),
                categoryIdentifier: NOTIFICATION_CATEGORY_ID,
                sound: 'default',
                data,
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: triggerDate,
                channelId: Platform.OS === 'android' ? 'medications' : undefined,
              },
            });
          }

          // Repeat reminder +10 minutes later if still unconfirmed
          const repeatDate = new Date(
            triggerDate.getTime() + REPEAT_DELAY_MINUTES * 60 * 1000
          );
          if (repeatDate.getTime() > now) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: i18n.t('notifications.repeatTitle'),
                body: i18n.t('notifications.body', {
                  name: med.name,
                  dose: med.dose,
                  meal: mealLabel,
                }),
                categoryIdentifier: NOTIFICATION_CATEGORY_ID,
                sound: 'default',
                data: { ...data, isRepeat: true },
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: repeatDate,
                channelId: Platform.OS === 'android' ? 'medications' : undefined,
              },
            });
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to schedule notifications:', err);
  }
}

export async function scheduleSnoozeNotification(payload: {
  doseId: string;
  medicationId: string;
  date: string;
  time: string;
  medName: string;
  dose: string;
  mealLabel: string;
}): Promise<void> {
  const triggerDate = new Date(Date.now() + REPEAT_DELAY_MINUTES * 60 * 1000);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t('notifications.repeatTitle'),
      body: i18n.t('notifications.body', {
        name: payload.medName,
        dose: payload.dose,
        meal: payload.mealLabel,
      }),
      categoryIdentifier: NOTIFICATION_CATEGORY_ID,
      sound: 'default',
      data: payload,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
      channelId: Platform.OS === 'android' ? 'medications' : undefined,
    },
  });
}
