import React, { useEffect } from 'react';
import { useProgress } from '@react-three/drei';
import { usePlayerStore } from '../store/usePlayerStore';
import { BookOpen, Compass, Sparkles } from 'lucide-react';

export const LoadingScreen: React.FC = () => {
  const { progress, active, loaded, total } = useProgress();
  const setScreen = usePlayerStore((s) => s.setScreen);

  // Transition to scene when assets are ready or after short timeout if progress is 100
  useEffect(() => {
    if (progress >= 100 || !active) {
      const timer = setTimeout(() => {
        setScreen('scene');
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [progress, active, setScreen]);

  // Resilient fallback: auto-transition after 5 seconds if assets hang (e.g. readyplayer.me DNS resolution errors)
  useEffect(() => {
    const backupTimer = setTimeout(() => {
      setScreen('scene');
    }, 5000);
    return () => clearTimeout(backupTimer);
  }, [setScreen]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0502] text-amber-100 flex flex-col items-center justify-center p-6 font-sans select-none">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#3a1510_0%,transparent_70%)] opacity-40 pointer-events-none" />

      <div className="relative z-10 max-w-md w-full bg-black/80 border border-[#d4af37]/40 rounded-2xl p-8 backdrop-blur-xl shadow-[0_0_50px_rgba(255,78,0,0.25)] flex flex-col items-center text-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3a1510] to-black flex items-center justify-center text-[#d4af37] shadow-xl border border-[#d4af37]/50">
            <BookOpen className="w-8 h-8 text-[#ff4e00] animate-pulse" />
          </div>
          <Sparkles className="w-5 h-5 text-[#d4af37] absolute -top-1 -right-1 animate-spin" style={{ animationDuration: '4s' }} />
        </div>

        <div>
          <h2 className="text-2xl font-serif italic font-bold text-amber-100 mb-1">
            Constructing Virtual Archive
          </h2>
          <p className="text-xs font-mono text-[#d4af37]/80">
            Burning Hall Atrium • Spatial Shaders • Ambient Embers
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs font-mono text-[#d4af37]">
            <span>LOADING 3D WORLD</span>
            <span className="font-bold text-[#ff4e00]">{Math.round(progress)}%</span>
          </div>

          <div className="w-full h-3 bg-black rounded-full border border-white/10 overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#d4af37] to-[#ff4e00] rounded-full transition-all duration-300 shadow-[0_0_10px_#ff4e00]"
              style={{ width: `${Math.max(5, progress)}%` }}
            />
          </div>

          <div className="text-[10px] text-white/40 font-mono">
            Loaded {loaded} of {total || 12} 3D Meshes & Shaders
          </div>
        </div>

        {/* Tips Box */}
        <div className="w-full p-3.5 bg-black/60 rounded-xl border border-white/10 text-xs text-amber-100/80 flex items-center gap-3 text-left">
          <Compass className="w-5 h-5 text-[#ff4e00] shrink-0" />
          <p className="text-[11px] leading-relaxed font-sans">
            <strong className="text-[#d4af37]">Exploration Tip:</strong> Cross the 2nd Floor Central Bridge to travel between the Left Fiction and Right Non-Fiction wings.
          </p>
        </div>

        {/* Quick Skip button */}
        <button
          onClick={() => setScreen('scene')}
          className="text-xs font-mono text-[#d4af37]/70 hover:text-[#d4af37] underline decoration-[#ff4e00]/40 cursor-pointer pt-2"
        >
          Skip Waiting & Enter Immediately
        </button>
      </div>
    </div>
  );
};
