/* eslint-disable no-undef */
// Lightweight Audio Manager with WebAudio synth fallback
// Client-only usage from components/hooks

type PlayOptions = { volume?: number; loop?: boolean };

class AudioManager {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private sources: Map<string, HTMLAudioElement> = new Map();
  private loops: Map<string, HTMLAudioElement> = new Map();
  private activeSynths: Map<string, OscillatorNode> = new Map();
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
      this.sfxGain!.gain.value = 0.5;
      this.masterGain!.gain.value = 0.8;
      this.sfxGain!.connect(this.masterGain!);
      this.masterGain!.connect(this.audioCtx!.destination);
      this.initialized = true;
    }
  }

  // Unlock audio context on first user interaction to satisfy autoplay policies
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
    // Fallback synth
    this.playSynth(soundId, options);
  }

  stop(soundId: string) {
    const loop = this.loops.get(soundId);
    if (loop) {
      loop.pause();
      loop.currentTime = 0;
      this.loops.delete(soundId);
    }
    const osc = this.activeSynths.get(soundId);
    if (osc) {
      try {
        osc.stop();
      } catch {}
      this.activeSynths.delete(soundId);
    }
  }

  // Simple synth patterns per id
  private playSynth(soundId: string, options?: PlayOptions) {
    this.ensureCtx();
    if (!this.audioCtx || !this.sfxGain) return;
    const ctx = this.audioCtx;
    const gain = ctx.createGain();
    gain.gain.value = options?.volume ?? 0.5;
    gain.connect(this.sfxGain);

    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.connect(gain);

    const now = ctx.currentTime;
    const schedule = (freqs: number[], dur = 0.15) => {
      let t = now;
      freqs.forEach((f) => {
        osc.frequency.setValueAtTime(f, t);
        t += dur;
      });
      osc.start(now);
      osc.stop(t);
    };

    // Map a few ids to pleasant patterns
    if (soundId.startsWith("attack_")) {
      const type = soundId.replace("attack_", "");
      const map: Record<string, number[]> = {
        fire: [196, 392, 784],
        water: [330, 294, 262, 220],
        electric: [988, 784, 1176, 1568],
        grass: [262, 330, 392, 523],
        ice: [523, 392, 349, 311],
        normal: [392, 440, 392],
        fighting: [220, 275, 330],
        poison: [311, 370, 415],
        ground: [196, 220, 246],
        flying: [392, 523, 659],
        psychic: [440, 659, 880],
        bug: [246, 311, 392],
        rock: [196, 246, 311],
        ghost: [220, 277, 349],
        dragon: [196, 392, 784, 987],
        dark: [196, 220, 196],
        steel: [311, 392, 494],
        fairy: [523, 659, 784]
      };
      schedule(map[type] ?? [440, 392, 440]);
    } else if (soundId.startsWith("hit_")) {
      const map: Record<string, number[]> = {
        hit_super: [660, 880],
        hit_weak: [220, 196],
        hit_normal: [440, 392],
        hit_critical: [880, 1320, 990]
      };
      schedule(map[soundId] ?? [440]);
    } else if (soundId === "hp_low_warning") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.start(now);
      osc.stop(now + 0.3);
      this.activeSynths.set(soundId, osc);
    } else if (soundId === "rumble") {
      osc.type = "sawtooth";
      schedule([55, 65, 45], 0.2);
    } else if (soundId === "menu_confirm") {
      schedule([523, 659], 0.08);
    } else if (soundId === "faint") {
      schedule([392, 294, 196], 0.3);
    } else if (soundId === "music_victory") {
      schedule([523, 659, 784, 1046], 0.2);
    } else if (soundId === "music_defeat") {
      schedule([392, 349, 294, 262], 0.25);
    } else {
      schedule([440]);
    }
  }
}

export const audioManager = new AudioManager();
