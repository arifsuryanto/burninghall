import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useCharacterStore, PRESET_AVATARS } from '../store/useCharacterStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { Sparkles, UserCheck, Play, RotateCcw, ShieldAlert, ArrowRight, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

export const CharacterCreator: React.FC = () => {
  const { avatarConfig, setAvatarUrl, setPreset } = useCharacterStore();
  const setScreen = usePlayerStore((s) => s.setScreen);
  const [loadingIframe, setLoadingIframe] = useState(true);
  const [iframeError, setIframeError] = useState(false);
  const [activeSubdomain, setActiveSubdomain] = useState('demo');
  const [probeStatus, setProbeStatus] = useState<'checking' | 'ready' | 'offline'>('checking');

  const checkConnectivity = () => {
    setProbeStatus('checking');
    setIframeError(false);
    setLoadingIframe(true);

    const img = new Image();
    img.src = `https://readyplayer.me/favicon.ico?t=${Date.now()}`;
    let resolved = false;

    img.onload = () => {
      if (resolved) return;
      resolved = true;
      setProbeStatus('ready');
      setIframeError(false);
      setLoadingIframe(true);
    };

    img.onerror = () => {
      if (resolved) return;
      resolved = true;
      setProbeStatus('offline');
      setIframeError(true);
      setLoadingIframe(false);
    };

    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        setProbeStatus('offline');
        setIframeError(true);
        setLoadingIframe(false);
      }
    }, 4500); // 4.5s probe timeout
  };

  useEffect(() => {
    checkConnectivity();
  }, []);

  // Ready Player Me postMessage listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        let data = event.data;
        if (typeof data === 'string') {
          data = JSON.parse(data);
        }

        if (data?.source === 'readyplayerme') {
          if (data.eventName === 'v1.frame.ready') {
            setLoadingIframe(false);
          }

          if (data.eventName === 'v1.avatar.exported') {
            const glbUrl = data.data.url;
            if (glbUrl) {
              setAvatarUrl(glbUrl);
              toast.success('Custom Avatar Exported Successfully!', {
                description: 'Ready Player Me GLB loaded into memory.',
              });
            }
          }
        }
      } catch (err) {
        // Non-JSON message, ignore safely
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [setAvatarUrl]);

  // Resilient iframe timeout fallback for active creators
  useEffect(() => {
    let timer: any;
    if (loadingIframe && probeStatus === 'ready') {
      timer = setTimeout(() => {
        setIframeError(true);
        setLoadingIframe(false);
        toast.error('Connect to Ready Player Studio timed out.', {
          duration: 5000,
        });
      }, 7000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loadingIframe, probeStatus]);

  const handleSelectPreset = (preset: typeof PRESET_AVATARS[0]) => {
    setPreset(preset.id, preset.url);
    toast.success(`Selected ${preset.name}`);
  };

  const handleStartExploring = () => {
    toast.info('Entering Burning Hall 3D Library...');
    setScreen('loading');
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-amber-50 flex flex-col font-sans overflow-hidden">
      {/* Background Decorative Ambient Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#78350f_0%,transparent_50%)] opacity-30 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,#451a03_0%,transparent_60%)] opacity-20 pointer-events-none" />

      {/* Header Bar */}
      <header className="relative z-10 border-b border-white/10 bg-[#0a0502]/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#3a1510] to-[#1a1a1a] border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] shadow-[0_0_15px_rgba(255,78,0,0.2)]">
            <BookOpen className="w-5 h-5 text-[#ff4e00]" />
          </div>
          <div>
            <h1 className="text-xl font-serif italic font-bold text-amber-100 tracking-wide flex items-center gap-2">
              <span>Virtual Library</span>
              <span className="text-[10px] font-mono non-italic not-italic px-2 py-0.5 rounded bg-[#ff4e00]/20 text-[#ff4e00] border border-[#ff4e00]/40 font-bold uppercase tracking-wider">
                Burning Hall
              </span>
            </h1>
            <p className="text-xs font-mono text-[#d4af37]/80">Ready Player Me Character Portal & 3-Tier Atrium</p>
          </div>
        </div>

        <button
          onClick={handleStartExploring}
          className="flex items-center gap-2 bg-gradient-to-r from-[#d4af37] to-[#ff4e00] text-black font-bold px-5 py-2.5 rounded-xl shadow-[0_0_20px_rgba(255,78,0,0.3)] border border-amber-300/40 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span>Enter Library Scene</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      {/* Main Grid: Left RPM Avatar Configurator, Right Avatar Preview & Presets */}
      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-7xl mx-auto w-full">
        {/* Left Column: Ready Player Me Creator iframe */}
        <div className="lg:col-span-8 flex flex-col bg-slate-900/60 border border-amber-900/40 rounded-2xl p-4 backdrop-blur-md shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-3 px-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-serif font-semibold text-amber-200">
                Ready Player Me 3D Avatar Generator
              </h2>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-700/50 text-amber-300">
              Interactive 3D Rig
            </span>
          </div>

          <div className="relative flex-1 min-h-[500px] w-full bg-slate-950/80 rounded-xl border border-slate-800 overflow-hidden">
            {probeStatus === 'checking' && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/95 text-amber-200 gap-3 animate-pulse">
                <div className="w-10 h-10 border-4 border-amber-500/30 border-t-amber-400 rounded-full animate-spin" />
                <p className="text-sm font-mono font-medium">Probing Ready Player Me connection...</p>
              </div>
            )}

            {probeStatus === 'ready' && loadingIframe && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/90 text-amber-200 gap-3">
                <div className="w-10 h-10 border-4 border-amber-500/30 border-t-amber-400 rounded-full animate-spin" />
                <p className="text-sm font-medium">Loading Ready Player Me Studio...</p>
              </div>
            )}

            {iframeError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-900">
                <ShieldAlert className="w-12 h-12 text-amber-500 mb-3" />
                <h3 className="text-lg font-bold text-amber-200 mb-1">
                  Ready Player Me Offline
                </h3>
                <p className="text-xs text-amber-300/70 max-w-md mb-4">
                  demo.readyplayer.me is not reachable. Using offline preset characters or fallback avatar rig. You can still customize your path in Burning Hall!
                </p>
                <button
                  onClick={checkConnectivity}
                  className="px-4 py-2 bg-amber-700 hover:bg-amber-600 border border-amber-500/30 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-4 h-4" /> Retry Connection
                </button>
              </div>
            ) : (
              probeStatus === 'ready' && (
                <iframe
                  title="Ready Player Me Avatar Creator"
                  src={`https://${activeSubdomain}.readyplayer.me/avatar?frameApi&clearCache`}
                  className="w-full h-full border-none"
                  allow="camera *; microphone *; accelerometer; gyroscope; magnetometer"
                  onLoad={() => setLoadingIframe(false)}
                  onError={() => {
                    setIframeError(true);
                    setLoadingIframe(false);
                  }}
                />
              )
            )}
          </div>
        </div>

        {/* Right Column: Presets & Active Config */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Active Avatar Summary Box */}
          <div className="bg-slate-900/60 border border-amber-900/40 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col gap-3">
            <h3 className="text-sm font-serif font-bold text-amber-300 tracking-wider uppercase flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              Active Avatar GLB Config
            </h3>

            <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 text-xs flex flex-col gap-1.5 font-mono text-amber-200/90 break-all">
              <div className="flex justify-between items-center text-slate-400 text-[10px]">
                <span>AVATAR SOURCE</span>
                <span className="text-amber-400 font-semibold">
                  {avatarConfig.isReadyPlayerMe ? 'Custom RPM Export' : 'Library Preset'}
                </span>
              </div>
              <p className="text-[11px] truncate text-slate-300">
                {avatarConfig.avatarUrl}
              </p>
            </div>

            <button
              onClick={handleStartExploring}
              className="w-full py-3 mt-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-950/60 flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>Launch 3D Burning Hall</span>
            </button>
          </div>

          {/* Quick Presets Section */}
          <div className="bg-slate-900/60 border border-amber-900/40 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col gap-4 flex-1">
            <div>
              <h3 className="text-sm font-serif font-bold text-amber-200">
                Or Select Library Character Preset
              </h3>
              <p className="text-xs text-amber-400/60">
                Ready-to-use 3D characters pre-configured for exploration
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {PRESET_AVATARS.map((preset) => {
                const isSelected = avatarConfig.presetId === preset.id;
                return (
                  <motion.button
                    key={preset.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${isSelected
                      ? 'bg-amber-950/60 border-amber-500 text-amber-100 shadow-md shadow-amber-950/50'
                      : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-slate-950 shadow-inner"
                        style={{ backgroundColor: preset.fallbackColor }}
                      >
                        {preset.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-xs font-bold">{preset.name}</div>
                        <div className="text-[10px] text-slate-400">Full Rigged 3D Avatar</div>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        Active
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="relative z-10 border-t border-amber-900/20 py-3 px-6 text-center text-xs text-amber-400/50 bg-slate-950/90">
        Burning Hall Layout Architecture • 3-Tier Open Atrium • Mixamo Animations • Spatial Audio & Embers
      </footer>
    </div>
  );
};
