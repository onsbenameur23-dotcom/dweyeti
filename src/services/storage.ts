import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData } from '../types';

const STORAGE_KEY = '@dweyeti_app_data_v1';

export const DEFAULT_APP_DATA: AppData = {
  medications: [],
  logs: [],
  caregiver: null,
  language: 'fr',
};

export async function loadAppData(): Promise<AppData | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      medications: Array.isArray(parsed.medications) ? parsed.medications : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      caregiver: parsed.caregiver ?? null,
      language: parsed.language ?? 'fr',
    };
  } catch (err) {
    console.warn('Failed to load app data:', err);
    return null;
  }
}

export async function saveAppData(data: AppData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Failed to save app data:', err);
  }
}
