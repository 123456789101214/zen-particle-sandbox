import { SoundConfig } from '../types/particle';

class ZenAudioEngine {
  private ctx: AudioContext | null = null;
  private isInitialized = false;
  private masterGain: GainNode | null = null;
  
  // Drone sound nodes
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;

  // Rain noise node
  private rainNode: AudioNode | null = null;
  private rainGain: GainNode | null = null;

  // Pentatonic scale frequencies for soothing chimes (C Minor Pentatonic / Zen Bowl scale)
  private pentatonicScale = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.00, // G4
    440.00, // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.00  // A5
  ];

  public init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
      this.isInitialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  public resumeContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public updateConfig(config: SoundConfig) {
    if (!this.isInitialized || !this.ctx || !this.masterGain) return;
    
    this.resumeContext();

    // Master volume
    const vol = config.enabled ? config.volume : 0;
    this.masterGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);

    // Drone management
    if (config.enabled && config.droneEnabled) {
      this.startDrone();
    } else {
      this.stopDrone();
    }

    // Rain noise management
    if (config.enabled && config.rainEnabled) {
      this.startRain();
    } else {
      this.stopRain();
    }
  }

  // Play a crystal glass sparkle chime when spawning particles
  public playSpawnSparkle(xNorm: number = 0.5) {
    if (!this.isInitialized || !this.ctx || !this.masterGain) return;
    this.resumeContext();

    const scaleIndex = Math.floor(xNorm * this.pentatonicScale.length);
    const baseFreq = this.pentatonicScale[scaleIndex] || 523.25;
    const freq = baseFreq * 2; // High octave sparkle

    const osc = this.ctx.createOscillator();
    const sparkleGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, this.ctx.currentTime + 0.15); // gentle upward pitch shimmer

    sparkleGain.gain.setValueAtTime(0, this.ctx.currentTime);
    sparkleGain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 0.02);
    sparkleGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);

    osc.connect(sparkleGain);
    sparkleGain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.36);
  }

  // Play a water drop / crystal bowl note mapped to mouse click position
  public playWaterDrop(xNorm: number = 0.5, yNorm: number = 0.5) {
    if (!this.isInitialized || !this.ctx || !this.masterGain) return;
    this.resumeContext();

    const scaleIndex = Math.floor(xNorm * this.pentatonicScale.length);
    const freq = this.pentatonicScale[scaleIndex] || 440;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const dropGain = this.ctx.createGain();

    osc.type = 'sine';
    // Water droplet pitch bend
    osc.frequency.setValueAtTime(freq * 0.8, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, this.ctx.currentTime + 0.08);
    osc.frequency.exponentialRampToValueAtTime(freq, this.ctx.currentTime + 0.3);

    // Filter frequency based on Y (higher on screen = brighter timbre)
    const cutoff = 400 + (1 - yNorm) * 2000;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, this.ctx.currentTime);

    dropGain.gain.setValueAtTime(0, this.ctx.currentTime);
    dropGain.gain.linearRampToValueAtTime(0.35, this.ctx.currentTime + 0.02);
    dropGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.2);

    osc.connect(filter);
    filter.connect(dropGain);
    dropGain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 1.25);
  }

  // Play a soft singing bowl chime sound on mouse interaction / particle pulse
  public playChime(intensity: number = 0.5) {
    if (!this.isInitialized || !this.ctx || !this.masterGain) return;
    this.resumeContext();

    const randomIndex = Math.floor(Math.random() * this.pentatonicScale.length);
    const freq = this.pentatonicScale[randomIndex];

    const osc = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();

    // Warm sine wave with subtle frequency shimmer
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    const gainVal = Math.min(Math.max(intensity, 0.1), 0.4);
    chimeGain.gain.setValueAtTime(0, this.ctx.currentTime);
    chimeGain.gain.linearRampToValueAtTime(gainVal, this.ctx.currentTime + 0.08); // soft attack
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 2.5); // long zen ring decay

    osc.connect(chimeGain);
    chimeGain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 2.6);
  }

  // Play a low resonant ocean wave / ripple chime when clicking/bursting
  public playBurstSound() {
    if (!this.isInitialized || !this.ctx || !this.masterGain) return;
    this.resumeContext();

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const burstGain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(130.81, this.ctx.currentTime); // Low C3
    osc.frequency.exponentialRampToValueAtTime(65.41, this.ctx.currentTime + 1.2);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 1.2);

    burstGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    burstGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2);

    osc.connect(filter);
    filter.connect(burstGain);
    burstGain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 1.3);
  }

  private startDrone() {
    if (!this.ctx || !this.masterGain) return;
    if (this.droneOsc1) return; // already running

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.droneGain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 2.0);

    // 432 Hz Solfeggio / Zen tuning
    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sine';
    this.droneOsc1.frequency.setValueAtTime(108, this.ctx.currentTime); // Low pitch

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'sine';
    this.droneOsc2.frequency.setValueAtTime(108.5, this.ctx.currentTime); // Slight beat frequency for soothing warm swell

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, this.ctx.currentTime);

    this.droneOsc1.connect(filter);
    this.droneOsc2.connect(filter);
    filter.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);

    this.droneOsc1.start();
    this.droneOsc2.start();
  }

  private stopDrone() {
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);
      setTimeout(() => {
        try {
          this.droneOsc1?.stop();
          this.droneOsc2?.stop();
        } catch {
          // ignore
        }
        this.droneOsc1 = null;
        this.droneOsc2 = null;
        this.droneGain = null;
      }, 900);
    }
  }

  private startRain() {
    if (!this.ctx || !this.masterGain) return;
    if (this.rainNode) return;

    // Generate 2 seconds of pink noise buffer
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, this.ctx.currentTime);

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.rainGain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 1.5);

    noise.connect(filter);
    filter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);

    noise.start();
    this.rainNode = noise;
  }

  private stopRain() {
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);
      setTimeout(() => {
        try {
          (this.rainNode as AudioBufferSourceNode)?.stop();
        } catch {
          // ignore
        }
        this.rainNode = null;
        this.rainGain = null;
      }, 900);
    }
  }
}

export const zenAudio = new ZenAudioEngine();
