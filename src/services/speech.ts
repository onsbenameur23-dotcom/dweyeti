import * as Speech from 'expo-speech';
import { LanguageCode } from '../types';

export function getSpeechLocale(lang: LanguageCode): string {
  switch (lang) {
    case 'ar':
    case 'tn':
      return 'ar-TN';
    case 'en':
      return 'en-US';
    case 'fr':
    default:
      return 'fr-FR';
  }
}

export function speakMessage(message: string, lang: LanguageCode): void {
  try {
    Speech.stop();
    Speech.speak(message, {
      language: getSpeechLocale(lang),
      rate: 0.9, // Slightly slower for clarity for elderly users
      pitch: 1.0,
    });
  } catch (err) {
    console.warn('Speech error:', err);
  }
}

export function stopSpeaking(): void {
  try {
    Speech.stop();
  } catch {
    // ignore
  }
}
