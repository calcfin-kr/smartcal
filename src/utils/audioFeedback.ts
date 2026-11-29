/**
 * Web Audio API based tactile click feedback.
 * Synthesizes a subtle, pleasant mechanical click without external audio files.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private isEnabled: boolean = true;

  constructor() {
    // AudioContext is initialized on first user interaction to comply with browser autoplay policies
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public playClick(type: 'num' | 'op' | 'equals' | 'clear' | 'toggle' = 'num') {
    if (!this.isEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      let freq = 600;
      let duration = 0.035;
      let gainVal = 0.08;

      switch (type) {
        case 'num':
          freq = 520;
          duration = 0.025;
          gainVal = 0.06;
          break;
        case 'op':
          freq = 780;
          duration = 0.035;
          gainVal = 0.08;
          break;
        case 'equals':
          freq = 940;
          duration = 0.06;
          gainVal = 0.12;
          break;
        case 'clear':
          freq = 380;
          duration = 0.04;
          gainVal = 0.09;
          break;
        case 'toggle':
          freq = 640;
          duration = 0.03;
          gainVal = 0.07;
          break;
      }

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + duration);

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Audio might fail silently if disabled or unsupported
    }
  }
}

export const soundEngine = new SoundEngine();
