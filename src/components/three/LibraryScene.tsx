import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

import { usePlayerStore } from '../../store/usePlayerStore';
import { BurningHallArchitecture } from './BurningHallArchitecture';
import { BookshelfProps } from './BookshelfProps';
import { PlayerController } from './PlayerController';
import { EmbersParticles } from './EmbersParticles';
import { SpatialAudio } from './SpatialAudio';

// Flickering Hearth / Sconce Point Light Component
const FlickeringHearthLight: React.FC<{
  position: [number, number, number];
  color?: string;
  baseIntensity?: number;
}> = ({ position, color = '#f97316', baseIntensity = 3.5 }) => {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    if (!lightRef.current) return;
    const time = state.clock.getElapsedTime();
    // Warm organic flickering formula
    const flicker = Math.sin(time * 12) * 0.4 + Math.cos(time * 25) * 0.2 + Math.random() * 0.15;
    lightRef.current.intensity = Math.max(1, baseIntensity + flicker);
  });

  return (
    <pointLight
      ref={lightRef}
      position={position}
      color={color}
      intensity={baseIntensity}
      distance={14}
      castShadow
    />
  );
};

export const LibraryScene: React.FC = () => {
  const graphics = usePlayerStore((s) => s.graphics);

  return (
    <div className="relative w-full h-screen bg-slate-950">
      <SpatialAudio />

      <Canvas
        shadows={graphics.shadows}
        camera={{ position: [0, 4, 15], fov: 60 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        {/* Warm Cozy Fog */}
        <color attach="background" args={['#090d16']} />
        <fog attach="fog" args={['#090d16', 15, 45]} />

        {/* Dynamic Warm Ambient & Directional Sunbeams */}
        <ambientLight color="#fed7aa" intensity={0.8} />

        {/* Main Sunbeam from Skylight */}
        <directionalLight
          position={[10, 20, 10]}
          color="#fef08a"
          intensity={2.2}
          castShadow={graphics.shadows}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0001}
        />

        {/* Wall Sconces / Hearth Flickering Warm Lights along the Hall */}
        <FlickeringHearthLight position={[-12, 3, -12]} color="#ea580c" baseIntensity={4} />
        <FlickeringHearthLight position={[12, 3, -12]} color="#ea580c" baseIntensity={4} />
        <FlickeringHearthLight position={[-12, 8, 0]} color="#d97706" baseIntensity={3.5} />
        <FlickeringHearthLight position={[12, 8, 0]} color="#d97706" baseIntensity={3.5} />
        <FlickeringHearthLight position={[0, 6, 0]} color="#fbbf24" baseIntensity={4.5} />

        {/* Physics World for Collisions */}
        <Physics gravity={[0, -18, 0]}>
          <BurningHallArchitecture />
          <BookshelfProps />
          <PlayerController />
        </Physics>

        {/* Volumetric Embers & Light Shaft Particles */}
        <EmbersParticles />

        {/* Post-Processing Effects (Bloom & Vignette) */}
        {graphics.bloom && (
          <EffectComposer>
            <Bloom intensity={0.6} luminanceThreshold={0.4} luminanceSmoothing={0.9} />
            <Vignette eskil={false} offset={0.1} darkness={0.6} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
};
