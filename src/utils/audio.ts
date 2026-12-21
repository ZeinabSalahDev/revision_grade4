// Gentle synthesized Web Audio API sound effects (no external audio assets needed)

class SoundFX {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, startOffset: number, duration: number, type: OscillatorType = 'sine', gainPeak = 0.09) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(520, 0, 0.055, 'triangle', 0.05);
  }

  playSelect() {
    this.tone(620, 0, 0.06, 'sine', 0.045);
  }

  playCorrect() {
    this.tone(523.25, 0, 0.14, 'triangle', 0.09); // C5
    this.tone(659.25, 0.08, 0.16, 'triangle', 0.09); // E5
    this.tone(783.99, 0.16, 0.24, 'triangle', 0.1); // G5
  }

  playWrong() {
    this.tone(260, 0, 0.14, 'sawtooth', 0.045);
    this.tone(215, 0.11, 0.22, 'sawtooth', 0.04);
  }

  playLevelComplete(stars: number) {
    this.tone(523.25, 0, 0.16, 'triangle', 0.09);
    this.tone(659.25, 0.1, 0.16, 'triangle', 0.09);
    this.tone(783.99, 0.2, 0.18, 'triangle', 0.09);
    if (stars >= 2) {
      this.tone(1046.5, 0.32, 0.34, 'triangle', 0.1);
    }
    if (stars === 3) {
      this.tone(1318.5, 0.44, 0.38, 'sine', 0.08);
    }
  }

  playChampionshipFanfare() {
    const notes = [523.25, 659.25, 783.99, 659.25, 1046.5, 1318.5];
    const times = [0, 0.11, 0.22, 0.34, 0.46, 0.62];
    const durs = [0.12, 0.12, 0.12, 0.12, 0.2, 0.48];
    notes.forEach((n, idx) => this.tone(n, times[idx], durs[idx], 'triangle', 0.1));
  }
}

export const soundFX = new SoundFX();
