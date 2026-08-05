import React, { useEffect, useRef } from 'react';
import { usePlayerStore } from '../../store/usePlayerStore';

export const SpatialAudio: React.FC = () => {
  const { audio, playerPosition, playerFloor } = usePlayerStore();
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // Initialize Web Audio API Synthesizer for warm ambient room hum & hearth ember crackle
  useEffect(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Master Ambient Gain Node
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(audio.muted ? 0 : audio.ambientVolume * 0.2, ctx.currentTime);
      masterGain.connect(ctx.destination);
      ambientGainRef.current = masterGain;

      // Deep Warm Library Resonant Drone Oscillator
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(110, ctx.currentTime); // A2 note

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(164.81, ctx.currentTime); // E3 note

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, ctx.currentTime);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(masterGain);

      osc1.start();
      osc2.start();

      return () => {
        try {
          osc1.stop();
          osc2.stop();
          ctx.close();
        } catch (e) {
          // cleanup safe
        }
      };
    } catch (err) {
      console.warn('Web Audio Context not initialized yet', err);
    }
  }, []);

  // Sync mute and volume state
  useEffect(() => {
    if (ambientGainRef.current && audioCtxRef.current) {
      const targetGain = audio.muted ? 0 : audio.ambientVolume * 0.15;
      ambientGainRef.current.gain.setTargetAtTime(
        targetGain,
        audioCtxRef.current.currentTime,
        0.1
      );
    }
  }, [audio.muted, audio.ambientVolume]);

  return null;
};
