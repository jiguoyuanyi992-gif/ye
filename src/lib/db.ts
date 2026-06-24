import type {
  MedicationRecord,
  BloodPressureRecord,
  CheckInRecord,
  WaterRecord,
  NightShiftSettings,
  ReminderTime,
  MoodType,
} from "./types";

const MED_PREFIX = "night-lamp-medication";
const BP_PREFIX = "night-lamp-bp";
const CHECKIN_PREFIX = "night-lamp-checkin";
const WATER_PREFIX = "night-lamp-water";
const NS_PREFIX = "night-lamp-nightshift";
const REMINDER_PREFIX = "night-lamp-reminders";

function safeGetItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSetItem<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// ── Medication ──

export function getMedicationRecords(): MedicationRecord[] {
  return safeGetItem<MedicationRecord[]>(MED_PREFIX, []);
}

export function setMedicationRecord(date: string, taken: boolean): void {
  const records = getMedicationRecords();
  const idx = records.findIndex((r) => r.date === date);
  if (idx >= 0) records[idx] = { date, taken };
  else records.push({ date, taken });
  safeSetItem(MED_PREFIX, records);
}

export function getMedicationRecord(date: string): MedicationRecord | undefined {
  return getMedicationRecords().find((r) => r.date === date);
}

export function hasTodaysMedication(): boolean {
  const d = new Date();
  const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return getMedicationRecord(ds)?.taken ?? false;
}

// ── Blood Pressure ──

export function getBloodPressureRecords(): BloodPressureRecord[] {
  return safeGetItem<BloodPressureRecord[]>(BP_PREFIX, []);
}

export function addBloodPressureRecord(systolic: number, diastolic: number): void {
  const records = getBloodPressureRecords();
  records.push({ date: new Date().toISOString(), systolic, diastolic });
  safeSetItem(BP_PREFIX, records);
}

export function getTodaysBloodPressure(): BloodPressureRecord | undefined {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(start.getTime() + 86400000);
  return getBloodPressureRecords().find((r) => {
    const d = new Date(r.date);
    return d >= start && d < end;
  });
}

export function hasTodaysBPRecord(): boolean {
  return getTodaysBloodPressure() !== undefined;
}

/** Get the most recent BP record before today */
export function getPreviousBPRecord(): BloodPressureRecord | undefined {
  const all = getBloodPressureRecords();
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const prev = all.filter((r) => new Date(r.date).getTime() < todayStart);
  return prev.length > 0 ? prev[prev.length - 1] : undefined;
}

// ── Check-in + Mood ──

export function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function getCheckInRecords(): CheckInRecord[] {
  return safeGetItem<CheckInRecord[]>(CHECKIN_PREFIX, []);
}

export function checkInToday(mood?: MoodType): void {
  const records = getCheckInRecords();
  const today = getTodayStr();
  const idx = records.findIndex((r) => r.date === today);
  if (idx >= 0) {
    records[idx] = { date: today, mood: mood ?? records[idx].mood };
  } else {
    records.push({ date: today, mood });
  }
  safeSetItem(CHECKIN_PREFIX, records);
}

export function updateMood(mood: MoodType): void {
  const records = getCheckInRecords();
  const today = getTodayStr();
  const idx = records.findIndex((r) => r.date === today);
  if (idx >= 0) {
    records[idx] = { ...records[idx], mood };
  } else {
    records.push({ date: today, mood });
  }
  safeSetItem(CHECKIN_PREFIX, records);
}

export function hasCheckedInToday(): boolean {
  return getCheckInRecords().some((r) => r.date === getTodayStr());
}

export function getTodaysCheckInMood(): MoodType | undefined {
  return getCheckInRecords().find((r) => r.date === getTodayStr())?.mood;
}

export function getCheckInStreak(): number {
  const records = getCheckInRecords();
  if (records.length === 0) return 0;
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (records.some((r) => r.date === ds)) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export function getMonthCheckIns(year: number, month: number): CheckInRecord[] {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  return getCheckInRecords().filter((r) => r.date.startsWith(prefix));
}

// ── Water ──

export function getWaterRecords(): WaterRecord[] {
  return safeGetItem<WaterRecord[]>(WATER_PREFIX, []);
}

export function addWaterCup(): void {
  const records = getWaterRecords();
  const today = getTodayStr();
  const idx = records.findIndex((r) => r.date === today);
  if (idx >= 0) {
    records[idx] = { date: today, count: records[idx].count + 1 };
  } else {
    records.push({ date: today, count: 1 });
  }
  safeSetItem(WATER_PREFIX, records);
}

export function removeWaterCup(): void {
  const records = getWaterRecords();
  const today = getTodayStr();
  const idx = records.findIndex((r) => r.date === today);
  if (idx >= 0 && records[idx].count > 0) {
    records[idx] = { date: today, count: records[idx].count - 1 };
    safeSetItem(WATER_PREFIX, records);
  }
}

export function getTodaysWater(): number {
  const records = getWaterRecords();
  const today = getTodayStr();
  return records.find((r) => r.date === today)?.count ?? 0;
}

export function getMonthWaterTotal(year: number, month: number): number {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  return getWaterRecords()
    .filter((r) => r.date.startsWith(prefix))
    .reduce((sum, r) => sum + r.count, 0);
}

// ── Night Shift ──

export function getNightShiftSettings(): NightShiftSettings {
  return safeGetItem<NightShiftSettings>(NS_PREFIX, { enabled: false, dayStartHour: 12 });
}

export function setNightShiftSettings(s: NightShiftSettings): void {
  safeSetItem(NS_PREFIX, s);
}

// ── Reminders ──

export function getReminderTimes(): ReminderTime[] {
  return safeGetItem<ReminderTime[]>(REMINDER_PREFIX, []);
}

export function setReminderTimes(times: ReminderTime[]): void {
  safeSetItem(REMINDER_PREFIX, times);
}

export function addReminderTime(time: ReminderTime): void {
  const times = getReminderTimes();
  times.push(time);
  safeSetItem(REMINDER_PREFIX, times);
}

export function removeReminderTime(id: string): void {
  const times = getReminderTimes();
  safeSetItem(REMINDER_PREFIX, times.filter((t) => t.id !== id));
}

// ── Clear ──

export function clearAllData(): void {
  try {
    localStorage.removeItem(MED_PREFIX);
    localStorage.removeItem(BP_PREFIX);
    localStorage.removeItem(CHECKIN_PREFIX);
    localStorage.removeItem(WATER_PREFIX);
    localStorage.removeItem(NS_PREFIX);
    localStorage.removeItem(REMINDER_PREFIX);
  } catch { /* ignore */ }
}
