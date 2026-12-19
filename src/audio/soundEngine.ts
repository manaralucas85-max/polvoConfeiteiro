import type { SomEvento } from '../types/studio';

/**
 * Motor de áudio procedural 100% em Web Audio API (sem arquivos externos).
 * Inclui trava global de concorrência para nunca empilhar sons,
 * trilha musical infantil com ducking para a voz da Aria e saída mixada
 * para gravação de vídeo 1920x1080.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private recordDest: MediaStreamAudioDestinationNode | null = null;

  private enabled = false;
  private ducking = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private lastEventTime = new Map<SomEvento, number>();
  private activeSfxCount = 0;
  private readonly MAX_SFX_VOICES = 4;

  private ariaBuffer: AudioBuffer | null = null;
  private ariaSource: AudioBufferSourceNode | null = null;
  private ariaFileName: string | null = null;

  private readonly melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    523.25, 659.25, 783.99, 1046.5,
    880.0, 783.99, 659.25, 587.33,
  ];

  public ensureContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    }
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;

    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.7;
    this.masterGain.connect(this.ctx.destination);

    this.recordDest = this.ctx.createMediaStreamDestination();
    this.masterGain.connect(this.recordDest);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.14;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.55;
    this.sfxGain.connect(this.masterGain);

    this.voiceGain = this.ctx.createGain();
    this.voiceGain.gain.value = 0.95;
    this.voiceGain.connect(this.masterGain);

    return this.ctx;
  }

  public getRecordAudioStream(): MediaStream | null {
    this.ensureContext();
    return this.recordDest ? this.recordDest.stream : null;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) {
      const ctx = this.ensureContext();
      if (ctx) {
        if (this.masterGain) {
          this.masterGain.gain.setTargetAtTime(0.7, ctx.currentTime, 0.08);
        }
        this.startMusicLoop();
      }
    } else {
      this.stopMusicLoop();
      this.stopAriaTrack();
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setDucking(duck: boolean): void {
    this.ducking = duck;
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(duck ? 0.045 : 0.14, this.ctx.currentTime, 0.18);
    }
  }

  public isDucking(): boolean {
    return this.ducking;
  }

  public getAriaFileName(): string | null {
    return this.ariaFileName;
  }

  public async loadAriaAudio(file: File): Promise<string> {
    const ctx = this.ensureContext();
    if (!ctx) throw new Error('Áudio indisponível neste navegador.');
    const buffer = await file.arrayBuffer();
    this.ariaBuffer = await ctx.decodeAudioData(buffer);
    this.ariaFileName = file.name;
    return file.name;
  }

  public clearAriaAudio(): void {
    this.stopAriaTrack();
    this.ariaBuffer = null;
    this.ariaFileName = null;
  }

  public playAriaTrack(offsetSeconds = 0): void {
    if (!this.ariaBuffer || !this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.voiceGain) return;
    this.stopAriaTrack();
    const src = ctx.createBufferSource();
    src.buffer = this.ariaBuffer;
    src.connect(this.voiceGain);
    src.start(0, Math.min(offsetSeconds, Math.max(0, this.ariaBuffer.duration - 0.1)));
    this.ariaSource = src;
    this.setDucking(true);
    src.onended = () => {
      if (this.ariaSource === src) {
        this.ariaSource = null;
        this.setDucking(false);
      }
    };
  }

  public stopAriaTrack(): void {
    if (this.ariaSource) {
      try {
        this.ariaSource.stop();
      } catch {
        // já finalizado
      }
      this.ariaSource.disconnect();
      this.ariaSource = null;
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.enabled || !this.ctx || !this.musicGain) return;
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = this.melody[this.musicStep % this.melody.length];
      this.musicStep += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.45);
    }, 460);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private canPlay(evento: SomEvento, minCooldownMs: number): boolean {
    if (!this.enabled || evento === 'nenhum') return false;
    if (this.activeSfxCount >= this.MAX_SFX_VOICES) return false;
    const now = performance.now();
    const last = this.lastEventTime.get(evento) ?? 0;
    if (now - last < minCooldownMs) return false;
    this.lastEventTime.set(evento, now);
    return true;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.25,
    delay = 0,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);

    this.activeSfxCount += 1;
    osc.onended = () => {
      this.activeSfxCount = Math.max(0, this.activeSfxCount - 1);
    };
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  private noiseBurst(duration: number, filterFreq: number, volume = 0.16, delay = 0): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;
    const len = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    this.activeSfxCount += 1;
    src.onended = () => {
      this.activeSfxCount = Math.max(0, this.activeSfxCount - 1);
    };
    src.start(start);
    src.stop(start + duration + 0.02);
  }

  public play(evento: SomEvento): void {
    if (!this.canPlay(evento, 220)) return;
    this.ensureContext();

    switch (evento) {
      case 'acordar':
        this.tone(440, 554.37, 0.16, 'triangle', 0.22, 0);
        this.tone(554.37, 659.25, 0.18, 'triangle', 0.22, 0.12);
        this.tone(659.25, 880, 0.28, 'triangle', 0.24, 0.24);
        break;
      case 'livro':
        this.noiseBurst(0.18, 1800, 0.16);
        this.tone(520, 640, 0.12, 'sine', 0.15, 0.1);
        break;
      case 'pegar':
        this.tone(360, 560, 0.12, 'sine', 0.2);
        break;
      case 'despejar':
        this.noiseBurst(0.35, 2600, 0.12);
        break;
      case 'ovo':
        this.noiseBurst(0.08, 3200, 0.24);
        this.tone(520, 220, 0.12, 'triangle', 0.2, 0.05);
        break;
      case 'mexer':
        this.noiseBurst(0.22, 950, 0.12);
        this.tone(240, 310, 0.15, 'sine', 0.12);
        break;
      case 'bater':
        this.noiseBurst(0.14, 1500, 0.14);
        this.tone(290, 420, 0.1, 'triangle', 0.12);
        break;
      case 'provar-delicia':
        this.tone(523.25, 659.25, 0.16, 'sine', 0.22, 0);
        this.tone(659.25, 783.99, 0.2, 'sine', 0.22, 0.11);
        this.tone(783.99, 1046.5, 0.3, 'triangle', 0.2, 0.22);
        break;
      case 'provar-oops':
        this.tone(420, 190, 0.26, 'sawtooth', 0.12);
        break;
      case 'forno-porta':
        this.tone(180, 110, 0.18, 'square', 0.09);
        this.noiseBurst(0.12, 600, 0.16, 0.04);
        break;
      case 'timer':
        this.tone(1320, 1320, 0.48, 'sine', 0.26);
        this.tone(1760, 1760, 0.42, 'sine', 0.18, 0.12);
        break;
      case 'apito':
        this.tone(1180, 1620, 0.42, 'sine', 0.16);
        this.noiseBurst(0.45, 3600, 0.1);
        break;
      case 'borbulha':
        this.tone(260, 520, 0.09, 'sine', 0.16);
        this.tone(320, 620, 0.08, 'sine', 0.12, 0.09);
        break;
      case 'frigideira':
        this.noiseBurst(0.32, 4200, 0.1);
        break;
      case 'confeitar':
        this.tone(480, 660, 0.11, 'sine', 0.14);
        break;
      case 'pop':
        this.tone(440, 880, 0.09, 'sine', 0.22);
        break;
      case 'apresentar':
        this.tone(523.25, 523.25, 0.15, 'triangle', 0.2, 0);
        this.tone(659.25, 659.25, 0.15, 'triangle', 0.2, 0.1);
        this.tone(783.99, 783.99, 0.15, 'triangle', 0.2, 0.2);
        this.tone(1046.5, 1046.5, 0.45, 'triangle', 0.25, 0.3);
        break;
      case 'aplauso':
        for (let i = 0; i < 4; i += 1) {
          this.noiseBurst(0.08, 1700 + i * 250, 0.12, i * 0.11);
        }
        break;
      case 'bagunca':
        this.tone(620, 210, 0.24, 'triangle', 0.22);
        this.noiseBurst(0.25, 1200, 0.15, 0.06);
        break;
      case 'limpar':
        this.noiseBurst(0.24, 2200, 0.1);
        this.tone(660, 880, 0.15, 'sine', 0.12, 0.12);
        break;
      case 'boa-noite':
        this.tone(523.25, 523.25, 0.4, 'sine', 0.15, 0);
        this.tone(440, 440, 0.45, 'sine', 0.14, 0.35);
        this.tone(392, 392, 0.6, 'sine', 0.12, 0.72);
        break;
      case 'furtivo':
        this.tone(330, 311, 0.1, 'triangle', 0.15, 0);
        this.tone(392, 370, 0.1, 'triangle', 0.15, 0.14);
        break;
      default:
        break;
    }
  }

  public dispose(): void {
    this.stopMusicLoop();
    this.stopAriaTrack();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
