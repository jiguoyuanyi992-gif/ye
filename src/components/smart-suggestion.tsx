"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "./glass-card";
import { motion } from "framer-motion";
import {
  getMedicationRecords, getBloodPressureRecords, hasTodaysMedication, hasTodaysBPRecord,
} from "@/lib/db";
import { calculateStats } from "@/lib/stats";
import { getCurrentMonth } from "@/lib/utils";
import { RefreshCw } from "lucide-react";

interface Suggestion {
  text: string;
  emoji: string;
  type: "task" | "weather" | "time" | "stats" | "general";
}

const WEATHER_CACHE_KEY = "nl-weather-cache";

function getCachedWeather(): { temp: number; code: number } | null {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const { data, time } = JSON.parse(raw);
    if (Date.now() - time < 60 * 60 * 1000) return { temp: data.temp, code: data.code };
    return null;
  } catch { return null; }
}

function generateSuggestions(): Suggestion[] {
  const list: Suggestion[] = [];
  const hour = new Date().getHours();

  // Task-based
  const medDone = hasTodaysMedication();
  const bpDone = hasTodaysBPRecord();

  if (!medDone) list.push({ text: "今天还没吃降压药，记得按时吃", emoji: "💊", type: "task" });
  if (!bpDone) list.push({ text: "今天测一下血压吧，了解身体状况", emoji: "❤️", type: "task" });
  if (medDone && bpDone) list.push({ text: "今天的任务都完成了，做得很棒", emoji: "🌟", type: "task" });

  // Stats-based (monthly)
  const meds = getMedicationRecords();
  const bps = getBloodPressureRecords();
  if (meds.length > 0 || bps.length > 0) {
    const stats = calculateStats(meds, bps, getCurrentMonth());
    if (stats.adherenceRate >= 80) list.push({ text: `本月服药率${stats.adherenceRate}%，保持得很好`, emoji: "✨", type: "stats" });
    else if (stats.adherenceRate >= 1 && stats.adherenceRate < 60) list.push({ text: "本月服药偏少，设个闹钟提醒自己", emoji: "⏰", type: "stats" });
    if (stats.streak >= 7) list.push({ text: `已连续坚持${stats.streak}天，真了不起`, emoji: "🔥", type: "stats" });
    if (stats.measurementCount < 5 && bps.length > 0) list.push({ text: "本月测压次数偏少，建议多测几次", emoji: "📊", type: "stats" });
  }

  // Time-based
  if (hour >= 22 || hour < 6) list.push({ text: "夜深了，早点休息，明天精神好", emoji: "🌙", type: "time" });
  else if (hour >= 12 && hour < 14) list.push({ text: "中午了，休息半小时对血压有好处", emoji: "😴", type: "time" });
  else if (hour >= 6 && hour < 9) list.push({ text: "早晨是测量血压的好时机", emoji: "☀️", type: "time" });

  // Weather-based
  const w = getCachedWeather();
  if (w) {
    if (w.temp < 5) list.push({ text: "天气冷，出门多穿点，注意血管保暖", emoji: "❄️", type: "weather" });
    else if (w.temp > 33) list.push({ text: "天热多喝水，避免在烈日下长时间活动", emoji: "☀️", type: "weather" });
    else if (w.temp > 28) list.push({ text: "今天较热，注意防暑", emoji: "🌤️", type: "weather" });
    else if (w.code >= 61 && w.code <= 82) list.push({ text: "今天有雨，出门记得带伞", emoji: "🌂", type: "weather" });
  }

  // General fallback
  if (list.length === 0) {
    list.push({ text: "今天也要照顾好自己", emoji: "🌿", type: "general" });
  }

  return list;
}

export function SmartSuggestion() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setSuggestions(generateSuggestions());
  }, []);

  const cycle = () => {
    if (suggestions.length > 1) setIndex((i) => (i + 1) % suggestions.length);
  };

  const current = suggestions[index];

  if (!current) return null;

  const typeColors: Record<string, string> = {
    task: "bg-[#A8C5A0]/10 text-[#4A5D4A] border-[#A8C5A0]/30",
    weather: "bg-[#7EC8E3]/10 text-[#4A5D4A] border-[#7EC8E3]/30",
    time: "bg-[#E8A87C]/10 text-[#4A5D4A] border-[#E8A87C]/30",
    stats: "bg-[#8DB48E]/10 text-[#4A5D4A] border-[#8DB48E]/30",
    general: "bg-white/60 text-[#4A5D4A] border-[#A8C5A0]/20",
  };

  return (
    <GlassCard className={"mb-4 " + (typeColors[current.type] || typeColors.general)}>
      <div className="flex items-start gap-3">
        <span className="text-lg mt-0.5">{current.emoji}</span>
        <div className="flex-1">
          <p className="text-sm leading-relaxed">{current.text}</p>
        </div>
        {suggestions.length > 1 && (
          <button onClick={cycle} className="shrink-0 p-1 rounded-full hover:bg-white/50 transition-colors">
            <RefreshCw size={15} className="text-[#A8C5A0]" />
          </button>
        )}
      </div>
    </GlassCard>
  );
}
