// Procedural Web Audio API SFX & subtle ambient synth loop for DOUAE QUEST.
// Both SFX and Music are OFF by default until the player enables them in Settings.

let ctx: AudioContext | null = null;
let musicInterval: number | null = null;
let musicStep = 0;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
  delay = 0,
  slideTo?: number
) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playQuestJump(enabled: boolean) {
  if (!enabled) return;
  tone(280, 0.12, 'triangle', 0.055, 0, 560);
}

export function playQuestCoin(enabled: boolean) {
  if (!enabled) return;
  tone(660, 0.08, 'sine', 0.05, 0);
  tone(990, 0.12, 'sine', 0.05, 0.055);
}

export function playQuestCrystal(enabled: boolean) {
  if (!enabled) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    tone(f, 0.22, 'triangle', 0.065, i * 0.07);
  });
}

export function playQuestPower(enabled: boolean) {
  if (!enabled) return;
  tone(360, 0.18, 'sine', 0.06, 0, 720);
  tone(540, 0.22, 'triangle', 0.045, 0.06, 880);
}

export function playQuestSwitch(enabled: boolean) {
  if (!enabled) return;
  tone(440, 0.09, 'square', 0.035, 0);
  tone(660, 0.14, 'triangle', 0.05, 0.07);
}

export function playQuestPortal(enabled: boolean) {
  if (!enabled) return;
  tone(320, 0.24, 'sine', 0.055, 0, 960);
}

export function playQuestHurt(enabled: boolean) {
  if (!enabled) return;
  tone(220, 0.18, 'sawtooth', 0.05, 0, 110);
}

export function playQuestVictory(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((n, i) => tone(n, 0.26, 'triangle', 0.065, i * 0.09));
}

const WORLD_ARPEGGIOS: Record<number, number[]> = {
  1: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63],
  2: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23],
  3: [246.94, 329.63, 392.0, 493.88, 587.33, 493.88],
  4: [220.0, 261.63, 329.63, 440.0, 329.63, 261.63],
  5: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88],
  6: [261.63, 392.0, 493.88, 659.25, 783.99, 659.25],
};

export function startQuestMusic(worldId: number, enabled: boolean) {
  stopQuestMusic();
  if (!enabled || typeof window === 'undefined') return;
  const seq = WORLD_ARPEGGIOS[worldId] || WORLD_ARPEGGIOS[1];
  musicStep = 0;
  musicInterval = window.setInterval(() => {
    const freq = seq[musicStep % seq.length];
    tone(freq, 0.34, 'sine', 0.018, 0);
    musicStep++;
  }, 420);
}

export function stopQuestMusic() {
  if (musicInterval !== null && typeof window !== 'undefined') {
    window.clearInterval(musicInterval);
    musicInterval = null;
  }
}
