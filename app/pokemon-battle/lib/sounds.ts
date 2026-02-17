import { audioManager } from "./audio-manager";

// Optional hosted SFX URLs. Fill with CC0/royalty-free sources.
// If left empty, AudioManager will use synth fallback.
export const SOUNDS: Record<string, string> = {
  // Example (replace with your own hosted files)
  // 'attack_fire': 'https://example.com/sfx/fire.mp3',
  // 'hit_super': 'https://example.com/sfx/hit_super.mp3',
};

export function preloadDefaultSounds() {
  Object.entries(SOUNDS).forEach(([id, url]) => {
    if (url) audioManager.preload(id, url);
  });
}
