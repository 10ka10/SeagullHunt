import { create } from "zustand";

interface AudioState {
  isMuted: boolean;
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  
  // Actions
  toggleMute: () => void;
  setBackgroundMusic: (audio: HTMLAudioElement) => void;
  setHitSound: (audio: HTMLAudioElement) => void;
  setSuccessSound: (audio: HTMLAudioElement) => void;
  playBackgroundMusic: () => void;
  stopBackgroundMusic: () => void;
  playHit: () => void;
  playSuccess: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  isMuted: false,
  backgroundMusic: null,
  hitSound: null,
  successSound: null,

  toggleMute: () => {
    const { isMuted, backgroundMusic } = get();
    const newMuted = !isMuted;
    
    if (backgroundMusic) {
      if (newMuted) {
        backgroundMusic.pause();
      } else {
        backgroundMusic.play().catch(() => {
          // Auto-play might be blocked
        });
      }
    }
    
    set({ isMuted: newMuted });
  },

  setBackgroundMusic: (audio: HTMLAudioElement) => {
    set({ backgroundMusic: audio });
  },

  setHitSound: (audio: HTMLAudioElement) => {
    set({ hitSound: audio });
  },

  setSuccessSound: (audio: HTMLAudioElement) => {
    set({ successSound: audio });
  },

  playBackgroundMusic: () => {
    const { backgroundMusic, isMuted } = get();
    if (backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(() => {
        // Auto-play might be blocked
      });
    }
  },

  stopBackgroundMusic: () => {
    const { backgroundMusic } = get();
    if (backgroundMusic) {
      backgroundMusic.pause();
    }
  },

  playHit: () => {
    const { hitSound, isMuted } = get();
    if (hitSound && !isMuted) {
      hitSound.currentTime = 0;
      hitSound.play().catch(() => {
        console.log("Hit sound skipped (muted)");
      });
    } else if (isMuted) {
      console.log("Hit sound skipped (muted)");
    }
  },

  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (successSound && !isMuted) {
      successSound.currentTime = 0;
      successSound.play().catch(() => {
        console.log("Success sound skipped");
      });
    } else if (isMuted) {
      console.log("Success sound skipped (muted)");
    }
  }
}));