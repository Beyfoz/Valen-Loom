// Local WebAudio sound, muted by default. No downloaded samples.
const BEDS = {
  vaelen: { cutoff: 235, wave: .095, depth: .23, notes: [55, 82.4], noise: .82 },
  vespera: { cutoff: 460, wave: .51, depth: .15, notes: [61.7, 92.5], noise: .64 },
  astral: { cutoff: 760, wave: .073, depth: .14, notes: [73.4, 110, 164.8], noise: .32 },
} as const;

type Bed = keyof typeof BEDS;
interface PlayingBed {
  world: Bed;
  master: GainNode;
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
}

class SoundManagerClass {
  private isMuted: boolean = true;
  private volume: number = 0.5;
  private audioCtx: AudioContext | null = null;
  private ambientVolume = .34;
  private bed: PlayingBed | null = null;
  private world: Bed | null = null;
  private noise: AudioBuffer | null = null;

  constructor() {
    try {
      if (typeof localStorage !== 'undefined') {
        const ambient = Number.parseFloat(localStorage.getItem('vaelen_ambient_volume') || '');
        if (Number.isFinite(ambient)) this.ambientVolume = Math.max(0, Math.min(1, ambient));
        const storedMuted = localStorage.getItem('vaelen_sound_muted');
        this.isMuted = storedMuted === null ? true : storedMuted !== 'false';
        const storedVol = parseFloat(localStorage.getItem('vaelen_sound_volume') || '');
        if (Number.isFinite(storedVol) && storedVol >= 0 && storedVol <= 1) {
          this.volume = storedVol;
        }
      }
    } catch {}
  }

  private getAudioContext(forBed = false): AudioContext | null {
    if (this.isMuted || (forBed ? this.ambientVolume : this.volume) <= 0 ||
        typeof window === 'undefined') return null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.audioCtx || this.audioCtx.state === 'closed') {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  private playToneSequence(
    notes: number[],
    type: OscillatorType,
    stepSec: number,
    durationSec: number,
    peakGain: number
  ): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const effectiveGain = Math.max(0.001, peakGain * this.volume);
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + idx * stepSec);
        gain.gain.setValueAtTime(effectiveGain, now + idx * stepSec);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * stepSec + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * stepSec);
        osc.stop(now + idx * stepSec + durationSec + 0.05);
      });
    } catch {}
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('vaelen_sound_muted', String(muted));
      }
    } catch {}
    if (muted) this.stopAmbient();
    else if (this.world) this.startAmbient(this.world);
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.5));
    this.volume = clamped;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('vaelen_sound_volume', String(clamped));
      }
    } catch {}
  }

  public playClick(): void {
    this.playToneSequence([420], 'sine', 0, 0.06, 0.03);
  }

  public playDamage(): void {
    this.playToneSequence([180, 120], 'sawtooth', 0.06, 0.18, 0.05);
  }

  public playItemChime(): void {
    this.playToneSequence([523.25, 659.25], 'sine', 0.08, 0.22, 0.05);
  }

  public playItemAcquired(): void {
    // Gentle harmonic fantasy chime (D5 -> A5 -> D6)
    this.playToneSequence([587.33, 880, 1174.66], 'sine', 0.1, 0.35, 0.06);
  }

  public playDiceRoll(): void {
    this.playToneSequence([320, 410, 360], 'triangle', 0.05, 0.08, 0.04);
  }

  public playDiceSuccess(): void {
    this.playToneSequence([523.25, 659.25, 783.99], 'triangle', 0.08, 0.28, 0.06);
  }

  public playLevelUp(): void {
    // Elegant parchment discovery chime (F5 -> A5 -> C6)
    this.playToneSequence([698.46, 880.0, 1046.5], 'triangle', 0.09, 0.32, 0.05);
  }

  public getAmbientVolume(): number { return this.ambientVolume; }

  public setAmbientVolume(value: number): void {
    this.ambientVolume = Math.max(0, Math.min(1, Number.isFinite(value) ? value : .34));
    try { localStorage.setItem('vaelen_ambient_volume', String(this.ambientVolume)); } catch {}
    if (!this.ambientVolume) this.stopAmbient();
    else if (this.world) this.startAmbient(this.world);
  }

  private ambientBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noise?.sampleRate === ctx.sampleRate) return this.noise;
    const length = Math.floor(ctx.sampleRate * 9);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    let sample = 0;
    for (let i = 0; i < length; i++) {
      sample = .972 * sample + (Math.random() * 2 - 1) * .028;
      channel[i] = sample * 3.2;
    }
    // Blend the seam at opposite ends so the randomized wash doesn't click.
    const blend = Math.floor(ctx.sampleRate * .16);
    const head = channel[0];
    for (let i = 0; i < blend; i++) {
      const t = i / blend;
      const index = length - 1 - i;
      channel[index] = head * (1 - t) + channel[index] * t;
    }
    this.noise = buffer;
    return buffer;
  }

  public startAmbient(worldId: string): void {
    if (!Object.hasOwn(BEDS, worldId)) { this.world = null; this.stopAmbient(); return; }
    const world = worldId as Bed;
    this.world = world;
    const ctx = this.getAudioContext(true);
    if (!ctx) return;
    if (this.bed?.world === world) {
      this.bed.master.gain.setTargetAtTime(this.ambientVolume * .16, ctx.currentTime, .14);
      return;
    }
    this.stopAmbient();
    const settings = BEDS[world];
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, now);
    master.gain.setTargetAtTime(this.ambientVolume * .16, now, .56);
    master.connect(ctx.destination);

    const wash = ctx.createBufferSource();
    wash.buffer = this.ambientBuffer(ctx);
    wash.loop = true;
    wash.loopEnd = wash.buffer.duration;
    const color = ctx.createBiquadFilter();
    color.type = world === 'vespera' ? 'bandpass' : 'lowpass';
    color.Q.value = world === 'vespera' ? .85 : .55;
    color.frequency.value = settings.cutoff;
    const intensity = ctx.createGain();
    intensity.gain.value = settings.noise;
    wash.connect(color).connect(intensity).connect(master);
    wash.start(now, Math.random() * 6);

    const tide = ctx.createOscillator();
    tide.frequency.value = settings.wave;
    const breath = ctx.createGain();
    breath.gain.value = settings.depth;
    tide.connect(breath).connect(intensity.gain);
    tide.start(now);

    const tones = settings.notes.map((pitch, index) => {
      const tone = ctx.createOscillator();
      tone.type = world === 'vespera' && index === 1 ? 'triangle' : 'sine';
      tone.frequency.value = pitch;
      const level = ctx.createGain();
      level.gain.value = (world === 'astral' ? .065 : .043) / (1 + index);
      tone.connect(level).connect(master);
      tone.start(now);
      return { tone, level };
    });
    this.bed = { world, master, sources: [wash, tide, ...tones.map(x => x.tone)],
      nodes: [master, color, intensity, breath, ...tones.map(x => x.level)] };
  }

  public stopAmbient(): void {
    const bed = this.bed;
    const ctx = this.audioCtx;
    if (!bed || !ctx) return;
    this.bed = null;
    const now = ctx.currentTime;
    bed.master.gain.cancelScheduledValues(now);
    bed.master.gain.setTargetAtTime(0, now, .14);
    for (const source of bed.sources) {
      try { source.stop(now + .75); } catch {}
    }
    setTimeout(() => {
      for (const node of [...bed.sources, ...bed.nodes]) node.disconnect();
    }, 850);
  }
}

export const SoundManager = new SoundManagerClass();
