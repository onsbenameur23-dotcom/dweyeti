import { DayStat, DoseLog, Medication, ScheduledDose } from '../types';

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildDoseLogId(medicationId: string, date: string, time: string): string {
  return `${medicationId}_${date}_${time}`;
}

export function isValidTime(time: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time.trim());
}

export function getScheduledDate(dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
}

export function buildTodaySchedule(
  medications: Medication[],
  logs: DoseLog[],
  now: Date = new Date()
): ScheduledDose[] {
  const todayStr = formatDateISO(now);
  const logMap = new Map<string, DoseLog>();
  for (const log of logs) {
    if (log.date === todayStr) {
      logMap.set(log.id, log);
    }
  }

  const doses: ScheduledDose[] = [];
  for (const med of medications) {
    for (const rawTime of med.times) {
      const time = rawTime.trim();
      if (!isValidTime(time)) continue;
      const id = buildDoseLogId(med.id, todayStr, time);
      const log = logMap.get(id);
      const scheduledDateObj = getScheduledDate(todayStr, time);
      const taken = Boolean(log);
      const isLate = !taken && now.getTime() - scheduledDateObj.getTime() > 5 * 60 * 1000;
      doses.push({
        id,
        medication: med,
        date: todayStr,
        time,
        taken,
        takenAt: log?.takenAt,
        isLate,
        isNext: false,
        scheduledDateObj,
      });
    }
  }

  doses.sort((a, b) => a.scheduledDateObj.getTime() - b.scheduledDateObj.getTime());

  // Mark the first untaken upcoming (or late) dose as "next"
  const firstUntaken = doses.find((d) => !d.taken);
  if (firstUntaken) {
    firstUntaken.isNext = true;
  }

  return doses;
}

export function getDaysUntilRenewal(renewalDate?: string): number | null {
  if (!renewalDate || !/^\d{4}-\d{2}-\d{2}$/.test(renewalDate)) return null;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = renewalDate.split('-').map(Number);
  const target = new Date(y, m - 1, d).getTime();
  return Math.round((target - todayStart) / (1000 * 60 * 60 * 24));
}

export function buildLast7DaysStats(
  medications: Medication[],
  logs: DoseLog[],
  now: Date = new Date()
): DayStat[] {
  const dayNames = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  const totalPerDay = medications.reduce(
    (sum, m) => sum + m.times.filter(isValidTime).length,
    0
  );

  const stats: DayStat[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = formatDateISO(d);
    const taken = logs.filter((l) => l.date === dateStr).length;
    const total = totalPerDay;
    const ratio = total > 0 ? Math.min(1, taken / total) : 0;
    stats.push({
      date: dateStr,
      label: dayNames[d.getDay()],
      taken,
      total,
      ratio,
    });
  }
  return stats;
}
