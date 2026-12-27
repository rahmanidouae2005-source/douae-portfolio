import { Lang } from '../data/types';

class CinematicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private isAmbientRunning = false;
  private enabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  public startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (this.isAmbientRunning) {
      this.masterGain.gain.setTargetAtTime(0.08, ctx.currentTime, 0.35);
      return;
    }

    // Warm rose-gold luxury maj7 ambient chord (F3, A3, C4, E4)
    const freqs = [174.61, 220.0, 261.63, 329.63];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.9;
    filter.connect(this.masterGain);

    this.padOscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      g.gain.value = 0.18 / freqs.length;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    this.isAmbientRunning = true;
    this.masterGain.gain.setTargetAtTime(0.08, ctx.currentTime, 0.5);
  }

  public stopAmbient() {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.25);
  }

  public playChime(kind: 'door' | 'collect' | 'click' | 'elevator' | 'unlock' | 'victory') {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notesMap: Record<typeof kind, number[]> = {
      click: [523.25],
      door: [329.63, 440.0, 587.33],
      elevator: [440.0, 554.37],
      collect: [587.33, 739.99, 880.0],
      unlock: [392.0, 493.88, 587.33, 783.99],
      victory: [523.25, 659.25, 783.99, 1046.5],
    };

    const notes = notesMap[kind];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      g.gain.setValueAtTime(0.0001, now + i * 0.075);
      g.gain.exponentialRampToValueAtTime(0.07, now + i * 0.075 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.075 + 0.42);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.45);
    });
  }

  public dispose() {
    this.stopAmbient();
    this.padOscs.forEach((o) => {
      try {
        o.stop();
      } catch {
        // ignore
      }
    });
    this.padOscs = [];
    this.isAmbientRunning = false;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const cinematicAudio = new CinematicAudioEngine();

export function speakSubtitle(text: string, lang: Lang, enabled: boolean) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    if (!enabled || !text) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
    utter.rate = 1.02;
    utter.pitch = 1.04;
    utter.volume = 0.85;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful no-op when SpeechSynthesis is unavailable
  }
}

export function stopNarration() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
