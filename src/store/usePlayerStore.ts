import { create } from 'zustand';
import { AudioSettings, FloorLevel, GraphicsSettings, InteractiveShelf } from '../types';

interface PlayerStore {
  // Navigation & Screen flow state
  screen: 'creator' | 'loading' | 'scene';
  setScreen: (screen: 'creator' | 'loading' | 'scene') => void;

  // Runtime player transform & state
  playerPosition: [number, number, number];
  playerFloor: FloorLevel;
  isPointerLocked: boolean;
  activeInteraction: InteractiveShelf | null;

  setPlayerPosition: (pos: [number, number, number]) => void;
  setPlayerFloor: (floor: FloorLevel) => void;
  setPointerLocked: (locked: boolean) => void;
  setActiveInteraction: (shelf: InteractiveShelf | null) => void;

  // Sound settings
  audio: AudioSettings;
  setAudioSettings: (settings: Partial<AudioSettings>) => void;
  toggleMute: () => void;

  // Graphics settings
  graphics: GraphicsSettings;
  setGraphicsSettings: (settings: Partial<GraphicsSettings>) => void;

  // Controls UI guide overlay
  showControlsHelp: boolean;
  setShowControlsHelp: (show: boolean) => void;

  // Learn Anything modal overlay
  showLearnModal: boolean;
  setShowLearnModal: (show: boolean) => void;
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  screen: 'creator',
  setScreen: (screen) => set({ screen }),

  playerPosition: [0, 1.7, 10],
  playerFloor: 1,
  isPointerLocked: false,
  activeInteraction: null,

  setPlayerPosition: (pos) => set({ playerPosition: pos }),
  setPlayerFloor: (floor) => set({ playerFloor: floor }),
  setPointerLocked: (locked) => set({ isPointerLocked: locked }),
  setActiveInteraction: (shelf) => set({ activeInteraction: shelf }),

  audio: {
    masterVolume: 0.8,
    ambientVolume: 0.6,
    sfxVolume: 0.7,
    muted: false,
  },
  setAudioSettings: (settings) =>
    set((state) => ({ audio: { ...state.audio, ...settings } })),
  toggleMute: () =>
    set((state) => ({ audio: { ...state.audio, muted: !state.audio.muted } })),

  graphics: {
    shadows: true,
    particles: true,
    bloom: true,
    highQuality: true,
  },
  setGraphicsSettings: (settings) =>
    set((state) => ({ graphics: { ...state.graphics, ...settings } })),

  showControlsHelp: false,
  setShowControlsHelp: (show) => set({ showControlsHelp: show }),

  showLearnModal: false,
  setShowLearnModal: (show) => set({ showLearnModal: show }),
}));
