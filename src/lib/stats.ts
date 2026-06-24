import type { MedicationRecord, BloodPressureRecord, Stats } from "./types";
import { getMonthRange, getToday } from "./utils";

export function calculateStats(medRecords: MedicationRecord[], bpRecords: BloodPressureRecord[], month: string): Stats {
  const { start, end, totalDays } = getMonthRange(month);

  const takenDays = medRecords.filter((r) => {
    const inMonth = r.date >= start && r.date <= end;
    return inMonth && r.taken;
  }).length;

  const adherenceRate = totalDays > 0 ? Math.round((takenDays / totalDays) * 100) : 0;

  const measurementCount = bpRecords.filter((r) => {
    const d = r.date.slice(0, 7);
    return d === month;
  }).length;

  const streak = calculateStreak(medRecords);

  return { adherenceRate, measurementCount, streak, totalDaysInMonth: totalDays, takenDays };
}

export function calculateStreak(records: MedicationRecord[]): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const record = records.find((r) => r.date === dateStr);
    if (record?.taken) {
      streak++;
    } else if (i > 0 && !record) {
      // No record for this day — only break if it's not today (today might not have been taken yet)
      break;
    } else if (record && !record.taken) {
      break;
    } else if (!record && i > 0) {
      break;
    }
  }
  return streak;
}

export function isBpElevated(systolic: number, diastolic: number): boolean {
  return systolic > 140 || diastolic > 90;
}
