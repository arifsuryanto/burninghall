export interface AvatarConfig {
  avatarUrl: string;
  isReadyPlayerMe: boolean;
  presetId?: string;
  customColor?: string;
}

export type FloorLevel = 1 | 2 | 3;

export interface Book {
  id: string;
  title: string;
  author: string;
  category: 'Fiction' | 'Non-Fiction' | 'Tactical & History' | 'Science & Mystery' | 'Special Archives';
  coverColor: string;
  summary: string;
  content: string;
  floor: FloorLevel;
  wing: 'Left' | 'Right' | 'Center Bridge' | 'Mezzanine';
}

export interface InteractiveShelf {
  id: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  category: string;
  floor: FloorLevel;
  wing: string;
  books: Book[];
}

export interface PlayerState {
  position: [number, number, number];
  rotationY: number;
  currentFloor: FloorLevel;
  isMoving: boolean;
  isSprinting: boolean;
  isGrounded: boolean;
  activeInteraction: InteractiveShelf | null;
}

export interface AudioSettings {
  masterVolume: number;
  ambientVolume: number;
  sfxVolume: number;
  muted: boolean;
}

export interface GraphicsSettings {
  shadows: boolean;
  particles: boolean;
  bloom: boolean;
  highQuality: boolean;
}
