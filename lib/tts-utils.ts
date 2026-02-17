/**
 * TTS (Text-to-Speech) Manager
 * Gère la synthèse vocale pour lire les résumés de combat
 */

export interface TTSOptions {
  lang?: string;
  rate?: number;  // 0.1 to 10
  pitch?: number; // 0 to 2
  volume?: number; // 0 to 1
}

export class TTSManager {
  private synth: SpeechSynthesis | null;
  private utterance: SpeechSynthesisUtterance | null;
  private isPaused: boolean = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.utterance = null;
    } else {
      this.synth = null;
      this.utterance = null;
      console.warn('Speech Synthesis API not supported in this browser');
    }
  }

  /**
   * Vérifie si le TTS est supporté
   */
  isSupported(): boolean {
    return this.synth !== null;
  }

  /**
   * Récupère les voix disponibles
   */
  getVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  /**
   * Trouve une voix française
   */
  getFrenchVoice(): SpeechSynthesisVoice | null {
    const voices = this.getVoices();
    // Chercher une voix française
    const frenchVoice = voices.find(voice => 
      voice.lang.startsWith('fr') || voice.lang.includes('FR')
    );
    return frenchVoice || null;
  }

  /**
   * Lit un texte à voix haute
   */
  speak(text: string, options: TTSOptions = {}): void {
    if (!this.synth) {
      console.error('Speech Synthesis not supported');
      return;
    }

    // Arrêter toute lecture en cours
    this.stop();

    // Créer une nouvelle utterance
    this.utterance = new SpeechSynthesisUtterance(text);
    
    // Configurer les options
    this.utterance.lang = options.lang || 'fr-FR';
    this.utterance.rate = options.rate || 1.0;
    this.utterance.pitch = options.pitch || 1.0;
    this.utterance.volume = options.volume || 1.0;

    // Essayer d'utiliser une voix française
    const frenchVoice = this.getFrenchVoice();
    if (frenchVoice) {
      this.utterance.voice = frenchVoice;
    }

    // Événements
    this.utterance.onstart = () => {
      console.log('🔊 TTS started');
      this.isPaused = false;
    };

    this.utterance.onend = () => {
      console.log('✅ TTS finished');
      this.isPaused = false;
    };

    this.utterance.onerror = (event) => {
      console.error('❌ TTS error:', event);
    };

    // Lancer la lecture
    this.synth.speak(this.utterance);
  }

  /**
   * Met en pause la lecture
   */
  pause(): void {
    if (this.synth && this.synth.speaking && !this.synth.paused) {
      this.synth.pause();
      this.isPaused = true;
    }
  }

  /**
   * Reprend la lecture
   */
  resume(): void {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
      this.isPaused = false;
    }
  }

  /**
   * Arrête la lecture
   */
  stop(): void {
    if (this.synth) {
      this.synth.cancel();
      this.isPaused = false;
    }
  }

  /**
   * Vérifie si une lecture est en cours
   */
  isSpeaking(): boolean {
    return this.synth ? this.synth.speaking : false;
  }

  /**
   * Vérifie si la lecture est en pause
   */
  isPausedState(): boolean {
    return this.isPaused;
  }
}

// Instance singleton
let ttsInstance: TTSManager | null = null;

export function getTTSManager(): TTSManager {
  if (!ttsInstance) {
    ttsInstance = new TTSManager();
  }
  return ttsInstance;
}
