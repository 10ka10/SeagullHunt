import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "ready" | "playing" | "ended";

export interface Seagull {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  velocity: [number, number, number];
  alive: boolean;
  flightPattern: 'straight' | 'curve' | 'zigzag';
  patternTime: number;
}

interface GameState {
  gamePhase: GamePhase;
  score: number;
  highScore: number;
  ammo: number;
  maxAmmo: number;
  timeLeft: number;
  maxTime: number;
  seagulls: Seagull[];
  nextSeagullId: number;
  
  // Actions
  startGame: () => void;
  resetGame: () => void;
  endGame: () => void;
  shoot: () => void;
  reload: () => void;
  hitSeagull: (id: string) => void;
  spawnSeagull: () => void;
  removeSeagull: (id: string) => void;
  updateSeagullPosition: (id: string, delta: number) => void;
  updateTimer: () => void;
}

// Flight patterns for seagulls
const createFlightPattern = (pattern: Seagull['flightPattern']) => {
  const patterns = {
    straight: () => ({ x: 0, y: 0, z: 0 }),
    curve: (time: number) => ({ 
      x: Math.sin(time * 2) * 2, 
      y: Math.cos(time * 1.5) * 1, 
      z: 0 
    }),
    zigzag: (time: number) => ({ 
      x: Math.sin(time * 4) * 1.5, 
      y: 0, 
      z: Math.sin(time * 2) * 0.5 
    })
  };
  return patterns[pattern];
};

export const useGameState = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    gamePhase: "ready",
    score: 0,
    highScore: parseInt(localStorage.getItem('seagullHuntHighScore') || '0'),
    ammo: 30,
    maxAmmo: 30,
    timeLeft: 60,
    maxTime: 60,
    seagulls: [],
    nextSeagullId: 1,

    startGame: () => {
      set({
        gamePhase: "playing",
        score: 0,
        ammo: 30,
        timeLeft: 60,
        seagulls: [],
        nextSeagullId: 1
      });
    },

    resetGame: () => {
      set({
        gamePhase: "ready",
        score: 0,
        ammo: 30,
        timeLeft: 60,
        seagulls: [],
        nextSeagullId: 1
      });
    },

    endGame: () => {
      const { score, highScore } = get();
      const newHighScore = Math.max(score, highScore);
      
      if (newHighScore > highScore) {
        localStorage.setItem('seagullHuntHighScore', newHighScore.toString());
      }
      
      set({
        gamePhase: "ended",
        highScore: newHighScore,
        seagulls: []
      });
    },

    shoot: () => {
      set((state) => ({
        ammo: Math.max(0, state.ammo - 1)
      }));
    },

    reload: () => {
      set((state) => ({
        ammo: state.maxAmmo
      }));
    },

    hitSeagull: (id: string) => {
      set((state) => ({
        score: state.score + 10,
        seagulls: state.seagulls.map(seagull =>
          seagull.id === id ? { ...seagull, alive: false } : seagull
        )
      }));
      
      // Remove the seagull after a short delay
      setTimeout(() => {
        get().removeSeagull(id);
      }, 500);
    },

    spawnSeagull: () => {
      const state = get();
      if (state.gamePhase !== 'playing' || state.seagulls.filter(s => s.alive).length >= 5) {
        return;
      }

      const patterns: Seagull['flightPattern'][] = ['straight', 'curve', 'zigzag'];
      const pattern = patterns[Math.floor(Math.random() * patterns.length)];
      
      // Random spawn side
      const spawnFromLeft = Math.random() > 0.5;
      const startX = spawnFromLeft ? -50 : 50;
      const startY = 5 + Math.random() * 10; // Height between 5 and 15
      const startZ = -30 + Math.random() * 40; // Depth variation
      
      const newSeagull: Seagull = {
        id: state.nextSeagullId.toString(),
        position: [startX, startY, startZ],
        rotation: [0, spawnFromLeft ? Math.PI / 4 : -Math.PI / 4, 0],
        velocity: [spawnFromLeft ? 8 : -8, 0, Math.random() * 2 - 1],
        alive: true,
        flightPattern: pattern,
        patternTime: 0
      };

      set((state) => ({
        seagulls: [...state.seagulls, newSeagull],
        nextSeagullId: state.nextSeagullId + 1
      }));
    },

    removeSeagull: (id: string) => {
      set((state) => ({
        seagulls: state.seagulls.filter(seagull => seagull.id !== id)
      }));
    },

    updateSeagullPosition: (id: string, delta: number) => {
      set((state) => ({
        seagulls: state.seagulls.map(seagull => {
          if (seagull.id !== id || !seagull.alive) return seagull;

          const newPatternTime = seagull.patternTime + delta;
          const patternOffset = createFlightPattern(seagull.flightPattern)(newPatternTime);
          
          const newPosition: [number, number, number] = [
            seagull.position[0] + seagull.velocity[0] * delta + patternOffset.x * delta,
            seagull.position[1] + seagull.velocity[1] * delta + patternOffset.y * delta,
            seagull.position[2] + seagull.velocity[2] * delta + patternOffset.z * delta
          ];

          return {
            ...seagull,
            position: newPosition,
            patternTime: newPatternTime
          };
        })
      }));
    },

    updateTimer: () => {
      set((state) => ({
        timeLeft: Math.max(0, state.timeLeft - 1)
      }));
    }
  }))
);
