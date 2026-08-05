import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AvatarConfig } from '../types';

interface CharacterStore {
  avatarConfig: AvatarConfig;
  setAvatarUrl: (url: string) => void;
  setPreset: (presetId: string, url: string) => void;
  resetAvatar: () => void;
}

export const PRESET_AVATARS = [
  {
    id: 'scholar-male',
    name: 'Academic Scholar (Male)',
    url: 'https://models.readyplayer.me/6460d375e4ced02130e54b6d.glb',
    fallbackColor: '#3b82f6',
  },
  {
    id: 'archivist-female',
    name: 'Head Archivist (Female)',
    url: 'https://models.readyplayer.me/6460d375e4ced02130e54b6e.glb',
    fallbackColor: '#ec4899',
  },
  {
    id: 'wanderer-casual',
    name: 'Library Wanderer',
    url: 'https://models.readyplayer.me/6460d375e4ced02130e54b6f.glb',
    fallbackColor: '#10b981',
  },
];

export const useCharacterStore = create<CharacterStore>()(
  persist(
    (set) => ({
      avatarConfig: {
        avatarUrl: PRESET_AVATARS[0].url,
        isReadyPlayerMe: true,
        presetId: PRESET_AVATARS[0].id,
      },
      setAvatarUrl: (url: string) =>
        set({
          avatarConfig: {
            avatarUrl: url,
            isReadyPlayerMe: true,
          },
        }),
      setPreset: (presetId: string, url: string) =>
        set({
          avatarConfig: {
            avatarUrl: url,
            isReadyPlayerMe: false,
            presetId,
          },
        }),
      resetAvatar: () =>
        set({
          avatarConfig: {
            avatarUrl: PRESET_AVATARS[0].url,
            isReadyPlayerMe: true,
            presetId: PRESET_AVATARS[0].id,
          },
        }),
    }),
    {
      name: 'burning-hall-character-storage',
    }
  )
);
