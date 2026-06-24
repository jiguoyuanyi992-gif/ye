"use client";

import { useState, useEffect } from "react";
import { getMedicationRecords, getBloodPressureRecords } from "@/lib/db";
import { calculateStats } from "@/lib/stats";
import { getCurrentMonth } from "@/lib/utils";
import type { Stats } from "@/lib/types";

export function useStats(): Stats {
  const [stats, setStats] = useState<Stats>({
    adherenceRate: 0,
    measurementCount: 0,
    streak: 0,
    totalDaysInMonth: 30,
    takenDays: 0,
  });

  useEffect(() => {
    const medRecords = getMedicationRecords();
    const bpRecords = getBloodPressureRecords();
    const month = getCurrentMonth();
    setStats(calculateStats(medRecords, bpRecords, month));
  }, []);

  return stats;
}
