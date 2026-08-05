import React from 'react';
import { usePlayerStore } from './store/usePlayerStore';
import { CharacterCreator } from './components/CharacterCreator';
import { LoadingScreen } from './components/LoadingScreen';
import { LibraryScene } from './components/three/LibraryScene';
import { HUD } from './components/HUD';
import { BookModal } from './components/BookModal';
import { ShelfModal } from './components/ShelfModal';
import { LearnModal } from './components/LearnModal';
import { Toaster } from 'sonner';

export default function App() {
  const screen = usePlayerStore((s) => s.screen);
  const { showLearnModal, setShowLearnModal } = usePlayerStore();

  // Keyboard shortcut listener to open the Learn Anything portal using 'L'
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'scene') return;

      // Prevent triggering shortcut if user is inputting text in form fields
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.code === 'KeyL') {
        e.preventDefault();
        setShowLearnModal(!showLearnModal);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [screen, showLearnModal, setShowLearnModal]);

  return (
    <div className="w-full h-screen overflow-hidden bg-slate-950 select-none">
      {/* Sonner Toast Notifications */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#0f172a',
            color: '#fef3c7',
            border: '1px solid #78350f',
            borderRadius: '0.75rem',
          },
        }}
      />

      {/* Screen Router */}
      {screen === 'creator' && <CharacterCreator />}

      {screen === 'loading' && <LoadingScreen />}

      {screen === 'scene' && (
        <div className="relative w-full h-full">
          <LibraryScene />
          <HUD />
          <BookModal />
          <ShelfModal />
          <LearnModal isOpen={showLearnModal} onClose={() => setShowLearnModal(false)} />
        </div>
      )}
    </div>
  );
}
