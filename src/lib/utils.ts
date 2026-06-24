import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Get today's date string respecting night-shift offset */
const NS_KEY = "night-lamp-nightshift";

function getShiftOffset(): number {
  try {
    const raw = localStorage.getItem(NS_KEY);
    if (!raw) return 0;
    const s = JSON.parse(raw);
    return s?.enabled ? s.dayStartHour : 0;
  } catch {
    return 0;
  }
}

export function getToday(): string {
  const now = new Date();
  const offset = getShiftOffset();
  if (offset > 0 && now.getHours() < offset) {
    const d = new Date(now);
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function getCurrentMonth(): string {
  const now = new Date();
  const offset = getShiftOffset();
  let y = now.getFullYear();
  let m = now.getMonth();
  if (offset > 0 && now.getHours() < offset) {
    m -= 1;
    if (m < 0) { m = 11; y -= 1; }
  }
  return `${y}-${String(m + 1).padStart(2, "0")}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function getMonthRange(month: string): { start: string; end: string; totalDays: number } {
  const [y, m] = month.split("-").map(Number);
  const totalDays = getDaysInMonth(y, m);
  const start = `${month}-01`;
  const end = `${month}-${String(totalDays).padStart(2, "0")}`;
  return { start, end, totalDays };
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  return `${month}/${day}`;
}

export function isInCurrentMonth(dateStr: string): boolean {
  return dateStr.startsWith(getCurrentMonth());
}

/** Time-of-day segment for greeting */
export function getTimeSegment(): "morning" | "afternoon" | "evening" | "night" {
  const h = new Date().getHours();
  const offset = getShiftOffset();
  const adjH = offset > 0 ? (h < offset ? h + 24 : h) : h;
  const base = offset > 0 ? offset : 6;
  if (adjH >= base && adjH < base + 6) return "morning";
  if (adjH >= base + 6 && adjH < base + 12) return "afternoon";
  if (adjH >= base + 12 && adjH < base + 16) return "evening";
  return "night";
}
