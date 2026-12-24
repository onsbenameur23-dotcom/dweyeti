export type LanguageCode = 'fr' | 'en' | 'ar' | 'tn';

export type MealTiming = 'before' | 'during' | 'after' | 'any';

export interface Medication {
  id: string;
  name: string;
  dose: string;
  times: string[]; // "HH:MM" format
  mealTiming: MealTiming;
  remainingPills: number;
  renewalDate?: string; // "YYYY-MM-DD"
  createdAt: string;
}

export interface DoseLog {
  id: string; // `${medicationId}_${date}_${time}`
  medicationId: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  takenAt: string; // ISO string
}

export interface Caregiver {
  name: string;
  phone: string; // Raw or normalized Tunisian/international phone
}

export interface AppData {
  medications: Medication[];
  logs: DoseLog[];
  caregiver: Caregiver | null;
  language: LanguageCode;
}

export interface ScheduledDose {
  id: string;
  medication: Medication;
  date: string;
  time: string;
  taken: boolean;
  takenAt?: string;
  isLate: boolean;
  isNext: boolean;
  scheduledDateObj: Date;
}

export interface DayStat {
  date: string;
  label: string;
  taken: number;
  total: number;
  ratio: number; // 0..1
}

export type TabKey = 'today' | 'medications' | 'caregiver';
