// Gentle forest-style sound effects using Web Audio API
// No external audio files needed — works offline

class SoundManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startDelay: number,
    duration: number,
    volume: number,
    type: OscillatorType = "sine"
  ) {
    try {
      const ctx = this.init();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startDelay);

      // Gentle attack
      gain.gain.setValueAtTime(0, ctx.currentTime + startDelay);
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startDelay + 0.015);
      // Gentle release
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startDelay + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startDelay);
      osc.stop(ctx.currentTime + startDelay + duration);
    } catch {
      // Audio not available — silently ignore
    }
  }

  // Soft woodblock-like tap for general clicks
  click() {
    this.playTone(1200, 0, 0.06, 0.06, "triangle");
    this.playTone(800, 0.02, 0.04, 0.04, "sine");
  }

  // Two-note gentle chime — task toggled on
  complete() {
    // C5 (523), E5 (659) — major third, sounds happy
    this.playTone(523.25, 0, 0.35, 0.08, "sine");
    this.playTone(659.25, 0.12, 0.3, 0.07, "sine");
  }

  // Three-note ascending arpeggio — wind chime style for save/success
  success() {
    // Pentatonic: C5, E5, G5
    this.playTone(523.25, 0, 0.5, 0.07, "sine");
    this.playTone(659.25, 0.14, 0.42, 0.06, "sine");
    this.playTone(783.99, 0.28, 0.35, 0.05, "sine");
  }

  // Gentle swoosh for page navigation
  navigate() {
    try {
      const ctx = this.init();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(350, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(550, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.18);
    } catch {
      // ignore
    }
  }

  // Soft whoosh for task undone
  undo() {
    try {
      const ctx = this.init();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      // ignore
    }
  }
}

export const sounds = new SoundManager();
