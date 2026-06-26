"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { GlassCard } from "./glass-card";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, ChevronLeft, Play, Pause, Clock, Music, Mic2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ambientEngine } from "@/lib/ambient-engine";
import { SOUND_DEFS, MIX_PRESETS, RESERVED_SLOTS, getSoundDef } from "@/lib/sound-defs";

// ── Sound Grid Item ──

function SoundItem({ def }: { def: (typeof SOUND_DEFS)[number] }) {
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [vol, setVol] = useState(0.5);

  const toggle = () => {
    if (active) {
      ambientEngine.stop(def.id);
      setActive(false);
      setPaused(false);
    } else {
      if (def.file) ambientEngine.startAudio(def.id, def.file, vol);
      else if (def.patch) ambientEngine.start(def.id, def.patch, vol);
      setActive(true);
      setPaused(false);
    }
  };

  const handleVol = (v: number) => { setVol(v); ambientEngine.setVolume(def.id, v); };

  const handlePause = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (paused) { ambientEngine.resume(def.id); setPaused(false); }
    else { ambientEngine.pause(def.id); setPaused(true); }
  };

  return (
    <div className={cn("rounded-3xl border p-4 transition-all", active ? "bg-white/80 border-[#8DB48E]/40 shadow-md" : "bg-white/60 border-white/30 hover:bg-white/70 hover:border-[#A8C5A0]/30")}>
      <div className="flex items-center gap-3 cursor-pointer" onClick={toggle}>
        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 transition-colors", active ? "bg-[#8DB48E]/15" : "bg-white/60")}>
          {active ? (
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <Music size={20} className="text-[#8DB48E]" />
            </motion.div>
          ) : (
            <Play size={20} className="text-[#4A5D4A]/60" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-base">{def.emoji}</span>
            <span className="text-sm font-medium text-[#4A5D4A]">{def.label}</span>
            {active && !paused && <span className="w-2 h-2 rounded-full bg-[#8DB48E] animate-pulse" />}
            {paused && <span className="text-[10px] text-[#A8C5A0]">已暂停</span>}
          </div>
          <p className="text-[11px] text-[#7A8F7A] mt-0.5">{def.desc}</p>
        </div>
        {active && (
          <button onClick={handlePause} className="p-2 rounded-full hover:bg-white/50 transition-colors">
            {paused ? <Play size={16} className="text-[#8DB48E]" /> : <Pause size={16} className="text-[#8DB48E]" />}
          </button>
        )}
      </div>
      <AnimatePresence>
        {active && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-3 pt-3 border-t border-[#A8C5A0]/20">
              <div className="flex items-center gap-2">
                <Volume2 size={14} className="text-[#7A8F7A] shrink-0" />
                <input type="range" min="0" max="1" step="0.05" value={vol}
                  onChange={(e) => handleVol(parseFloat(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[#E8E8E0] accent-[#8DB48E]
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#8DB48E] [&::-webkit-slider-thumb]:shadow-sm"
                />
                <span className="text-[10px] text-[#7A8F7A] w-8 text-right tabular-nums">{Math.round(vol * 100)}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Mix Preset Card — click toggles start/stop only, NO pause button inside mix card ──

function MixPresetCard({ preset }: { preset: (typeof MIX_PRESETS)[number] }) {
  const [allActive, setAllActive] = useState(false);

  const toggle = () => {
    if (allActive) {
      preset.sounds.forEach((id) => ambientEngine.stop(id));
      setAllActive(false);
    } else {
      preset.sounds.forEach((id) => {
        const def = getSoundDef(id);
        if (def) {
          if (def.file) ambientEngine.startAudio(id, def.file);
          else if (def.patch) ambientEngine.start(id, def.patch);
        }
      });
      setAllActive(true);
    }
  };

  return (
    <button onClick={toggle} className={cn("flex items-center gap-3 p-3 rounded-2xl transition-all text-left w-full",
      allActive ? "bg-[#8DB48E]/15 border border-[#8DB48E]/30" : "bg-white/50 border border-transparent hover:bg-white/70")}>
      <span className="text-lg">{preset.emoji}</span>
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-[#4A5D4A]">{preset.label}</span>
        <p className="text-[10px] text-[#7A8F7A] mt-0.5">{preset.desc}</p>
      </div>
      {allActive && <span className="text-[10px] text-[#8DB48E] font-medium shrink-0">播放中</span>}
    </button>
  );
}

// ── Breathing Exercise ──

function BreathingExercise() {
  const [phase, setPhase] = useState<"idle" | "inhale" | "hold" | "exhale">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startBreathing = () => {
    const phases: Array<{ p: typeof phase; dur: number }> = [
      { p: "inhale", dur: 4000 },
      { p: "hold", dur: 7000 },
      { p: "exhale", dur: 4000 },
    ];
    let step = 0;
    setPhase("inhale");
    const cycle = () => {
      timerRef.current = setTimeout(() => {
        step = (step + 1) % 3;
        setPhase(phases[step].p);
        cycle();
      }, phases[step].dur);
    };
    cycle();
  };

  const stopBreathing = () => { if (timerRef.current) clearTimeout(timerRef.current); timerRef.current = null; setPhase("idle"); };
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const scale = phase === "inhale" ? 1.4 : phase === "exhale" ? 0.7 : 1;
  const text = phase === "idle" ? "开始" : phase === "inhale" ? "吸气..." : phase === "hold" ? "保持..." : "呼气...";
  const bg = phase === "idle" ? "from-[#8DB48E] to-[#A8C5A0]" : phase === "inhale" ? "from-[#7EC8E3] to-[#8DB48E]" : phase === "hold" ? "from-[#8DB48E] to-[#A8C5A0]" : "from-[#A8C5A0] to-[#7A8F7A]";

  return (
    <GlassCard>
      <h3 className="text-base font-medium text-[#4A5D4A] mb-3">🌬️ 呼吸练习</h3>
      <div className="flex flex-col items-center py-4">
        <motion.div animate={{ scale }} transition={{ duration: 4, ease: "easeInOut" }}
          className={cn("w-24 h-24 rounded-full bg-gradient-to-br flex items-center justify-center", bg)}>
          <span className="text-white text-sm font-medium">{text}</span>
        </motion.div>
        {phase === "idle" ? (
          <button onClick={startBreathing} className="mt-4 px-6 py-2 rounded-full bg-[#8DB48E] text-white text-sm font-medium hover:bg-[#7BA37E] transition-colors">开始</button>
        ) : (
          <div className="text-center mt-4">
            <p className="text-xs text-[#7A8F7A]">4-7-8 呼吸法 · 跟着节奏呼吸</p>
            <button onClick={stopBreathing} className="mt-2 text-[10px] text-[#E8A87C] hover:text-[#d4895c] transition-colors">停止</button>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

// ── Sleep Timer ──

function SleepTimer({ onTimeout }: { onTimeout: () => void }) {
  const [minutes, setMinutes] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || remaining <= 0) return;
    const timer = setInterval(() => {
      setRemaining((r) => { if (r <= 1) { clearInterval(timer); setRunning(false); onTimeout(); return 0; } return r - 1; });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, remaining, onTimeout]);

  const start = (m: number) => { setMinutes(m); setRemaining(m * 60); setRunning(true); };
  const stop = () => { setRunning(false); setRemaining(0); setMinutes(0); };
  const pct = minutes > 0 ? remaining / (minutes * 60) : 0;

  return (
    <GlassCard>
      <h3 className="text-base font-medium text-[#4A5D4A] mb-3">⏱️ 定时关闭</h3>
      {!running ? (
        <div className="grid grid-cols-2 gap-2">
          {[30, 60].map((m) => (
            <button key={m} onClick={() => start(m)} className="py-3 rounded-2xl bg-white/60 text-sm font-medium text-[#4A5D4A] hover:bg-white/80 transition-colors">{m} 分钟</button>
          ))}
        </div>
      ) : (
        <div>
          <div className="h-2 rounded-full bg-[#E8E8E0] overflow-hidden mb-2">
            <motion.div initial={{ width: "100%" }} animate={{ width: `${pct * 100}%` }} className="h-full rounded-full bg-[#8DB48E]" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#7A8F7A]">剩余 {Math.floor(remaining / 60)}:{(remaining % 60).toString().padStart(2, "0")}</span>
            <button onClick={stop} className="text-xs text-[#E8A87C]">取消</button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}

// ── Sleep Tips ──

const SLEEP_TIPS = [
  "睡前半小时放下手机，让大脑慢慢放松", "保持卧室安静、黑暗，温度在18-22度最适宜",
  "睡前可以用温水泡脚，帮助身体放松", "睡前不要喝浓茶或咖啡，可以喝杯温牛奶",
  "规律的作息时间比睡够时长更重要", "白天适当晒晒太阳，有助于调节睡眠节律",
  "如果睡不着就起床走走，不要在床上翻来覆去", "晚饭不要吃太饱，睡前2小时停止进食",
  "听轻柔的自然声音可以帮助入睡", "深呼吸10次，让心跳慢慢平静下来",
  "睡前做简单的拉伸，缓解一天的疲劳", "保持心情平和，不要带着焦虑入睡",
];

// ── Main Component ──

export function SleepPage() {
  const [showTimer, setShowTimer] = useState(false);
  const [showMix, setShowMix] = useState(false);
  const [showReserved, setShowReserved] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => { setTipIndex(Math.floor(Math.random() * SLEEP_TIPS.length)); }, []);

  const handleTimeout = useCallback(() => { ambientEngine.stopAll(800); }, []);
  const nextTip = () => setTipIndex((i) => (i + 1) % SLEEP_TIPS.length);
  const activeCount = ambientEngine.getActiveCount();

  return (
    <div className="min-h-screen pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/"><button className="p-2 -ml-2 rounded-xl hover:bg-white/40 transition-colors"><ChevronLeft size={24} className="text-[#4A5D4A]" /></button></Link>
        <h1 className="text-xl font-semibold text-[#4A5D4A]">助眠</h1>
        {activeCount > 0 && <span className="ml-auto text-[10px] text-[#8DB48E] bg-[#8DB48E]/10 px-2 py-0.5 rounded-full">{activeCount} 个音源</span>}
      </div>

      <div className="space-y-3 mb-4">
        {SOUND_DEFS.map((def, idx) => (
          <motion.div key={def.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
            <SoundItem def={def} />
          </motion.div>
        ))}
      </div>

      <button onClick={() => setShowMix(!showMix)} className="w-full mb-3 py-2 px-4 rounded-2xl bg-white/60 text-xs text-[#7A8F7A] hover:bg-white/80 transition-colors flex items-center justify-center gap-2">
        <Mic2 size={14} />{showMix ? "收起混音预设" : "混音预设"}
      </button>

      <AnimatePresence>
        {showMix && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden space-y-2 mb-4">
            {MIX_PRESETS.map((p) => (<MixPresetCard key={p.id} preset={p} />))}
          </motion.div>
        )}
      </AnimatePresence>

      <GlassCard className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-[#4A5D4A]">定时关闭</span>
          <button onClick={() => setShowTimer(!showTimer)} className="text-[11px] text-[#A8C5A0] hover:text-[#7A8F7A] transition-colors flex items-center gap-1">
            <Clock size={14} />{showTimer ? "关闭" : "设置"}
          </button>
        </div>
        {showTimer && <SleepTimer onTimeout={handleTimeout} />}
        <div className="mt-3 pt-3 border-t border-[#A8C5A0]/20">
          <button onClick={() => setShowReserved(!showReserved)} className="text-[11px] text-[#A8C5A0] hover:text-[#7A8F7A] transition-colors flex items-center gap-1">
            <Music size={12} />{showReserved ? "收起" : "更多功能筹划中"}
          </button>
          <AnimatePresence>
            {showReserved && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-2 space-y-1">
                {RESERVED_SLOTS.map((slot) => (
                  <div key={slot.type} className="p-2 rounded-xl bg-white/40 text-[11px] text-[#7A8F7A] flex items-center gap-2">
                    <span className="text-[#A8C5A0]">·</span><span>{slot.label} — {slot.description}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </GlassCard>

      <div className="mb-4"><BreathingExercise /></div>

      <GlassCard>
        <div className="flex items-start gap-3">
          <span className="text-lg shrink-0 mt-0.5">💤</span>
          <div className="flex-1">
            <p className="text-sm text-[#4A5D4A] leading-relaxed">{SLEEP_TIPS[tipIndex]}</p>
            <button onClick={nextTip} className="mt-2 text-[10px] text-[#A8C5A0] hover:text-[#7A8F7A] transition-colors">换一条</button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
