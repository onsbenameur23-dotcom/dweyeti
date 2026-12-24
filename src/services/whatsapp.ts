import { Linking, Share } from 'react-native';
import { Medication } from '../types';
import i18n from '../i18n';

const IMPORT_PREFIX = 'DWEYETI:';

/**
 * Normalizes a phone number for wa.me links.
 * Any 8-digit number is automatically prefixed with 216 (Tunisia).
 */
export function normalizePhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 8) {
    return `216${digits}`;
  }
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  return digits;
}

export async function openWhatsAppMessage(rawPhone: string, message: string): Promise<boolean> {
  const phone = normalizePhoneForWhatsApp(rawPhone);
  if (!phone) return false;
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${phone}?text=${encoded}`;
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return true;
    }
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export function encodeMedicationList(medications: Medication[]): string {
  const compact = medications.map((m) => ({
    n: m.name,
    d: m.dose,
    t: m.times,
    m: m.mealTiming,
    p: m.remainingPills,
    r: m.renewalDate ?? '',
  }));
  const json = JSON.stringify(compact);
  const header = i18n.t('caregiver.shareListHeader');
  return `${header}\n${IMPORT_PREFIX}${json}`;
}

export function parseMedicationImport(input: string): Medication[] | null {
  try {
    const idx = input.indexOf(IMPORT_PREFIX);
    const jsonPart = idx >= 0 ? input.slice(idx + IMPORT_PREFIX.length).trim() : input.trim();
    const parsed = JSON.parse(jsonPart);
    if (!Array.isArray(parsed)) return null;

    const now = new Date().toISOString();
    const meds: Medication[] = [];

    for (const item of parsed) {
      const name = String(item.n ?? item.name ?? '').trim();
      const dose = String(item.d ?? item.dose ?? '').trim();
      const times = Array.isArray(item.t ?? item.times)
        ? (item.t ?? item.times).map((t: unknown) => String(t).trim()).filter(Boolean)
        : [];
      if (!name || times.length === 0) continue;
      meds.push({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        name,
        dose: dose || '1',
        times,
        mealTiming: ['before', 'during', 'after', 'any'].includes(item.m ?? item.mealTiming)
          ? (item.m ?? item.mealTiming)
          : 'any',
        remainingPills: Number(item.p ?? item.remainingPills ?? 30) || 0,
        renewalDate: item.r || item.renewalDate || undefined,
        createdAt: now,
      });
    }

    return meds.length > 0 ? meds : null;
  } catch {
    return null;
  }
}

export async function shareViaSystem(medications: Medication[]): Promise<void> {
  const message = encodeMedicationList(medications);
  await Share.share({ message });
}
