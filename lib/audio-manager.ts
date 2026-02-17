/* eslint-disable no-undef */
// Lightweight Audio Manager with WebAudio synth fallback
// Reusable across the main game components

type PlayOptions = { volume?: number; loop?: boolean };

class AudioManager {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private sources: Map<string, HTMLAudioElement> = new Map();
  private loops: Map<string, HTMLAudioElement> = new Map();
  private activeSynths: Map<string, OscillatorNode> = new Map();
  private loopTimers: Map<string, number> = new Map();
  private initialized = false;
  private unlocked = false;

  private ensureCtx() {
    if (typeof window === "undefined") return;
    if (!this.initialized) {
      this.audioCtx = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
      this.masterGain = this.audioCtx!.createGain();
      this.sfxGain = this.audioCtx!.createGain();
      this.compressor = this.audioCtx!.createDynamicsCompressor();
      // tame peaks for more game-like polished sound
      try {
        this.compressor.threshold.value = -24;
        this.compressor.knee.value = 30;
        this.compressor.ratio.value = 12;
        this.compressor.attack.value = 0.003;
        this.compressor.release.value = 0.25;
      } catch {}
      this.sfxGain!.gain.value = 0.7;
      this.masterGain!.gain.value = 0.9;
      this.sfxGain!.connect(this.masterGain!);
      this.masterGain!.connect(this.compressor!);
      this.compressor!.connect(this.audioCtx!.destination);
      this.initialized = true;
    }
  }

  unlock() {
    this.ensureCtx();
    if (!this.audioCtx) return;
    if (this.audioCtx.state === "suspended") {
      this.audioCtx
        .resume()
        .then(() => {
          this.unlocked = true;
        })
        .catch(() => {});
    } else {
      this.unlocked = true;
    }
  }

  setMasterVolume(volume: number) {
    this.ensureCtx();
    if (this.masterGain)
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
  }

  preload(soundId: string, src: string) {
    if (typeof window === "undefined") return;
    const audio = new Audio(src);
    audio.preload = "auto";
    this.sources.set(soundId, audio);
  }

  play(soundId: string, options?: PlayOptions) {
    if (typeof window === "undefined") return;
    this.ensureCtx();
    const src = this.sources.get(soundId);
    if (src) {
      src.currentTime = 0;
      src.loop = !!options?.loop;
      src.volume = options?.volume ?? 0.6;
      src.play().catch(() => {});
      if (src.loop) this.loops.set(soundId, src);
      return;
    }
    this.playSynth(soundId, options);
  }

  stop(soundId: string) {
    const loop = this.loops.get(soundId);
    if (loop) {
      loop.pause();
      loop.currentTime = 0;
      this.loops.delete(soundId);
    }
    const timer = this.loopTimers.get(soundId);
    if (timer) {
      clearInterval(timer);
      this.loopTimers.delete(soundId);
    }
    const osc = this.activeSynths.get(soundId);
    if (osc) {
      try {
        osc.stop();
      } catch {}
      this.activeSynths.delete(soundId);
    }
  }

