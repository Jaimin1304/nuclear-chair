/**
 * Lightweight 8-bit chiptune Web Audio synthesizer + safe mobile haptic helper.
 * Requires no external audio assets; respects mute toggle gracefully.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  muted = false;

  unlock() {
    if (typeof window === 'undefined' || this.muted) return;
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      /* Audio blocked or unavailable. */
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    delay = 0,
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  click() {
    this.tone(520, 680, 0.055, 'square', 0.045);
  }

  turn() {
    this.tone(330, 440, 0.08, 'triangle', 0.06);
    this.tone(494, 587, 0.09, 'triangle', 0.05, 0.055);
  }

  success() {
    this.tone(523, 523, 0.09, 'square', 0.05, 0);
    this.tone(659, 659, 0.09, 'square', 0.05, 0.07);
    this.tone(784, 1046, 0.16, 'square', 0.055, 0.14);
  }

  tick(step = 0) {
    this.tone(420 + step * 65, 420 + step * 65, 0.05, 'square', 0.04);
  }

  /** Comedic low-score dud: tiny firecracker poof + two-note crow caw! */
  dud() {
    this.tone(240, 110, 0.12, 'triangle', 0.07, 0);
    this.tone(620, 490, 0.13, 'sawtooth', 0.04, 0.28);
    this.tone(590, 460, 0.16, 'sawtooth', 0.04, 0.46);
  }

  /** Layered retro nuclear blast: sub drop + low-pass noise roar + optional flash ring. */
  blast(intensity: number) {
    if (intensity < 25) {
      this.dud();
      return;
    }
    const ctx = this.getContext();
    if (!ctx) return;
    const power = Math.min(1, Math.max(0, (intensity - 25) / 75));
    const dur = 0.55 + power * 0.75;
    const now = ctx.currentTime;

    // 1. Sub-bass impact drop
    this.tone(135 + power * 45, 24, dur, 'sine', 0.14 + power * 0.12);
    this.tone(95, 28, dur * 0.7, 'triangle', 0.07 + power * 0.06);

    // 2. Filtered white-noise shockwave roar
    try {
      const length = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        // Slightly stepped noise for retro 8-bit crunch
        data[i] = i % 3 === 0 ? Math.random() * 2 - 1 : data[i - 1] ?? 0;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100 + power * 1800, now);
      filter.frequency.exponentialRampToValueAtTime(90, now + dur);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.11 + power * 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
      noise.stop(now + dur);
    } catch {
      /* Ignore noise buffer failure. */
    }

    // 3. Dramatic high flash ping on huge nukes
    if (intensity >= 75) {
      this.tone(1320, 880, 0.28, 'sine', 0.04, 0.02);
    }
  }
}

export const sound = new SoundEngine();

export function vibrateBlast(intensity: number) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    if (intensity < 25) navigator.vibrate(18);
    else if (intensity < 60) navigator.vibrate([30, 30, 40]);
    else if (intensity < 85) navigator.vibrate([50, 30, 120]);
    else navigator.vibrate([60, 25, 160, 35, 90]);
  } catch {
    /* Haptics unsupported. */
  }
}
