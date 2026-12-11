/**
 * Procedural Web Audio API sound engine (off by default, unlocked only on toggle click).
 */
class NorthPoleAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientGain = null;
    this.ambientOscA = null;
    this.ambientOscB = null;
    this.noiseBuffer = null;
    this.enabled = false;
    this.visibilityBound = false;
  }

  /**
   * @param {AudioContext} ctx
   * @returns {AudioBuffer}
   */
  ensureNoiseBuffer(ctx) {
    if (this.noiseBuffer) return this.noiseBuffer;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /** @returns {void} */
  bindVisibility() {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        void this.ctx.suspend();
      } else if (this.enabled) {
        void this.ctx.resume();
      }
    });
  }

  /** @returns {void} */
  startAmbient() {
    if (!this.ctx || !this.master || this.ambientOscA) return;
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 1.5);

    const oscA = ctx.createOscillator();
    oscA.type = 'triangle';
    oscA.frequency.value = 110;

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = 164.81;
    oscB.detune.value = 6;

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    oscA.start();
    oscB.start();

    this.ambientGain = gain;
    this.ambientOscA = oscA;
    this.ambientOscB = oscB;
  }

  /** @returns {void} */
  stopAmbient() {
    if (!this.ctx || !this.ambientOscA || !this.ambientOscB || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    try {
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setValueAtTime(Math.max(0.0001, this.ambientGain.gain.value), now);
      this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      this.ambientOscA.stop(now + 0.3);
      this.ambientOscB.stop(now + 0.3);
    } catch {
      // Ignore already stopped oscillators
    }
    this.ambientOscA = null;
    this.ambientOscB = null;
    this.ambientGain = null;
  }

  /**
   * Creates or resumes AudioContext inside user click handler.
   * @param {boolean} nextEnabled
   * @returns {Promise<boolean>}
   */
  async toggle(nextEnabled) {
    this.enabled = nextEnabled;
    if (typeof window === 'undefined') return false;

    if (nextEnabled) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        this.enabled = false;
        return false;
      }

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.4;
        this.master.connect(this.ctx.destination);
        this.bindVisibility();
      }

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.startAmbient();
      this.playGlassChime(784, 0.16);
      return true;
    }

    this.stopAmbient();
    if (this.ctx && this.ctx.state === 'running') {
      await this.ctx.suspend();
    }
    return false;
  }

  /**
   * @returns {boolean}
   */
  isEnabled() {
    return this.enabled;
  }

  /**
   * Plays an inharmonic glass chime / bell resonance.
   * @param {number} [baseFreq=880]
   * @param {number} [level=0.22]
   * @returns {void}
   */
  playGlassChime(baseFreq = 880, level = 0.22) {
    if (!this.enabled || !this.ctx || !this.master || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const ratios = [1, 2.76, 5.4, 8.9];

    ratios.forEach((ratio, idx) => {
      if (!this.master) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, now);

      const amp = level / (idx + 1) ** 1.35;
      const decay = 1.6 / (idx + 1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  }

  /**
   * Plays jittered metallic sleigh bell bursts.
   * @returns {void}
   */
  playSleighBells() {
    if (!this.enabled || !this.ctx || !this.master || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const buffer = this.ensureNoiseBuffer(ctx);

    for (let burst = 0; burst < 5; burst++) {
      const start = now + burst * 0.085 + (Math.random() * 0.025 - 0.01);

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3400 + Math.random() * 1200;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, start);
      noiseGain.gain.linearRampToValueAtTime(0.14, start + 0.006);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);

      noise.connect(hp);
      hp.connect(noiseGain);
      noiseGain.connect(this.master);
      noise.start(start);
      noise.stop(start + 0.14);

      const partials = [2450, 3180, 4420, 5620];
      partials.forEach((freq) => {
        if (!this.master) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + (Math.random() * 140 - 70), start);

        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.045, start + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);

        osc.connect(g);
        g.connect(this.master);
        osc.start(start);
        osc.stop(start + 0.18);
      });
    }
  }

  /**
   * Plays a low wax-seal stamp thud with a crisp paper click.
   * @returns {void}
   */
  playWaxSealThud() {
    if (!this.enabled || !this.ctx || !this.master || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.24);

    const click = ctx.createBufferSource();
    click.buffer = this.ensureNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.14, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    click.connect(bp);
    bp.connect(clickGain);
    clickGain.connect(this.master);
    click.start(now);
    click.stop(now + 0.04);
  }

  /**
   * Plays an ascending chime arpeggio when lighting the tree.
   * @returns {void}
   */
  playTreeArpeggio() {
    if (!this.enabled || !this.ctx || !this.master || this.ctx.state !== 'running') return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playGlassChime(freq, 0.16);
      }, idx * 110);
    });
  }
}

export const audioEngine = new NorthPoleAudioEngine();
