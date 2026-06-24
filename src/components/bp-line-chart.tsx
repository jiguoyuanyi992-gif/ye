"use client";

import { useState, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { getBloodPressureRecords } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { isBpElevated } from "@/lib/stats";
import type { TimeRange } from "@/lib/types";
import { GlassCard } from "./glass-card";
import { cn } from "@/lib/utils";

const TIME_OPTIONS: { label: string; value: TimeRange }[] = [
  { label: "近7天", value: "7d" },
  { label: "近30天", value: "30d" },
  { label: "全部", value: "all" },
];

function filterRecords(records: any[], range: TimeRange) {
  if (range === "all") return records;
  const cutoff = Date.now() - (range === "7d" ? 7 : 30) * 86400000;
  return records.filter((r) => new Date(r.date) >= new Date(cutoff));
}

function buildChartData(records: any[]) {
  const grouped = new Map<string, { s: number[]; d: number[] }>();
  for (const r of records) {
    const key = r.date.slice(0, 10);
    if (!grouped.has(key)) grouped.set(key, { s: [], d: [] });
    const g = grouped.get(key)!;
    g.s.push(r.systolic);
    g.d.push(r.diastolic);
  }
  return Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({
      date,
      displayDate: formatDate(date),
      systolic: Math.round(v.s.reduce((a: number, b: number) => a + b, 0) / v.s.length),
      diastolic: Math.round(v.d.reduce((a: number, b: number) => a + b, 0) / v.d.length),
    }));
}

function CustomDot(props: any) {
  const { cx, cy, payload, dataKey } = props;
  if (!payload) return null;
  const elevated =
    (dataKey === "systolic" && payload.systolic > 140) ||
    (dataKey === "diastolic" && payload.diastolic > 90);
  return (
    <circle
      cx={cx} cy={cy} r={4}
      fill={elevated ? "#E8A87C" : dataKey === "systolic" ? "#8DB48E" : "#7EC8E3"}
      stroke="white" strokeWidth={2}
    />
  );
}

export function BPLineChart() {
  const [range, setRange] = useState<TimeRange>("7d");
  const allRecords = getBloodPressureRecords();
  const chartData = useMemo(() => buildChartData(filterRecords(allRecords, range)), [allRecords, range]);

  if (allRecords.length === 0) {
    return (
      <GlassCard className="text-center py-10">
        <p className="text-sm text-[#7A8F7A]">还没有血压记录</p>
        <p className="text-xs text-[#A8C5A0] mt-1">记录你的第一次血压吧</p>
      </GlassCard>
    );
  }

  return (
    <div>
      {/* HyperUI tabs/1 inspired underline tab selector */}
      <div className="-mb-px flex gap-1 border-b border-[#D0D0C8] mb-5">
        {TIME_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setRange(opt.value)}
            className={cn(
              "px-4 py-2 text-sm font-medium transition-colors",
              range === opt.value
                ? "border-b-2 border-[#8DB48E] text-[#8DB48E]"
                : "border-b-2 border-transparent text-[#7A8F7A] hover:text-[#4A5D4A]"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <GlassCard>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
              <XAxis dataKey="displayDate" tick={{ fontSize: 11, fill: "#7A8F7A" }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 200]} tick={{ fontSize: 11, fill: "#7A8F7A" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "rgba(255,255,255,0.9)", backdropFilter: "blur(10px)",
                  borderRadius: "16px", border: "1px solid rgba(255,255,255,0.3)", fontSize: "13px",
                }}
                formatter={(value: any, name: any) => {
                  const label = name === "systolic" ? "收缩压" : "舒张压";
                  return [`${value} mmHg`, label];
                }}
                labelFormatter={(label: any) => `${label}`}
              />
              <ReferenceLine y={140} stroke="#E8A87C" strokeDasharray="4 4" strokeOpacity={0.5}
                label={{ value: "140", position: "insideTopRight", fontSize: 10, fill: "#E8A87C" }} />
              <ReferenceLine y={90} stroke="#E8A87C" strokeDasharray="4 4" strokeOpacity={0.5}
                label={{ value: "90", position: "insideTopRight", fontSize: 10, fill: "#E8A87C", offset: 10 }} />
              <Line type="monotone" dataKey="systolic" stroke="#8DB48E" strokeWidth={2} dot={<CustomDot />}
                activeDot={{ r: 5, fill: "#8DB48E", stroke: "white", strokeWidth: 2 }} name="systolic" />
              <Line type="monotone" dataKey="diastolic" stroke="#7EC8E3" strokeWidth={2} dot={<CustomDot />}
                activeDot={{ r: 5, fill: "#7EC8E3", stroke: "white", strokeWidth: 2 }} name="diastolic" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
