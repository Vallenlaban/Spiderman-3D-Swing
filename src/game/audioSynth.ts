
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;

  private bgmInterval: number | null = null;
  private isMusicPlaying: boolean = false;
  private soundEnabled: boolean = true;
  private musicEnabled: boolean = false; // off by default until user toggles or interacts

  constructor() {
  }

  private init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.initWindGenerator();
    } catch {
    }
  }

  private initWindGenerator() {
    if (!this.ctx || !this.sfxGain) return;

    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    this.windSource = this.ctx.createBufferSource();
    this.windSource.buffer = noiseBuffer;
    this.windSource.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'lowpass';
    this.windFilter.frequency.setValueAtTime(120, this.ctx.currentTime);
    this.windFilter.Q.setValueAtTime(2.0, this.ctx.currentTime);

    this.windGain = this.ctx.createGain();
    this.windGain.gain.setValueAtTime(0, this.ctx.currentTime);

    this.windSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.sfxGain);

    try {
      this.windSource.start(0);
    } catch {
    }
  }

  public ensureContext() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playThwip() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1800, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.08);

    oscGain.gain.setValueAtTime(0.6, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.09);

    const bufferSize = this.ctx.sampleRate * 0.15;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3500, t);
    filter.frequency.exponentialRampToValueAtTime(800, t + 0.15);
    filter.Q.setValueAtTime(4.0, t);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.8, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    noise.start(t);
  }

  public playRelease() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.18);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  public playWebZip() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.linearRampToValueAtTime(1100, t + 0.25);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  public playTrick() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.50]; // C-E-G-C arpeggio

    freqs.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.05);

      gain.gain.setValueAtTime(0.2, t + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.25);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + idx * 0.05);
      osc.stop(t + idx * 0.05 + 0.25);
    });
  }

  public playWebShot() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2400, t);
    osc.frequency.exponentialRampToValueAtTime(450, t + 0.06);

    oscGain.gain.setValueAtTime(0.7, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.07);

    const bufferSize = this.ctx.sampleRate * 0.1;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4200, t);
    filter.frequency.exponentialRampToValueAtTime(900, t + 0.1);
    filter.Q.setValueAtTime(5.0, t);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.85, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    noise.start(t);
  }

  public playSlingshotCharge() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;

    [0.0, 0.04, 0.08, 0.12].forEach((offset, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const startFreq = 2200 + idx * 250;
      osc.frequency.setValueAtTime(startFreq, t + offset);
      osc.frequency.exponentialRampToValueAtTime(400, t + offset + 0.07);

      oscGain.gain.setValueAtTime(0.45, t + offset);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.08);

      osc.connect(oscGain);
      oscGain.connect(this.sfxGain);
      osc.start(t + offset);
      osc.stop(t + offset + 0.08);
    });

    const tensionOsc = this.ctx.createOscillator();
    const tensionFilter = this.ctx.createBiquadFilter();
    const tensionGain = this.ctx.createGain();

    tensionOsc.type = 'triangle';
    tensionOsc.frequency.setValueAtTime(160, t + 0.1);
    tensionOsc.frequency.exponentialRampToValueAtTime(880, t + 1.1);

    tensionFilter.type = 'bandpass';
    tensionFilter.frequency.setValueAtTime(280, t + 0.1);
    tensionFilter.frequency.exponentialRampToValueAtTime(1400, t + 1.1);
    tensionFilter.Q.setValueAtTime(4.5, t);

    tensionGain.gain.setValueAtTime(0.01, t);
    tensionGain.gain.linearRampToValueAtTime(0.45, t + 0.9);
    tensionGain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);

    tensionOsc.connect(tensionFilter);
    tensionFilter.connect(tensionGain);
    tensionGain.connect(this.sfxGain);

    tensionOsc.start(t + 0.1);
    tensionOsc.stop(t + 1.2);

    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(55, t + 0.1);
    subOsc.frequency.exponentialRampToValueAtTime(110, t + 1.05);

    subGain.gain.setValueAtTime(0.05, t + 0.1);
    subGain.gain.linearRampToValueAtTime(0.5, t + 0.95);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 1.15);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(t + 0.1);
    subOsc.stop(t + 1.15);
  }

  public playSlingshotRelease() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;

    const boomOsc = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(160, t);
    boomOsc.frequency.exponentialRampToValueAtTime(32, t + 0.45);

    boomGain.gain.setValueAtTime(0.9, t);
    boomGain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

    boomOsc.connect(boomGain);
    boomGain.connect(this.sfxGain);
    boomOsc.start(t);
    boomOsc.stop(t + 0.55);

    const crackOsc = this.ctx.createOscillator();
    const crackGain = this.ctx.createGain();
    crackOsc.type = 'sawtooth';
    crackOsc.frequency.setValueAtTime(3200, t);
    crackOsc.frequency.exponentialRampToValueAtTime(200, t + 0.12);

    crackGain.gain.setValueAtTime(0.85, t);
    crackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    crackOsc.connect(crackGain);
    crackGain.connect(this.sfxGain);
    crackOsc.start(t);
    crackOsc.stop(t + 0.14);

    const bufferSize = this.ctx.sampleRate * 0.8;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4500, t);
    filter.frequency.exponentialRampToValueAtTime(600, t + 0.7);
    filter.Q.setValueAtTime(1.8, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.8, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
    noise.stop(t + 0.8);

    const heroFreqs = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    heroFreqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const hGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + 0.04 + idx * 0.03);

      hGain.gain.setValueAtTime(0.18, t + 0.04 + idx * 0.03);
      hGain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

      osc.connect(hGain);
      hGain.connect(this.sfxGain);
      osc.start(t + 0.04 + idx * 0.03);
      osc.stop(t + 0.55);
    });
  }

  public playWebImpact() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.08);

    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.09);

    const sOsc = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sOsc.type = 'sine';
    sOsc.frequency.setValueAtTime(950, t);
    sOsc.frequency.linearRampToValueAtTime(1400, t + 0.12);

    sGain.gain.setValueAtTime(0.25, t);
    sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    sOsc.connect(sGain);
    sGain.connect(this.sfxGain);
    sOsc.start(t);
    sOsc.stop(t + 0.14);
  }

  public playHeroLanding(impactSpeedKmh: number = 50) {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const intensity = Math.min(1.2, Math.max(0.4, impactSpeedKmh / 60));

    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(110, t);
    subOsc.frequency.exponentialRampToValueAtTime(32, t + 0.28);

    subGain.gain.setValueAtTime(0.7 * intensity, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(t);
    subOsc.stop(t + 0.32);

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.12);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, t);
    filter.frequency.exponentialRampToValueAtTime(120, t + 0.15);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.6 * intensity, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    noise.start(t);
  }

  public playPointLaunch() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.18);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, t);
    filter.frequency.exponentialRampToValueAtTime(3500, t + 0.18);

    gain.gain.setValueAtTime(0.55, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  public playLand(impactSpeedKmh: number = 20) {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const intensity = Math.min(1.0, Math.max(0.2, impactSpeedKmh / 80));
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);

    gain.gain.setValueAtTime(0.4 * intensity, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  public playJump() {
    if (!this.soundEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(380, t + 0.12);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  public updateWindSpeed(speedKmh: number) {
    if (!this.ctx || !this.windGain || !this.windFilter || !this.soundEnabled) return;

    const t = this.ctx.currentTime;
    const normalized = Math.min(1.0, Math.max(0, (speedKmh - 20) / 100));
    
    const targetGain = normalized > 0.05 ? normalized * 0.45 : 0;
    const targetFreq = 150 + normalized * 2400;

    this.windGain.gain.setTargetAtTime(targetGain, t, 0.08);
    this.windFilter.frequency.setTargetAtTime(targetFreq, t, 0.08);
  }

  public startMusic() {
    this.ensureContext();
    if (!this.ctx || !this.musicGain || this.isMusicPlaying) return;
    this.isMusicPlaying = true;

    const bassNotes = [110, 87.31, 130.81, 98.0]; // A2, F2, C3, G2
    const arpNotes = [
      [220, 261.63, 329.63, 440], // Am
      [174.61, 220, 261.63, 349.23], // F
      [261.63, 329.63, 392, 523.25], // C
      [196, 246.94, 293.66, 392], // G
    ];

    let step = 0;
    const tempoMs = 125; // 120 BPM 16th notes

    this.bgmInterval = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || !this.isMusicPlaying || !this.musicEnabled) return;
      const t = this.ctx.currentTime;
      const chordIdx = Math.floor((step / 16) % 4);
      const noteIdx = step % 4;

      if (step % 4 === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'sawtooth';
        bassOsc.frequency.setValueAtTime(bassNotes[chordIdx], t);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, t);

        bassGain.gain.setValueAtTime(0.18, t);
        bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

        bassOsc.connect(filter);
        filter.connect(bassGain);
        bassGain.connect(this.musicGain);
        bassOsc.start(t);
        bassOsc.stop(t + 0.3);
      }

      const arpFreq = arpNotes[chordIdx][noteIdx];
      const arpOsc = this.ctx.createOscillator();
      const arpGain = this.ctx.createGain();
      arpOsc.type = 'sine';
      arpOsc.frequency.setValueAtTime(arpFreq, t);

      arpGain.gain.setValueAtTime(0.08, t);
      arpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      arpOsc.connect(arpGain);
      arpGain.connect(this.musicGain);
      arpOsc.start(t);
      arpOsc.stop(t + 0.12);

      step = (step + 1) % 64;
    }, tempoMs);
  }

  private cutsceneThemeInterval: number | null = null;
  private isCutsceneThemePlaying: boolean = false;

  public playCutsceneOrchestralTheme() {
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    this.stopCutsceneOrchestralTheme();
    this.stopMusic();

    this.isCutsceneThemePlaying = true;

    const chords = [
      [146.83, 174.61, 220.00, 293.66, 349.23],
      [116.54, 146.83, 174.61, 233.08, 293.66],
      [98.00, 146.83, 196.00, 233.08, 293.66],
      [130.81, 164.81, 196.00, 261.63, 329.63],
      [87.31, 130.81, 174.61, 220.00, 261.63],
      [155.56, 196.00, 233.08, 311.13, 392.00],
      [110.00, 164.81, 220.00, 277.18, 392.00],
      [146.83, 185.00, 220.00, 293.66, 369.99],
    ];

    const leadMelody = [
      293.66, 349.23, 440.00, 587.33,  523.25, 440.00, 466.16, 440.00,
      392.00, 440.00, 523.25, 587.33,  698.46, 587.33, 523.25, 440.00,
      293.66, 349.23, 440.00, 587.33,  659.25, 698.46, 880.00, 783.99,
      587.33, 698.46, 880.00, 1046.50, 880.00, 739.99, 880.00, 1174.66,
      587.33, 698.46, 880.00, 1174.66, 1046.50, 880.00, 932.33, 880.00,
      783.99, 880.00, 1046.50, 1174.66, 1396.91, 1174.66, 1046.50, 1174.66
    ];

    let beat = 0;
    const tempoMs = 260; // Energetic cinematic ~115 BPM march

    this.playTimpaniBoom();
    this.playOrchestralCymbal();

    this.cutsceneThemeInterval = window.setInterval(() => {
      if (!this.ctx || !this.isCutsceneThemePlaying) return;
      const t = this.ctx.currentTime;
      const chordIdx = Math.floor((beat / 4) % chords.length);
      const chord = chords[chordIdx];
      const intensity = Math.min(1.0, 0.4 + (beat / 48) * 0.6); // Crescendo as cutscene advances

      if (beat % 4 === 0) {
        this.playTimpaniBoom();
      } else if (beat % 4 === 3 && beat > 16) {
        this.playOrchestralSnare();
      }

      if (beat % 4 === 0) {
        chord.forEach((freq, i) => {
          if (!this.ctx || !this.masterGain) return;
          const strOsc = this.ctx.createOscillator();
          const strGain = this.ctx.createGain();
          const filter = this.ctx.createBiquadFilter();

          strOsc.type = i === 0 ? 'sawtooth' : (i % 2 === 0 ? 'triangle' : 'sawtooth');
          strOsc.frequency.setValueAtTime(freq, t);
          strOsc.detune.setValueAtTime((i % 2 === 0 ? 8 : -8), t);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(550 + intensity * 600 + (beat % 8) * 30, t);
          filter.Q.setValueAtTime(1.8, t);

          const dur = 1.05;
          const vol = 0.04 + intensity * 0.04;
          strGain.gain.setValueAtTime(0.001, t);
          strGain.gain.linearRampToValueAtTime(vol, t + 0.12);
          strGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

          strOsc.connect(filter);
          filter.connect(strGain);
          strGain.connect(this.masterGain);

          strOsc.start(t);
          strOsc.stop(t + dur);
        });
      }

      if (beat % 8 === 0) {
        const choirOsc = this.ctx.createOscillator();
        const choirGain = this.ctx.createGain();
        const choirFilter = this.ctx.createBiquadFilter();

        choirOsc.type = 'sine';
        choirOsc.frequency.setValueAtTime(chord[2] * 2, t); // High harmonic
        choirFilter.type = 'bandpass';
        choirFilter.frequency.setValueAtTime(1600, t);
        choirFilter.Q.setValueAtTime(4.0, t);

        choirGain.gain.setValueAtTime(0.001, t);
        choirGain.gain.linearRampToValueAtTime(0.035 * intensity, t + 0.4);
        choirGain.gain.exponentialRampToValueAtTime(0.001, t + 2.0);

        choirOsc.connect(choirFilter);
        choirFilter.connect(choirGain);
        choirGain.connect(this.masterGain);

        choirOsc.start(t);
        choirOsc.stop(t + 2.0);
      }

      const melNote = leadMelody[beat % leadMelody.length];
      const brassOsc1 = this.ctx.createOscillator();
      const brassOsc2 = this.ctx.createOscillator();
      const brassGain = this.ctx.createGain();
      const brassFilter = this.ctx.createBiquadFilter();

      brassOsc1.type = 'sawtooth';
      brassOsc1.frequency.setValueAtTime(melNote, t);
      brassOsc1.detune.setValueAtTime(5, t);

      brassOsc2.type = 'sawtooth';
      brassOsc2.frequency.setValueAtTime(melNote * 0.5, t); // Octave lower for beefy bottom horn
      brassOsc2.detune.setValueAtTime(-5, t);

      brassFilter.type = 'lowpass';
      brassFilter.frequency.setValueAtTime(1100 + intensity * 800, t);
      brassFilter.frequency.exponentialRampToValueAtTime(650, t + 0.28);
      brassFilter.Q.setValueAtTime(2.8, t);

      const brassVol = (0.09 + intensity * 0.08);
      brassGain.gain.setValueAtTime(0.001, t);
      brassGain.gain.linearRampToValueAtTime(brassVol, t + 0.035);
      brassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);

      brassOsc1.connect(brassFilter);
      brassOsc2.connect(brassFilter);
      brassFilter.connect(brassGain);
      brassGain.connect(this.masterGain);

      brassOsc1.start(t);
      brassOsc2.start(t);
      brassOsc1.stop(t + 0.33);
      brassOsc2.stop(t + 0.33);

      beat++;
    }, tempoMs);
  }

  public playTimpaniBoom() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, t);
    osc.frequency.exponentialRampToValueAtTime(32, t + 0.55);

    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(60, t);
    subOsc.frequency.exponentialRampToValueAtTime(24, t + 0.55);

    gain.gain.setValueAtTime(0.38, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

    osc.connect(gain);
    subOsc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    subOsc.start(t);
    osc.stop(t + 0.65);
    subOsc.stop(t + 0.65);
  }

  public playOrchestralSnare() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, t);
    filter.Q.setValueAtTime(1.5, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(t);
    noise.stop(t + 0.15);
  }

  public playOrchestralCymbal() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.18));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5500, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(t);
    noise.stop(t + 0.6);
  }

  public stopCutsceneOrchestralTheme() {
    if (this.cutsceneThemeInterval) {
      clearInterval(this.cutsceneThemeInterval);
      this.cutsceneThemeInterval = null;
    }
    this.isCutsceneThemePlaying = false;
  }

  public stopMusic() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
    this.isMusicPlaying = false;
  }

  public toggleMusic(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (!enabled && this.windGain && this.ctx) {
      this.windGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
  }

  public setMasterVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime);
    }
  }
}

export const sound = new SoundEngine();

