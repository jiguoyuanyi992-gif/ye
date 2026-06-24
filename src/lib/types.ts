export interface MedicationRecord {
  date: string; // YYYY-MM-DD
  taken: boolean;
}

export interface BloodPressureRecord {
  date: string; // ISO datetime
  systolic: number;
  diastolic: number;
}

export type TimeRange = "7d" | "30d" | "all";

export interface Stats {
  adherenceRate: number;
  measurementCount: number;
  streak: number;
  totalDaysInMonth: number;
  takenDays: number;
}

export type MoodType = "happy" | "calm" | "neutral" | "tired" | "anxious";

export interface CheckInRecord {
  date: string; // YYYY-MM-DD
  mood?: MoodType;
}

export interface WaterRecord {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface NightShiftSettings {
  enabled: boolean;
  dayStartHour: number; // 0–23, e.g. 12 = new day starts at noon
}

export interface ReminderTime {
  id: string;
  hour: number;
  minute: number;
  label: string;
}
