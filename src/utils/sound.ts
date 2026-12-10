// Minimal 8-bit Web Audio synthesizer for Krillion-inspired quiz feedback

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => { });
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  click() {
    this.playTone(520, 0.05, 'square', 0.04);
  }

  tick(urgent = false) {
    this.playTone(urgent ? 880 : 440, 0.04, 'triangle', urgent ? 0.05 : 0.025);
  }

  correct(streak = 1) {
    const base = 440 + Math.min(streak, 6) * 35;
    this.playTone(base, 0.09, 'square', 0.05, 0);
    this.playTone(base * 1.25, 0.09, 'square', 0.05, 0.07);
    this.playTone(base * 1.5, 0.16, 'square', 0.06, 0.14);
  }

  wrong() {
    this.playTone(220, 0.14, 'sawtooth', 0.05, 0);
    this.playTone(165, 0.22, 'sawtooth', 0.05, 0.12);
  }

  diveStart() {
    this.playTone(330, 0.08, 'square', 0.045, 0);
    this.playTone(440, 0.08, 'square', 0.045, 0.07);
    this.playTone(660, 0.14, 'square', 0.05, 0.14);
  }

  complete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.14, 'square', 0.05, idx * 0.09);
    });
  }
}

export const sound = new SoundEngine();
