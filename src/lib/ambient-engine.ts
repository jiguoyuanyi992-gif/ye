"use client";

// ──────────────────────────────────────────────
//  AmbientEngine — multi-sound mixer
//  Supports simultaneous playback, per-sound
//  volume, pause/resume, and lazy init.
// ──────────────────────────────────────────────

type SoundState = {
  gain: GainNode;
  nodes: AudioNode[];
  paused: boolean;
  volume: number;
  audioElement?: HTMLAudioElement;
};;

class AmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeSounds: Map<string, SoundState> = new Map();
  private _masterVolume = 0.5;
  private _ready = false;

  get ready() { return this._ready; }
  get masterVolume() { return this._masterVolume; }
  set masterVolume(v: number) {
    this._masterVolume = v;
    if (this.masterGain) {
      try { this.masterGain.gain.setValueAtTime(v, this.ctx!.currentTime); } catch {}
    }
  }

  /** Ensure AudioContext is created (must be called from a user gesture) */
  init() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (this.ctx.state === "suspended") this.ctx.resume();
      if (!this.masterGain) {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this._masterVolume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      this._ready = true;
    } catch (e) {
      console.error("AmbientEngine init failed:", e);
    }
  }

  private getCtx() {
    if (!this.ctx) this.init();
    return this.ctx;
  }

  // ── Noise helpers ──

  private makeNoise(ctx: AudioContext, dur = 4) {
    const size = ctx.sampleRate * dur;
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < size; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  private noiseSrc(ctx: AudioContext, dur = 4) {
    const src = ctx.createBufferSource();
    src.buffer = this.makeNoise(ctx, dur);
    src.loop = true;
    return src;
  }

  /** Start a synth sound (Web Audio patch) */
  start(id: string, patch: (ctx: AudioContext, dest: AudioNode) => AudioNode[], volume = 0.5) {
    if (this.activeSounds.has(id)) return;
    try {
      this.init();
      const ctx = this.ctx!;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.connect(this.masterGain!);
      const nodes = patch(ctx, gain);
      nodes.push(gain);
      this.activeSounds.set(id, { gain, nodes, paused: false, volume });
    } catch (e) {
      console.error(`AmbientEngine.start(${id}) failed:`, e);
    }
  }

  /** Play an audio file through the engine */
  startAudio(id: string, fileUrl: string, volume = 0.5) {
    if (this.activeSounds.has(id)) return;
    try {
      this.init();
      const ctx = this.ctx!;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.connect(this.masterGain!);
      const audio = new Audio(fileUrl);
      audio.loop = true;
      audio.crossOrigin = "anonymous";
      const source = ctx.createMediaElementSource(audio);
      source.connect(gain);
      audio.play().catch(e => console.error(`Audio play failed: ${id}`, e));
      this.activeSounds.set(id, { gain, nodes: [source, gain], paused: false, volume, audioElement: audio });
    } catch (e) {
      console.error(`AmbientEngine.startAudio(${id}) failed:`, e);
    }
  }

  /** Stop a single sound with optional fade-out */
  stop(id: string, fadeMs = 300) {
    const state = this.activeSounds.get(id);
    if (!state) return;
    try {
      state.gain.gain.linearRampToValueAtTime(0, this.ctx!.currentTime + fadeMs / 1000);
    } catch {}
    if (state.audioElement) {
      try { state.audioElement.pause(); state.audioElement.src = ""; } catch {}
    }
    setTimeout(() => {
      const s = this.activeSounds.get(id);
      if (s) {
        s.nodes.forEach(n => {
          try { if ("stop" in n) (n as AudioScheduledSourceNode).stop?.(); } catch {}
          try { n.disconnect(); } catch {}
        });
        this.activeSounds.delete(id);
      }
    }, fadeMs + 50);
  }

  /** Stop all sounds */
  stopAll(fadeMs = 400) {
    this.activeSounds.forEach((_, id) => this.stop(id, fadeMs));
  }

  /** Pause a sound (fade to 0, keep nodes alive) */
  pause(id: string, fadeMs = 200) {
    const state = this.activeSounds.get(id);
    if (!state || state.paused) return;
    state.paused = true;
    try {
      state.gain.gain.linearRampToValueAtTime(0, this.ctx!.currentTime + fadeMs / 1000);
    } catch {}
    if (state.audioElement) {
      try { state.audioElement.pause(); } catch {}
    }
  }

  /** Resume a paused sound */
  resume(id: string, fadeMs = 200) {
    const state = this.activeSounds.get(id);
    if (!state || !state.paused) return;
    state.paused = false;
    try {
      state.gain.gain.linearRampToValueAtTime(state.volume, this.ctx!.currentTime + fadeMs / 1000);
    } catch {}
    if (state.audioElement) {
      try { state.audioElement.play().catch(() => {}); } catch {}
    }
  }

  /** Set per-sound volume (0-1) */
  setVolume(id: string, vol: number) {
    const state = this.activeSounds.get(id);
    if (!state) return;
    try {
      state.gain.gain.setValueAtTime(vol, this.ctx!.currentTime);
    } catch {}
  }

  isActive(id: string) { return this.activeSounds.has(id); }
  isPaused(id: string) { return this.activeSounds.get(id)?.paused ?? false; }
  getActiveIds(): string[] { return Array.from(this.activeSounds.keys()); }
  getActiveCount() { return this.activeSounds.size; }
}

// Singleton
export const ambientEngine = new AmbientEngine();




