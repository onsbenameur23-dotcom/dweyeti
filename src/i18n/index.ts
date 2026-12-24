import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import fr from './fr';
import en from './en';
import ar from './ar';
import tn from './tn';
import { LanguageCode } from '../types';

export const resources = {
  fr: { translation: fr },
  en: { translation: en },
  ar: { translation: ar },
  tn: { translation: tn },
};

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; isRTL: boolean }[] = [
  { code: 'fr', label: 'Français', isRTL: false },
  { code: 'tn', label: 'الدارجة التونسية', isRTL: true },
  { code: 'ar', label: 'العربية', isRTL: true },
  { code: 'en', label: 'English', isRTL: false },
];

export const isRTLLanguage = (code: LanguageCode) => code === 'ar' || code === 'tn';

export const detectDeviceLanguage = (): LanguageCode => {
  const locales = Localization.getLocales();
  const primary = locales?.[0]?.languageCode?.toLowerCase();
  const region = locales?.[0]?.regionCode?.toUpperCase();

  if (primary === 'ar') {
    return region === 'TN' ? 'tn' : 'ar';
  }
  if (primary === 'en') return 'en';
  return 'fr';
};

export const initI18n = (initialLang?: LanguageCode) => {
  const lng = initialLang ?? detectDeviceLanguage();
  if (!i18n.isInitialized) {
    i18n.use(initReactI18next).init({
      resources,
      lng,
      fallbackLng: 'fr',
      compatibilityJSON: 'v4',
      interpolation: {
        escapeValue: false,
      },
    });
  } else {
    i18n.changeLanguage(lng);
  }
  return lng;
};

export default i18n;