  private playSynth(soundId: string, options?: PlayOptions) {
    this.ensureCtx();
    if (!this.audioCtx || !this.sfxGain) return;
    const ctx = this.audioCtx;
    const createGain = (v: number) => {
      const g = ctx.createGain();
      g.gain.value = v;
      g.connect(this.sfxGain!);
      return g;
    };
    const env = (g: GainNode, a = 0.01, d = 0.2, s = 0.0) => {
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, g.gain.value), t + a);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, s), t + a + d);
    };
    const noiseBurst = (
      duration = 0.15,
      filter?: { type: BiquadFilterType; freq: number; q?: number },
      startAt?: number,
      vol?: number
    ) => {
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      let node: AudioNode = src;
      if (filter) {
        const f = ctx.createBiquadFilter();
        f.type = filter.type;
        f.frequency.value = filter.freq;
        if (filter.q) f.Q.value = filter.q;
        node.connect(f);
        node = f;
      }
      const g = createGain(vol ?? options?.volume ?? 0.6);
      node.connect(g);
      const t0 = startAt ?? ctx.currentTime;
      src.start(t0);
      src.stop(t0 + duration);
    };
    const startOsc = (
      type: OscillatorType,
      freq: number,
      duration: number,
      detune = 0,
      filter?: { type: BiquadFilterType; freq: number; q?: number },
      startAt?: number
    ) => {
      const osc = ctx.createOscillator();
      const g = createGain(options?.volume ?? 0.7);
      let node: AudioNode = osc;
      if (filter) {
        const f = ctx.createBiquadFilter();
        f.type = filter.type;
        f.frequency.value = filter.freq;
        if (filter.q) f.Q.value = filter.q;
        node.connect(f);
        node = f;
      }
      node.connect(g);
      env(g, 0.01, duration * 0.6, 0.0001);
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const startTime = startAt ?? ctx.currentTime;
      osc.start(startTime);
      osc.stop(startTime + duration);
      return osc;
    };
    const scheduleSeq = (
      freqs: number[],
      dur = 0.15,
      type: OscillatorType = "square"
    ) => {
      let accum = 0;
      const base = ctx.currentTime;
      freqs.forEach((f, i) => {
        startOsc(type, f, dur, 0, undefined, base + accum);
        accum += dur;
      });
      return accum;
    };
    const scheduleSeqAt = (
      freqs: number[],
      startAt: number,
      dur = 0.15,
      type: OscillatorType = "triangle",
      volume?: number
    ) => {
      let accum = 0;
      freqs.forEach((f) => {
        // temporarily override volume via createGain; use startOsc with provided startAt
        startOsc(type, f, dur, 0, undefined, startAt + accum);
        accum += dur;
      });
      return accum;
    };
    const note = (root: number, semitones: number) =>
      root * Math.pow(2, semitones / 12);

    if (soundId.startsWith("attack_")) {
      const type = soundId.replace("attack_", "");
      const base = ctx.currentTime;

      // Tonal chirps (Pokémon-like), minimal noise at attack stage
      if (type === "fire") {
        const o = startOsc("square", 420, 0.22, 0, undefined, base);
        o.frequency.linearRampToValueAtTime(640, base + 0.16);
      } else if (type === "water") {
        const o = startOsc("triangle", 560, 0.4, 0, undefined, base + 0.02);
        o.frequency.linearRampToValueAtTime(340, base + 0.38);
      } else if (type === "electric") {
        scheduleSeqAt([900, 980, 920], base, 0.06, "square");
      } else if (type === "grass") {
        scheduleSeqAt([330, 392, 523], base + 0.02, 0.08, "triangle");
      } else {
        startOsc("sine", 220, 0.1, 0, undefined, base);
      }
    } else if (soundId.startsWith("hit_")) {
      if (soundId === "hit_super") {
        const base = ctx.currentTime;
        startOsc("square", 720, 0.08, 0, undefined, base);
        noiseBurst(
          0.06,
          { type: "bandpass", freq: 1600, q: 2 },
          base + 0.02,
          0.12
        );
      } else if (soundId === "hit_weak") {
        noiseBurst(
          0.05,
          { type: "bandpass", freq: 1000, q: 2 },
          undefined,
          0.08
        );
      } else if (soundId === "hit_critical") {
        const base = ctx.currentTime;
        scheduleSeqAt([988, 1318], base, 0.07, "square");
        noiseBurst(0.06, { type: "highpass", freq: 3800 }, base + 0.02, 0.12);
      } else {
        noiseBurst(
          0.06,
          { type: "bandpass", freq: 1400, q: 2 },
          undefined,
          0.1
        );
      }
    } else if (soundId === "hp_low_warning") {
      const o = startOsc("sine", 660, 0.3);
      this.activeSynths.set(soundId, o);
    } else if (soundId === "menu_confirm") {
      scheduleSeq([523, 659], 0.08, "triangle");
    } else if (soundId === "menu_cancel") {
      scheduleSeq([392, 294], 0.08, "triangle");
    } else if (soundId === "pokemon_select") {
      // short cheerful arpeggio
      const base = ctx.currentTime;
      scheduleSeqAt([659, 784, 988], base, 0.06, "square");
    } else if (soundId === "level_select") {
      // confident blip
      scheduleSeq([494, 659], 0.07, "triangle");
    } else if (soundId === "faint") {
      scheduleSeq([392, 294, 196], 0.12, "triangle");
    } else if (soundId === "battle_start") {
      // Pokéball-throw inspired: whoosh + click + fanfare hit
      const base = ctx.currentTime;
      noiseBurst(0.12, { type: "highpass", freq: 2200 }, base + 0.0, 0.18); // whoosh
      noiseBurst(
        0.06,
        { type: "bandpass", freq: 1200, q: 2 },
        base + 0.1,
        0.16
      ); // click
      scheduleSeqAt([784, 988], base + 0.14, 0.09, "square");
    } else if (soundId === "level_intro") {
      // gentle scene stinger
      scheduleSeq([523, 659, 784], 0.12, "triangle");
    } else if (soundId === "music_victory") {
      // short fanfare
      scheduleSeq([523, 659, 784, 1046], 0.18, "sawtooth");
    } else if (soundId === "music_defeat") {
      scheduleSeq([392, 349, 294, 262], 0.22, "sine");
    } else if (soundId.startsWith("music_level_")) {
      // Melodic loop (no constant percussion)
      const levelNum = parseInt(soundId.replace("music_level_", "")) || 1;
      const baseRoot = 220; // brighter root for upbeat feel
      const root = note(baseRoot, (levelNum % 4) * 2); // vary subtly per level

      const base = ctx.currentTime;
      const beat = 0.2; // steadier tempo

      // Bass line (sine) on root and fifth
      startOsc(
        "sine",
        root / 2,
        beat * 1.4,
        0,
        { type: "lowpass", freq: 800 },
        base
      );
      startOsc(
        "sine",
        root * 0.75,
        beat * 1.4,
        0,
        { type: "lowpass", freq: 800 },
        base + beat * 3
      );

      // Simple major pattern
      const melodySemitones = [0, 2, 4, 7, 9, 7, 5, 4];
      const melodyFreqs = melodySemitones.map((s) => note(root, s));
      scheduleSeqAt(melodyFreqs, base + beat * 0.4, beat, "triangle");

      // Arpeggio accents (square) softly
      const arp = [
        note(root, 12),
        note(root, 7),
        note(root, 4),
        note(root, 12)
      ];
      scheduleSeqAt(arp, base + beat * 3.2, beat * 0.9, "square");

      // Loop handling: shorter phrase, continuous
      if (options?.loop) {
        const loopLenMs = Math.floor((beat * 8 + 0.4) * 1000);
        const id = window.setInterval(() => {
          this.playSynth(soundId, {
            volume: options?.volume ?? 0.24,
            loop: false
          });
        }, loopLenMs);
        this.loopTimers.set(soundId, id as unknown as number);
      }
    } else if (soundId.startsWith("music_theme_")) {
      // Theme-based motifs: meadow, dojo, stadium, mountain, temple (tonal only)
      const theme = soundId.replace("music_theme_", "");
      const base = ctx.currentTime;
      const baseRoot = 220;
      const beat = 0.22; // melodic tempo
      const root = baseRoot;

      const playMeadow = () => {
        startOsc(
          "triangle",
          root / 2,
          beat * 1.2,
          0,
          { type: "lowpass", freq: 800 },
          base
        );
        const mel = [0, 2, 4, 7, 9, 7, 5, 4].map((s) => note(root, s));
        scheduleSeqAt(mel, base + beat * 0.4, beat, "square");
      };

      const playDojo = () => {
        startOsc(
          "triangle",
          root / 2,
          beat * 1.0,
          0,
          { type: "lowpass", freq: 700 },
          base
        );
        const pentMinor = [0, 3, 5, 7, 10, 12, 10, 7].map((s) => note(root, s));
        scheduleSeqAt(pentMinor, base + beat * 0.3, beat * 0.9, "square");
      };

      const playStadium = () => {
        startOsc(
          "triangle",
          root / 2,
          beat * 1.3,
          0,
          { type: "lowpass", freq: 900 },
          base
        );
        const fanfare = [0, 4, 7, 12, 11, 9, 7, 4].map((s) => note(root, s));
        scheduleSeqAt(fanfare, base + beat * 0.4, beat, "square");
      };

      const playMountain = () => {
        startOsc(
          "sine",
          root / 2.2,
          beat * 1.4,
          0,
          { type: "lowpass", freq: 700 },
          base
        );
        const airy = [0, 2, 5, 7, 9, 12, 9, 7].map((s) => note(root, s));
        scheduleSeqAt(airy, base + beat * 0.6, beat * 1.05, "triangle");
      };

      const playTemple = () => {
        const bells = [note(root, 12), note(root, 14), note(root, 17)];
        scheduleSeqAt(bells, base + beat * 0.5, beat * 0.9, "sine");
        const pent = [0, 2, 4, 7, 9, 12, 9, 7].map((s) => note(root, s));
        scheduleSeqAt(pent, base + beat * 0.8, beat, "triangle");
      };

      switch (theme) {
        case "dojo":
          playDojo();
          break;
        case "stadium":
          playStadium();
          break;
        case "mountain":
          playMountain();
          break;
        case "temple":
          playTemple();
          break;
        default:
          playMeadow();
      }

      if (options?.loop) {
        const loopLenMs = Math.floor((beat * 8 + 0.4) * 1000);
        const id = window.setInterval(() => {
          this.playSynth(soundId, {
            volume: options?.volume ?? 0.24,
            loop: false
          });
        }, loopLenMs);
        this.loopTimers.set(soundId, id as unknown as number);
      }
    } else {
      scheduleSeq([440], 0.15, "square");
    }
  }
}

export const audioManager = new AudioManager();
