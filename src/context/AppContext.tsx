import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager, useColorScheme } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AppData, Caregiver, DoseLog, LanguageCode, Medication } from '../types';
import { darkColors, getFonts, lightColors, ThemeColors } from '../theme/colors';
import { detectDeviceLanguage, initI18n, isRTLLanguage } from '../i18n';
import { DEFAULT_APP_DATA, loadAppData, saveAppData } from '../services/storage';
import {
  ACTION_MARK_TAKEN,
  ACTION_SNOOZE_10,
  rescheduleAllNotifications,
  scheduleSnoozeNotification,
  setupNotifications,
} from '../services/notifications';
import { buildDoseLogId, formatDateISO } from '../utils/schedule';

interface AppContextValue {
  ready: boolean;
  data: AppData;
  colors: ThemeColors;
  isDark: boolean;
  isRTL: boolean;
  fonts: ReturnType<typeof getFonts>;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  addMedication: (med: Omit<Medication, 'id' | 'createdAt'>) => void;
  updateMedication: (med: Medication) => void;
  deleteMedication: (id: string) => void;
  importMedications: (meds: Medication[]) => void;
  markDoseTaken: (medicationId: string, date: string, time: string) => void;
  undoDoseTaken: (doseId: string) => void;
  saveCaregiver: (caregiver: Caregiver) => void;
  restoreData: (newData: AppData) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppData>(DEFAULT_APP_DATA);

  const isRTL = isRTLLanguage(data.language);
  const colors = isDark ? darkColors : lightColors;
  const fonts = useMemo(() => getFonts(isRTL), [isRTL]);

  // Initial load
  useEffect(() => {
    (async () => {
      const stored = await loadAppData();
      const lang = stored?.language ?? detectDeviceLanguage();
      initI18n(lang);
      const initialData: AppData = stored
        ? { ...stored, language: lang }
        : { ...DEFAULT_APP_DATA, language: lang };
      setData(initialData);
      setReady(true);

      const granted = await setupNotifications();
      if (granted) {
        await rescheduleAllNotifications(initialData.medications, initialData.logs);
      }
    })();
  }, []);

  // Persist + reschedule notifications whenever data changes
  useEffect(() => {
    if (!ready) return;
    saveAppData(data);
    rescheduleAllNotifications(data.medications, data.logs);
  }, [data, ready]);

  // Listen for notification action buttons ("Pris" / "Reporter de 10 min")
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const actionId = response.actionIdentifier;
      const payload = response.notification.request.content.data as {
        doseId?: string;
        medicationId?: string;
        date?: string;
        time?: string;
        medName?: string;
        dose?: string;
        mealLabel?: string;
      };

      if (actionId === ACTION_MARK_TAKEN && payload?.medicationId && payload?.date && payload?.time) {
        markDoseTaken(payload.medicationId, payload.date, payload.time);
      } else if (
        actionId === ACTION_SNOOZE_10 &&
        payload?.doseId &&
        payload?.medicationId &&
        payload?.date &&
        payload?.time
      ) {
        scheduleSnoozeNotification({
          doseId: payload.doseId,
          medicationId: payload.medicationId,
          date: payload.date,
          time: payload.time,
          medName: payload.medName ?? '',
          dose: payload.dose ?? '',
          mealLabel: payload.mealLabel ?? '',
        });
      }
    });
    return () => sub.remove();
  }, []);

  const setLanguage = useCallback(async (lang: LanguageCode) => {
    initI18n(lang);
    const rtl = isRTLLanguage(lang);
    if (I18nManager.isRTL !== rtl) {
      try {
        I18nManager.allowRTL(rtl);
        I18nManager.forceRTL(rtl);
      } catch {
        // Fallback handled in UI flex directions
      }
    }
    setData((prev) => ({ ...prev, language: lang }));
    await setupNotifications();
  }, []);

  const addMedication = useCallback((med: Omit<Medication, 'id' | 'createdAt'>) => {
    const newMed: Medication = {
      ...med,
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, medications: [...prev.medications, newMed] }));
  }, []);

  const updateMedication = useCallback((med: Medication) => {
    setData((prev) => ({
      ...prev,
      medications: prev.medications.map((m) => (m.id === med.id ? med : m)),
    }));
  }, []);

  const deleteMedication = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      medications: prev.medications.filter((m) => m.id !== id),
      logs: prev.logs.filter((l) => l.medicationId !== id),
    }));
  }, []);

  const importMedications = useCallback((meds: Medication[]) => {
    setData((prev) => ({
      ...prev,
      medications: [...prev.medications, ...meds],
    }));
  }, []);

  const markDoseTaken = useCallback((medicationId: string, date: string, time: string) => {
    const id = buildDoseLogId(medicationId, date || formatDateISO(new Date()), time);
    setData((prev) => {
      if (prev.logs.some((l) => l.id === id)) return prev;
      const newLog: DoseLog = {
        id,
        medicationId,
        date,
        time,
        takenAt: new Date().toISOString(),
      };
      const updatedMeds = prev.medications.map((m) =>
        m.id === medicationId ? { ...m, remainingPills: Math.max(0, m.remainingPills - 1) } : m
      );
      return {
        ...prev,
        medications: updatedMeds,
        logs: [...prev.logs, newLog],
      };
    });
  }, []);

  const undoDoseTaken = useCallback((doseId: string) => {
    setData((prev) => {
      const target = prev.logs.find((l) => l.id === doseId);
      if (!target) return prev;
      const updatedMeds = prev.medications.map((m) =>
        m.id === target.medicationId ? { ...m, remainingPills: m.remainingPills + 1 } : m
      );
      return {
        ...prev,
        medications: updatedMeds,
        logs: prev.logs.filter((l) => l.id !== doseId),
      };
    });
  }, []);

  const saveCaregiver = useCallback((caregiver: Caregiver) => {
    setData((prev) => ({ ...prev, caregiver }));
  }, []);

  const restoreData = useCallback(async (newData: AppData) => {
    initI18n(newData.language);
    setData(newData);
    await saveAppData(newData);
  }, []);

  return (
    <AppContext.Provider
      value={{
        ready,
        data,
        colors,
        isDark,
        isRTL,
        fonts,
        setLanguage,
        addMedication,
        updateMedication,
        deleteMedication,
        importMedications,
        markDoseTaken,
        undoDoseTaken,
        saveCaregiver,
        restoreData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
