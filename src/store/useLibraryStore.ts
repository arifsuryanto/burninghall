import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Book, InteractiveShelf } from '../types';

interface LibraryStore {
  books: Book[];
  shelves: InteractiveShelf[];
  activeBook: Book | null;
  activeShelf: InteractiveShelf | null;
  searchQuery: string;
  selectedCategory: string;
  setActiveBook: (book: Book | null) => void;
  setActiveShelf: (shelf: InteractiveShelf | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  addBook: (book: Book) => void;
  resetAll: () => void;
}

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'b1',
    title: 'Tactics of the Burning Hall',
    author: 'Archivist Point Blank',
    category: 'Tactical & History',
    coverColor: '#991b1b',
    summary: 'An architectural breakdown of the 3-floor grand hall, analyzing choke points, mezzanine sights, and staircase mobility.',
    content: `Chapter 1: The Symmetry of burning hall
The grand hall was erected with perfect bilateral symmetry across a 32-meter atrium. Ground floor combat relies on rapid rush corridors, while the central 2nd floor bridge commands both horizontal wings.

Chapter 2: Vertical Dominance
Sniper positions along the 3rd floor mezzanine quiet nooks grant line-of-sight over the lower atrium. However, staircases on the left and right wings remain crucial choke points for flankers.

Chapter 3: The Library Transformation
In peace time, the hall preserves ancient codices, golden leaf manuscripts, and scientific treatises. The heavy mahogany bookshelves serve as cover and historical vaults.`,
    floor: 1,
    wing: 'Center Bridge',
  },
  {
    id: 'b2',
    title: 'The Codex of Celestial Orbits',
    author: 'Elena Rostova',
    category: 'Science & Mystery',
    coverColor: '#1e3a8a',
    summary: 'A 17th-century treatise mapping planetary motions, optical lens crafting, and stellar navigation.',
    content: `Observation I: The Golden Quadrant
Using polished brass astrolabes from the upper mezzanine skylight observatory, the polar transit was mapped during the solstice of 1684.

Observation II: Refraction in Stained Glass
Light passing through cathedral-arched glass creates chromatic bands across the mahogany reading desks, illuminating hidden margin notes written in invisible iron gall ink.`,
    floor: 3,
    wing: 'Mezzanine',
  },
  {
    id: 'b3',
    title: 'Chronicles of the Grand Atrium',
    author: 'Lord Julian Vance',
    category: 'Fiction',
    coverColor: '#854d0e',
    summary: 'A mystery novel set within the echoing corridors of a 3-tier grand library during an autumn thunderstorm.',
    content: `Rain pattered against the high glass skylight high above the 3rd floor. Julian stood on the central bridge of Floor 2, looking down into the dim ground floor lobby where candlelight flickered against rows of ancient leather bindings.

Suddenly, a heavy leather volume crashed onto the marble floor below. Someone was lurking in the non-fiction wing...`,
    floor: 2,
    wing: 'Left',
  },
  {
    id: 'b4',
    title: 'Principles of Architectural Physics',
    author: 'Dr. Marcus Sterling',
    category: 'Non-Fiction',
    coverColor: '#065f46',
    summary: 'Study of vaulted ceilings, timber beam loads, spatial acoustics, and structural resonance in historic libraries.',
    content: `Section 4: Acoustic Reverberation in Open Atriums
A quiet whisper uttered on Floor 1 can travel along the parabolic curve of the timber skylight grid, reaching an observer on the Floor 3 balcony with crisp clarity.

Section 9: Load-bearing Columns
The double reinforced pillars flanking the central stairs distribute tens of thousands of pounds of book-laden weight safely across the foundation.`,
    floor: 1,
    wing: 'Right',
  },
  {
    id: 'b5',
    title: 'The Lost Cartography of Valoria',
    author: 'Aria Thorne',
    category: 'Special Archives',
    coverColor: '#701a75',
    summary: 'Rare maps detailing lost archipelagos, underground vault passes, and ancient trade routes.',
    content: `Map 12: The Iron Pass
Engraved on vellum leather, this map depicts secret passageways beneath the library hearth, once used to safeguard rare manuscripts during siege periods.`,
    floor: 3,
    wing: 'Mezzanine',
  },
];

export const INITIAL_SHELVES: InteractiveShelf[] = [
  {
    id: 'shelf-f1-left',
    position: [-8, 1, 4],
    rotation: [0, Math.PI / 2, 0],
    title: 'Fiction & Literature Collection',
    category: 'Fiction',
    floor: 1,
    wing: 'Left Wing (Floor 1)',
    books: [INITIAL_BOOKS[2]],
  },
  {
    id: 'shelf-f1-right',
    position: [8, 1, 4],
    rotation: [0, -Math.PI / 2, 0],
    title: 'Non-Fiction & Engineering Stack',
    category: 'Non-Fiction',
    floor: 1,
    wing: 'Right Wing (Floor 1)',
    books: [INITIAL_BOOKS[3]],
  },
  {
    id: 'shelf-f2-bridge',
    position: [0, 5.5, 0],
    rotation: [0, 0, 0],
    title: 'Tactical History & Archives Counter',
    category: 'Tactical & History',
    floor: 2,
    wing: 'Central Bridge (Floor 2)',
    books: [INITIAL_BOOKS[0]],
  },
  {
    id: 'shelf-f3-mezzanine-left',
    position: [-10, 10, -6],
    rotation: [0, 0, 0],
    title: 'Celestial Studies & Science Vault',
    category: 'Science & Mystery',
    floor: 3,
    wing: 'Mezzanine Nook (Floor 3)',
    books: [INITIAL_BOOKS[1]],
  },
  {
    id: 'shelf-f3-mezzanine-right',
    position: [10, 10, -6],
    rotation: [0, 0, 0],
    title: 'Special Archives & Rare Cartography',
    category: 'Special Archives',
    floor: 3,
    wing: 'Mezzanine Nook (Floor 3)',
    books: [INITIAL_BOOKS[4]],
  },
];

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set) => ({
      books: INITIAL_BOOKS,
      shelves: INITIAL_SHELVES,
      activeBook: null,
      activeShelf: null,
      searchQuery: '',
      selectedCategory: 'All',
      setActiveBook: (book) => set({ activeBook: book }),
      setActiveShelf: (shelf) => set({ activeShelf: shelf }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      addBook: (newBook: Book) =>
        set((state) => {
          const updatedBooks = [...state.books, newBook];
          const updatedShelves = state.shelves.map((shelf) => {
            if (shelf.category === newBook.category) {
              const alreadyHas = shelf.books.some((b) => b.id === newBook.id);
              return {
                ...shelf,
                books: alreadyHas ? shelf.books : [...shelf.books, newBook],
              };
            }
            return shelf;
          });
          return {
            books: updatedBooks,
            shelves: updatedShelves,
          };
        }),
      resetAll: () =>
        set({
          books: INITIAL_BOOKS,
          shelves: INITIAL_SHELVES,
          activeBook: null,
          searchQuery: '',
          selectedCategory: 'All',
        }),
    }),
    {
      name: 'burning-hall-library-storage',
    }
  )
);
