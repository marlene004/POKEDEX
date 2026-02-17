import { audioManager } from "./audio-manager";

// Optional hosted SFX URLs; leave empty to use synth fallback
export const SOUNDS: Record<string, string> = {
  // Example:
  // 'attack_fire': 'https://example.com/sfx/fire.mp3',
  // 'hit_super': 'https://example.com/sfx/hit_super.mp3',
};

export function preloadDefaultSounds() {
  Object.entries(SOUNDS).forEach(([id, url]) => {
    if (url) audioManager.preload(id, url);
  });
}
