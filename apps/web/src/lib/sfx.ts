'use client';

/**
 * Lightweight Web Audio API SFX Engine for Lifune 3D Room Diorama.
 * Zero external audio files. Enabled by default on first user gesture, muteable on HUD.
 */
const SFX_STORAGE_KEY = 'lifune.sfx';

let audioCtx: AudioContext | null = null;
let sfxEnabledCache: boolean | null = null;

function readEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  if (sfxEnabledCache !== null) return sfxEnabledCache;
  try {
    const raw = localStorage.getItem(SFX_STORAGE_KEY);
    sfxEnabledCache = raw === null ? true : raw === '1';
  } catch {
    sfxEnabledCache = true;
  }
  return sfxEnabledCache;
}

export function isSfxEnabled(): boolean {
  return readEnabled();
}

export function setSfxEnabled(enabled: boolean): void {
  sfxEnabledCache = enabled;
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SFX_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined' || !readEnabled()) return null;
  try {
    if (!audioCtx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // silently ignore autoplay blocks
  }
}

export const sfx = {
  pop: () => tone(420, 660, 0.09, 'sine', 0.065),
  tick: () => tone(520, 740, 0.075, 'triangle', 0.06),
  place: () => {
    tone(240, 140, 0.09, 'sine', 0.08);
    tone(480, 600, 0.08, 'triangle', 0.05, 0.025);
  },
  pickup: () => tone(340, 560, 0.08, 'sine', 0.055),
  openHud: () => tone(390, 520, 0.1, 'sine', 0.05),
  error: () => {
    tone(210, 165, 0.12, 'sawtooth', 0.045);
    tone(165, 130, 0.14, 'sawtooth', 0.04, 0.09);
  },
  step: () => tone(190, 140, 0.045, 'sine', 0.03),
  coinChime: () => {
    tone(784, 784, 0.1, 'sine', 0.07, 0);
    tone(1046.5, 1046.5, 0.14, 'sine', 0.075, 0.065);
    tone(1318.5, 1318.5, 0.2, 'triangle', 0.06, 0.125);
  },
};
