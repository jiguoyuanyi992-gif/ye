"use client";

// ──────────────────────────────────────────────
//  Sound definitions — 7 ambient patches + mix
//  presets + reserved feature stubs.
//  Each patch is a factory: (ctx, dest) => AudioNode[]
//  Patches are lazily loaded — no audio created
//  until first start() call.
// ──────────────────────────────────────────────

// AudioContext is a global DOM type — no import needed

export interface SoundDef {
  id: string;
  label: string;
  emoji: string;
  color: string;
  desc: string;
  tags: string[];
  file: string;  // path to audio file in assets/audio/
  patch?: (ctx: AudioContext, dest: AudioNode) => AudioNode[];  // fallback synth
}

export interface MixPreset {
  id: string;
  label: string;
  emoji: string;
  sounds: string[];          // sound IDs to combine
  desc: string;
}

export interface ReservedSlot {
  type: "weather_recommend" | "usage_recommend" | "favorites";
  label: string;
  description: string;
}

// ── Noise helper ──

function makeNoise(ctx: AudioContext, dur = 4) {
  const size = ctx.sampleRate * dur;
  const buf = ctx.createBuffer(1, size, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < size; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function noiseSrc(ctx: AudioContext, dur = 4) {
  const src = ctx.createBufferSource();
  src.buffer = makeNoise(ctx, dur);
  src.loop = true;
  return src;
}

function lfo(ctx: AudioContext, freq: number, gainVal: number, target: AudioParam | AudioNode) {
  const o = ctx.createOscillator();
  o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = gainVal;
  o.connect(g);
  if (target instanceof AudioParam) g.connect(target);
  else (g as unknown as AudioNode).connect(target as unknown as AudioNode);
  o.start();
  return [o, g];
}

// ── 7 Sound patches ──

export const SOUND_DEFS: SoundDef[] = [
  { id: "rain_light", label: "小雨", emoji: "🌧️", color: "#7EC8E3", desc: "轻柔的雨声伴你入眠", tags: ["rain", "calm"], file: "/sounds/rain_light.wav" },
  { id: "rain_window", label: "雨打窗户", emoji: "🪟", color: "#6BA3C7", desc: "雨滴敲打窗棂的声音", tags: ["rain", "indoor"], file: "/sounds/rain_window.wav" },
  { id: "rain_heavy", label: "大雨", emoji: "🌧️💧", color: "#4A7FA5", desc: "滂沱大雨的声音", tags: ["rain", "heavy"], file: "/sounds/rain_heavy.wav" },
  { id: "beach_night", label: "海边夜晚", emoji: "🌊", color: "#4A90D9", desc: "海浪轻拍，海风微拂", tags: ["water", "calm", "night"], file: "/sounds/beach_night.wav" },
  { id: "campfire", label: "篝火", emoji: "🔥", color: "#E8A87C", desc: "温暖的火光与噼啪声", tags: ["fire", "warm"], file: "/sounds/campfire.wav" },
  { id: "rain_train", label: "雨夜列车", emoji: "🚂", color: "#8B7355", desc: "列车在雨夜中行驶", tags: ["rain", "travel", "night"], file: "/sounds/rain_train.wav" },
  { id: "rain_city", label: "城市夜雨", emoji: "🌃", color: "#7A8F7A", desc: "雨中的城市安静下来", tags: ["rain", "city", "night"], file: "/sounds/rain_city.wav" },
  { id: "cafe", label: "咖啡馆", emoji: "☕", color: "#C4936B", desc: "温暖的咖啡厅氛围", tags: ["indoor", "warm", "social"], file: "/sounds/cafe.wav" },
  { id: "night_insects", label: "深夜虫鸣", emoji: "🦗", color: "#5D8A5D", desc: "夏夜的虫鸣声", tags: ["nature", "night", "summer"], file: "/sounds/night_insects.wav" }
];

export const MIX_PRESETS: MixPreset[] = [
  { id: "rain_fire", label: "雨声 + 篝火", emoji: "🌧️🔥", sounds: ["rain_light", "campfire"],
    desc: "雨夜中温暖的篝火" },
  { id: "rain_wave", label: "雨声 + 海浪", emoji: "🌧️🌊", sounds: ["rain_light", "beach_night"],
    desc: "雨与海的交融" },
  { id: "rain_insect", label: "雨声 + 虫鸣", emoji: "🌧️🦗", sounds: ["rain_light", "night_insects"],
    desc: "雨中的夏夜虫鸣" },
  { id: "city_cafe", label: "城市夜雨 + 咖啡馆", emoji: "🌃☕", sounds: ["rain_city", "cafe"],
    desc: "在咖啡馆听雨" },
  { id: "wave_fire", label: "海浪 + 篝火", emoji: "🌊🔥", sounds: ["beach_night", "campfire"],
    desc: "海边的篝火晚会" },
];
export const RESERVED_SLOTS: ReservedSlot[] = [
  {
    type: "weather_recommend",
    label: "天气推荐",
    description: "根据当前天气自动推荐助眠组合",
  },
  {
    type: "usage_recommend",
    label: "习惯推荐",
    description: "根据你的使用习惯推荐环境音",
  },
  {
    type: "favorites",
    label: "收藏组合",
    description: "收藏你喜欢的音效组合",
  },
];

/** Find a sound definition by ID */
export function getSoundDef(id: string): SoundDef | undefined {
  return SOUND_DEFS.find((s) => s.id === id);
}

/** Get sounds matching a tag */
export function getSoundsByTag(tag: string): SoundDef[] {
  return SOUND_DEFS.filter((s) => s.tags.includes(tag));
}




