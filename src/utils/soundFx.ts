// Pure Web Audio API subtle sound effects — strictly OFF by default.
// Zero external audio assets required.

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.05,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick(enabled: boolean): void {
  if (!enabled) return;
  playTone(540, 0.06, 'triangle', 0.035);
}

export function playSuccess(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 'sine', 0.045, 0);
  playTone(659.25, 0.16, 'sine', 0.045, 0.09);
  playTone(783.99, 0.24, 'sine', 0.05, 0.18);
}

export function playAlert(enabled: boolean): void {
  if (!enabled) return;
  playTone(280, 0.14, 'sawtooth', 0.03, 0);
  playTone(220, 0.2, 'sawtooth', 0.03, 0.12);
}

export function playVaultUnlock(enabled: boolean): void {
  if (!enabled) return;
  playTone(392.0, 0.18, 'triangle', 0.04, 0);
  playTone(493.88, 0.18, 'triangle', 0.04, 0.1);
  playTone(587.33, 0.2, 'triangle', 0.045, 0.2);
  playTone(783.99, 0.35, 'sine', 0.055, 0.3);
}

export function triggerHaptic(enabled: boolean, pattern: number | number[] = 18): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore unsupported devices
    }
  }
}
