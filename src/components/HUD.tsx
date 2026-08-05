import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePlayerStore } from '../store/usePlayerStore';
import { useCharacterStore } from '../store/useCharacterStore';
import { useLibraryStore } from '../store/useLibraryStore';
import {
  Compass,
  Volume2,
  VolumeX,
  User,
  Sliders,
  X,
  Layers,
} from 'lucide-react';

export const HUD: React.FC = () => {
  const {
    playerFloor,
    playerPosition,
    activeInteraction,
    audio,
    toggleMute,
    setAudioSettings,
    graphics,
    setGraphicsSettings,
    setScreen,
    setShowLearnModal,
  } = usePlayerStore();

  const avatarConfig = useCharacterStore((s) => s.avatarConfig);
  const { shelves, setActiveBook, setActiveShelf, resetAll } = useLibraryStore();

  const [showSettings, setShowSettings] = useState(false);
  const [showMinimapModal, setShowMinimapModal] = useState(false);

  // Floor titles mapping
  const FLOOR_NAMES: Record<number, string> = {
    1: 'FLOOR 01 — LOBBY & WINGS',
    2: 'FLOOR 02 — MEZZANINE & BRIDGE',
    3: 'FLOOR 03 — HIGH ARCHIVES',
  };

  const handleOpenActiveInteraction = () => {
    if (activeInteraction && activeInteraction.books.length > 0) {
      if (activeInteraction.books.length === 1) {
        setActiveBook(activeInteraction.books[0]);
      } else {
        setActiveShelf(activeInteraction);
      }
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-30 font-sans select-none flex flex-col justify-between p-4 sm:p-8">
      {/* ================= TOP HUD BAR ================= */}
      <div className="flex justify-between items-start gap-4">
        {/* Left: Virtual Archive Brand & Status */}
        <div className="flex items-center space-x-4 pointer-events-auto">
          <div className="w-11 h-11 rounded-full border border-[#d4af37]/40 bg-black/50 backdrop-blur-md flex items-center justify-center shadow-[0_0_15px_rgba(255,78,0,0.15)]">
            <div className="w-2.5 h-2.5 bg-[#ff4e00] rounded-full animate-pulse shadow-[0_0_10px_#ff4e00]" />
          </div>
          <div>
            <h1 className="text-[10px] font-mono font-bold tracking-[0.25em] uppercase text-[#d4af37]/80 flex items-center gap-1.5">
              <span>VIRTUAL ARCHIVE</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#ff4e00]/20 text-[#ff4e00] border border-[#ff4e00]/40">v1.0.4</span>
            </h1>
            <p className="text-lg font-serif italic text-amber-100/95 tracking-wide">
              The Burning Atrium
            </p>
          </div>
        </div>

        {/* Right: Location & Signal Pill + Quick Controls */}
        <div className="flex items-center space-x-3 pointer-events-auto">
          {/* Location & Latency Status Box */}
          <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-3 px-4 rounded-xl flex items-center space-x-4 shadow-2xl">
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-wider text-white/40 font-mono">Current Location</p>
              <p className="text-xs font-mono font-bold text-[#d4af37] tracking-wider">
                {FLOOR_NAMES[playerFloor] || `FLOOR 0${playerFloor}`}
              </p>
            </div>
            <div className="h-7 w-px bg-white/10" />
            <div className="flex flex-col items-end">
              <div className="flex space-x-1 mb-1">
                <div className="w-3.5 h-1 bg-[#ff4e00] rounded-sm" />
                <div className="w-3.5 h-1 bg-[#ff4e00] rounded-sm" />
                <div className="w-3.5 h-1 bg-white/20 rounded-sm" />
              </div>
              <p className="text-[9px] uppercase font-mono tracking-wider text-white/40">Latency: 24ms</p>
            </div>
          </div>

          {/* Sound Mute Button */}
          <button
            onClick={toggleMute}
            className="p-2.5 rounded-xl bg-black/60 hover:bg-black/80 text-amber-200 border border-white/10 backdrop-blur-xl shadow-lg transition-transform active:scale-95 cursor-pointer hover:border-[#d4af37]/50"
            title="Toggle Ambient Audio"
          >
            {audio.muted ? (
              <VolumeX className="w-4 h-4 text-red-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#d4af37]" />
            )}
          </button>

          {/* Settings Button */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2.5 rounded-xl bg-black/60 hover:bg-black/80 text-amber-200 border border-white/10 backdrop-blur-xl shadow-lg transition-transform active:scale-95 cursor-pointer hover:border-[#d4af37]/50"
            title="Graphics & Sound Settings"
          >
            <Sliders className="w-4 h-4 text-[#d4af37]" />
          </button>

          {/* Avatar Portal */}
          <button
            onClick={() => setScreen('creator')}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#3a1510] to-black hover:from-[#582018] border border-[#d4af37]/40 text-[#d4af37] backdrop-blur-xl shadow-lg transition-all hover:scale-105 cursor-pointer text-xs font-semibold"
          >
            <User className="w-4 h-4 text-[#ff4e00]" />
            <span className="hidden sm:inline font-mono text-[11px]">AVATAR PORTAL</span>
          </button>
        </div>
      </div>

      {/* ================= LEFT RAIL: KEY COMMANDS ================= */}
      <div className="absolute top-1/2 left-6 -translate-y-1/2 flex flex-col space-y-5 pointer-events-auto">
        <div
          onClick={() => setShowSettings(true)}
          className="flex flex-col items-center opacity-50 hover:opacity-100 transition-opacity cursor-pointer group"
        >
          <div className="w-9 h-9 border border-white/30 group-hover:border-[#d4af37] bg-black/40 backdrop-blur-md rounded-xl flex items-center justify-center text-xs text-white font-mono shadow-md">
            ESC
          </div>
          <span className="text-[8px] uppercase tracking-wider font-mono mt-1 text-white/60">Pause</span>
        </div>

        <div
          onClick={() => setShowMinimapModal(true)}
          className="flex flex-col items-center opacity-60 hover:opacity-100 transition-opacity cursor-pointer group"
        >
          <div className="w-9 h-9 border border-[#ff4e00]/40 group-hover:border-[#ff4e00] bg-black/40 backdrop-blur-md rounded-xl flex items-center justify-center text-xs text-[#ff4e00] font-mono font-bold shadow-[0_0_10px_rgba(255,78,0,0.2)]">
            M
          </div>
          <span className="text-[8px] uppercase tracking-wider font-mono mt-1 text-white/60">Map</span>
        </div>

        <div
          onClick={handleOpenActiveInteraction}
          className={`flex flex-col items-center transition-all ${activeInteraction ? 'opacity-100 scale-110' : 'opacity-40 hover:opacity-100'
            }`}
        >
          <div className="w-9 h-9 border border-[#d4af37]/60 bg-[#d4af37]/10 backdrop-blur-md rounded-xl flex items-center justify-center text-xs text-[#d4af37] font-mono font-bold shadow-md">
            E
          </div>
          <span className="text-[8px] uppercase tracking-wider font-mono mt-1 text-[#d4af37]">Inspect</span>
        </div>

        <div
          onClick={() => setShowLearnModal(true)}
          className="flex flex-col items-center opacity-60 hover:opacity-100 transition-opacity cursor-pointer group"
        >
          <div className="w-9 h-9 border border-amber-500/40 group-hover:border-amber-400 bg-black/40 backdrop-blur-md rounded-xl flex items-center justify-center text-xs text-[#d4af37] font-mono font-bold shadow-[0_0_10px_rgba(245,158,11,0.2)]">
            L
          </div>
          <span className="text-[8px] uppercase tracking-wider font-mono mt-1 text-white/60">Learn</span>
        </div>
      </div>

      {/* ================= RIGHT RAIL: VERTICAL FLOORS ================= */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col space-y-3 items-center pointer-events-auto">
        <div className="text-[9px] uppercase font-mono text-white/40 tracking-widest mb-2 [writing-mode:vertical-rl] rotate-180">
          Vertical Level
        </div>
        <div className="w-0.5 h-6 rounded-full bg-white/10" />

        {[3, 2, 1].map((lvl) => {
          const isActive = playerFloor === lvl;
          return (
            <div
              key={lvl}
              className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold transition-all cursor-pointer ${isActive
                  ? 'bg-[#ff4e00] text-black border border-[#ff4e00] shadow-[0_0_18px_#ff4e00] scale-110'
                  : 'border border-white/20 text-white/40 hover:border-white/50 hover:text-white'
                }`}
            >
              <span className="text-[10px]">0{lvl}</span>
            </div>
          );
        })}

        <div className="w-0.5 h-6 rounded-full bg-white/10" />
      </div>

      {/* ================= CENTRAL RETICLE & INTERACTION PROMPT ================= */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Subtle Reticle Crosshair */}
        <div className="w-6 h-6 border border-white/20 rounded-full flex items-center justify-center opacity-60">
          <div className="w-1 h-1 bg-[#ff4e00] rounded-full shadow-[0_0_6px_#ff4e00]" />
        </div>

        {/* Dynamic Interactive Prompt (E) */}
        <AnimatePresence>
          {activeInteraction && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              onClick={handleOpenActiveInteraction}
              className="absolute bottom-28 pointer-events-auto cursor-pointer bg-black/85 backdrop-blur-xl border border-[#d4af37]/60 px-6 py-3.5 rounded-full flex items-center space-x-4 shadow-[0_0_35px_rgba(255,78,0,0.3)] hover:scale-105 transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#d4af37] text-black flex items-center justify-center font-mono font-black text-base shadow-md group-hover:bg-[#ff4e00] group-hover:text-white transition-colors">
                E
              </div>
              <div className="text-left">
                <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#d4af37]">
                  {activeInteraction.category || 'Archive Stack'}
                </p>
                <p className="text-sm font-serif font-semibold text-amber-100 group-hover:text-white">
                  {activeInteraction.title}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ================= BOTTOM HUD BAR: AVATAR CARD & TACTICAL MINIMAP ================= */}
      <div className="flex justify-between items-end gap-4">
        {/* Bottom Left: Linked Avatar Status */}
        <div className="pointer-events-auto flex items-center space-x-4 bg-black/50 backdrop-blur-xl p-3 px-4 rounded-2xl border border-white/10 shadow-2xl">
          <div className="relative">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-[#3a1510] to-[#1a1a1a] border border-[#d4af37]/30 overflow-hidden flex items-center justify-center">
              <User className="w-8 h-8 text-[#d4af37]" />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-[#ff4e00] text-[8px] px-1.5 py-0.5 rounded text-black font-black uppercase tracking-tighter">
              Live
            </div>
          </div>
          <div>
            <p className="text-[9px] font-mono text-white/50 uppercase tracking-wider">Avatar Linked</p>
            <h3 className="text-sm font-serif font-bold text-amber-100">
              {avatarConfig.isReadyPlayerMe ? 'RPM Scholar' : 'Library Archivist'}
            </h3>
            <div className="flex items-center space-x-2 mt-1">
              <div className="w-28 h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="w-3/4 h-full bg-gradient-to-r from-[#d4af37] to-[#ff4e00]" />
              </div>
              <span className="text-[9px] font-mono text-amber-400/80">3D ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Bottom Center: Audio Visualizer Waves */}
        <div className="hidden sm:flex items-end space-x-1 mb-2 opacity-70">
          <div className="w-1 h-2 bg-white/30 rounded-full" />
          <div className="w-1 h-4 bg-white/40 rounded-full" />
          <div className="w-1 h-3 bg-white/30 rounded-full" />
          <div className="w-1 h-6 bg-[#d4af37] rounded-full" />
          <div className="w-1 h-8 bg-[#ff4e00] rounded-full shadow-[0_0_10px_#ff4e00]" />
          <div className="w-1 h-5 bg-[#d4af37] rounded-full" />
          <div className="w-1 h-2 bg-white/30 rounded-full" />
          <div className="w-1 h-4 bg-white/40 rounded-full" />
        </div>

        {/* Bottom Right: Tactical Minimap (Burning Hall Style) */}
        <div
          onClick={() => setShowMinimapModal(true)}
          className="pointer-events-auto cursor-pointer w-44 h-44 bg-black/70 backdrop-blur-xl border border-white/15 rounded-2xl p-2.5 relative overflow-hidden shadow-2xl hover:border-[#d4af37]/60 transition-all hover:scale-105 group"
        >
          {/* Tactical Floor Grid Overlay */}
          <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 opacity-10 pointer-events-none">
            <div className="border-r border-b border-white" />
            <div className="border-r border-b border-white" />
            <div className="border-r border-b border-white" />
            <div className="border-b border-white" />
          </div>

          {/* Symmetrical Layout Map */}
          <div className="absolute inset-3 border border-white/20 rounded-lg bg-black/40 overflow-hidden">
            {/* Left Wing */}
            <div className="absolute left-0 top-1/6 w-1/3 h-2/3 border-r border-white/20 bg-white/5" />
            {/* Right Wing */}
            <div className="absolute right-0 top-1/6 w-1/3 h-2/3 border-l border-white/20 bg-white/5" />
            {/* Central Bridge */}
            <div className="absolute left-1/3 top-[42%] w-1/3 h-[16%] bg-[#ff4e00]/30 border-y border-[#ff4e00]/60" />

            {/* Interactive Shelves dots */}
            {shelves.map((shelf) => (
              <div
                key={shelf.id}
                className="absolute w-1.5 h-1.5 rounded-full bg-[#d4af37]"
                style={{
                  left: `${50 + (shelf.position[0] / 24) * 38}%`,
                  top: `${50 + (shelf.position[2] / 24) * 38}%`,
                }}
              />
            ))}

            {/* Player Dot with Glow */}
            <div
              className="absolute w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_12px_#ff4e00] border border-[#ff4e00] -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${Math.max(10, Math.min(90, 50 + (playerPosition[0] / 24) * 38))}%`,
                top: `${Math.max(10, Math.min(90, 50 + (playerPosition[2] / 24) * 38))}%`,
              }}
            />
          </div>

          <p className="absolute bottom-1.5 right-2.5 text-[9px] font-mono text-white/50 uppercase tracking-wider group-hover:text-[#d4af37]">
            TACTICAL MAP
          </p>
        </div>
      </div>

      {/* ================= SETTINGS DRAWER MODAL ================= */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#0a0502] border border-[#d4af37]/40 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5 text-amber-100"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#d4af37]" />
                  <h3 className="text-lg font-serif font-bold text-amber-100">
                    Engine & Atmosphere Settings
                  </h3>
                </div>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-amber-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Volume sliders */}
              <div className="space-y-3">
                <label className="text-xs font-mono font-semibold text-[#d4af37] uppercase block">
                  Master Ambient Volume
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={audio.ambientVolume}
                  onChange={(e) =>
                    setAudioSettings({ ambientVolume: parseFloat(e.target.value) })
                  }
                  className="w-full accent-[#ff4e00] cursor-pointer"
                />
              </div>

              {/* Graphics Toggles */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <label className="text-xs font-mono font-semibold text-[#d4af37] uppercase block">
                  Graphics Quality & Effects
                </label>

                <div className="flex items-center justify-between text-xs">
                  <span>Floating Embers & Smoke Particles</span>
                  <input
                    type="checkbox"
                    checked={graphics.particles}
                    onChange={(e) =>
                      setGraphicsSettings({ particles: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#ff4e00] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span>Dynamic Lighting Shadows</span>
                  <input
                    type="checkbox"
                    checked={graphics.shadows}
                    onChange={(e) =>
                      setGraphicsSettings({ shadows: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#ff4e00] cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span>Bloom & Tone Mapping</span>
                  <input
                    type="checkbox"
                    checked={graphics.bloom}
                    onChange={(e) =>
                      setGraphicsSettings({ bloom: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#ff4e00] cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Are you sure you want to reset all custom synthesized books?")) {
                      resetAll();
                      alert("Library reset to default content.");
                    }
                  }}
                  className="w-1/3 py-2.5 bg-red-950/60 hover:bg-red-900/60 text-red-400 border border-red-800/40 rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors"
                >
                  Reset
                </button>
                <button
                  onClick={() => setShowSettings(false)}
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#d4af37] to-[#ff4e00] text-black font-bold rounded-xl cursor-pointer hover:opacity-90 transition-opacity"
                >
                  Save & Resume
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= EXPANDED MINIMAP MODAL ================= */}
      <AnimatePresence>
        {showMinimapModal && (
          <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#0a0502] border border-[#d4af37]/40 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 text-amber-100"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#d4af37]" />
                  <h3 className="text-lg font-serif font-bold text-amber-100">
                    Burning Hall Architectural Layout
                  </h3>
                </div>
                <button
                  onClick={() => setShowMinimapModal(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-amber-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Map Description */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-serif">
                <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-800/40">
                  <span className="font-bold text-[#d4af37] block">Floor 1</span>
                  <span className="text-[10px] text-slate-400">Borrowing Lobby</span>
                </div>
                <div className="p-2 rounded-lg bg-orange-950/40 border border-orange-800/40">
                  <span className="font-bold text-[#ff4e00] block">Floor 2</span>
                  <span className="text-[10px] text-slate-400">Atrium Bridge</span>
                </div>
                <div className="p-2 rounded-lg bg-purple-950/40 border border-purple-800/40">
                  <span className="font-bold text-purple-300 block">Floor 3</span>
                  <span className="text-[10px] text-slate-400">High Mezzanine</span>
                </div>
              </div>

              <div className="relative w-full h-64 bg-black/90 rounded-xl border border-white/10 overflow-hidden p-4 flex flex-col justify-between">
                <div className="text-[10px] font-mono text-white/40 text-center">
                  ▲ NORTH WINDOWS & SKYLIGHT
                </div>

                <div className="relative flex-1 my-2 border border-white/10 rounded-lg bg-black/60 p-2 flex items-center justify-between">
                  {/* Left Wing */}
                  <div className="w-1/3 h-full border border-white/10 rounded bg-white/5 p-2 flex flex-col justify-between text-[10px]">
                    <span className="font-bold text-[#d4af37]">Fiction Wing</span>
                    <div className="w-full h-1 bg-[#d4af37]/40 rounded" />
                    <span className="text-[9px] text-slate-400">Stairs ↑</span>
                  </div>

                  {/* Central Bridge Atrium */}
                  <div className="w-1/4 h-full border-2 border-dashed border-[#ff4e00]/60 rounded bg-[#ff4e00]/20 p-2 flex flex-col items-center justify-center text-center text-[10px]">
                    <span className="font-bold text-amber-100">Central Bridge</span>
                    <span className="text-[9px] text-[#ff4e00]">Void Below</span>
                  </div>

                  {/* Right Wing */}
                  <div className="w-1/3 h-full border border-white/10 rounded bg-white/5 p-2 flex flex-col justify-between text-[10px] text-right">
                    <span className="font-bold text-[#d4af37]">Reference Wing</span>
                    <div className="w-full h-1 bg-[#d4af37]/40 rounded" />
                    <span className="text-[9px] text-slate-400">Stairs ↑</span>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-white/40 text-center">
                  ▼ SOUTH ENTRANCE DOORS
                </div>
              </div>

              <button
                onClick={() => setShowMinimapModal(false)}
                className="w-full py-2 bg-gradient-to-r from-[#d4af37] to-[#ff4e00] text-black font-bold rounded-xl cursor-pointer"
              >
                Resume Walking
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

