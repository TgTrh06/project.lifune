'use client';

import type { FocusAmbience } from '@lifune/shared';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx) sharedCtx = new AudioCtx();
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume().catch(() => undefined);
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.055,
  delaySec = 0,
  endFreq?: number,
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio errors when autoplay blocked
  }
}

/** Gentle double glass knock ("cốc cốc") */
export function playKnockSfx() {
  playTone(230, 0.075, 'triangle', 0.09, 0, 120);
  playTone(245, 0.075, 'triangle', 0.085, 0.14, 130);
}

/** Soft bubbly pop when a character peeks or replies */
export function playBubblePopSfx() {
  playTone(340, 0.11, 'sine', 0.055, 0, 560);
}

/** Delicate chime when a paper star drops into the Star Jar */
export function playStarChimeSfx() {
  playTone(784, 0.24, 'sine', 0.045, 0);
  playTone(1046.5, 0.34, 'sine', 0.04, 0.075);
}

/** Gentle supportive chime when cheering a friend inside Focus Room */
export function playCheerSfx() {
  playTone(587.33, 0.18, 'sine', 0.04, 0);
  playTone(880, 0.28, 'sine', 0.035, 0.07);
}

/** Warm three-note celebration triad */
export function playCelebrateSfx() {
  playTone(523.25, 0.2, 'triangle', 0.045, 0);
  playTone(659.25, 0.22, 'triangle', 0.045, 0.09);
  playTone(783.99, 0.36, 'sine', 0.05, 0.18);
}

/**
 * Lightweight procedural Web Audio soundscapes for all 4 Focus venues:
 * rain, cafe, library, brown-noise, forest.
 */
class FocusAmbienceController {
  private source: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private current: FocusAmbience = 'off';

  private baseGainFor(mode: FocusAmbience): number {
    switch (mode) {
      case 'brown-noise':
        return 0.11;
      case 'cafe':
        return 0.085;
      case 'library':
        return 0.045;
      case 'forest':
        return 0.075;
      case 'rain':
        return 0.08;
      default:
        return 0;
    }
  }

  setVolume(volume: number) {
    if (!this.gain || !sharedCtx || this.current === 'off') return;
    try {
      const target = Math.max(0.0001, this.baseGainFor(this.current) * Math.max(0.05, Math.min(1, volume)));
      this.gain.gain.setTargetAtTime(target, sharedCtx.currentTime, 0.12);
    } catch {
      // ignore
    }
  }

  set(mode: FocusAmbience, volume = 0.55) {
    if (mode === this.current) {
      this.setVolume(volume);
      return;
    }
    this.stop();
    if (mode === 'off') {
      this.current = 'off';
      return;
    }

    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const length = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      if (mode === 'brown-noise' || mode === 'library') {
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= mode === 'library' ? 2.0 : 3.0;
        }
      } else {
        // Pink-ish noise with subtle organic slow modulation
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          const slowWave =
            mode === 'forest'
              ? 0.72 + 0.28 * Math.sin((i / ctx.sampleRate) * Math.PI * 0.45)
              : mode === 'cafe'
                ? 0.8 + 0.2 * Math.sin((i / ctx.sampleRate) * Math.PI * 1.1)
                : 1;
          data[i] = (b0 + b1 + b2 + white * (mode === 'rain' ? 0.14 : 0.07)) * 0.68 * slowWave;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      if (mode === 'brown-noise') {
        filter.type = 'lowpass';
        filter.frequency.value = 320;
      } else if (mode === 'library') {
        filter.type = 'lowpass';
        filter.frequency.value = 540;
      } else if (mode === 'cafe') {
        filter.type = 'bandpass';
        filter.frequency.value = 780;
        filter.Q.value = 0.65;
      } else if (mode === 'forest') {
        filter.type = 'bandpass';
        filter.frequency.value = 560;
        filter.Q.value = 0.45;
      } else {
        filter.type = 'bandpass';
        filter.frequency.value = 1150;
        filter.Q.value = 0.55;
      }

      const peak = Math.max(0.0001, this.baseGainFor(mode) * Math.max(0.05, Math.min(1, volume)));
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 0.65);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.source = source;
      this.filter = filter;
      this.gain = gain;
      this.current = mode;
    } catch {
      this.current = 'off';
    }
  }

  stop() {
    if (this.gain && sharedCtx) {
      try {
        const now = sharedCtx.currentTime;
        this.gain.gain.cancelScheduledValues(now);
        this.gain.gain.setValueAtTime(this.gain.gain.value, now);
        this.gain.gain.linearRampToValueAtTime(0.0001, now + 0.22);
      } catch {
        // ignore
      }
    }
    const oldSource = this.source;
    const oldFilter = this.filter;
    const oldGain = this.gain;
    this.source = null;
    this.filter = null;
    this.gain = null;
    this.current = 'off';
    if (oldSource) {
      window.setTimeout(() => {
        try {
          oldSource.stop();
          oldSource.disconnect();
          oldFilter?.disconnect();
          oldGain?.disconnect();
        } catch {
          // ignore
        }
      }, 260);
    }
  }
}

export const focusAmbience = new FocusAmbienceController();
