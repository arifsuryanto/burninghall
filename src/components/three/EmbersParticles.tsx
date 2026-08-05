import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayerStore } from '../../store/usePlayerStore';

export const EmbersParticles: React.FC = () => {
  const graphics = usePlayerStore((s) => s.graphics);
  const count = graphics.particles ? 350 : 80;

  const pointsRef = useRef<THREE.Points>(null);

  // Generate random positions, sizes, and velocities for ember particles
  const [positions, scales, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const scl = new Float32Array(count);
    const spd = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Spread across the 32x24x15 atrium volume
      pos[i * 3] = (Math.random() - 0.5) * 36;
      pos[i * 3 + 1] = Math.random() * 15;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30;

      scl[i] = Math.random() * 0.15 + 0.05;

      spd[i * 3] = (Math.random() - 0.5) * 0.015;
      spd[i * 3 + 1] = Math.random() * 0.02 + 0.008; // upward draft float
      spd[i * 3 + 2] = (Math.random() - 0.5) * 0.015;
    }

    return [pos, scl, spd];
  }, [count]);

  // Animate floating embers upward with subtle turbulence draft
  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const positionsAttr = pointsRef.current.geometry.attributes.position;
    const array = positionsAttr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      array[i3] += speeds[i3] + Math.sin(Date.now() * 0.001 + i) * 0.003;
      array[i3 + 1] += speeds[i3 + 1];
      array[i3 + 2] += speeds[i3 + 2] + Math.cos(Date.now() * 0.001 + i) * 0.003;

      // Wrap back down when reaching high ceiling
      if (array[i3 + 1] > 15) {
        array[i3 + 1] = 0.5;
        array[i3] = (Math.random() - 0.5) * 36;
        array[i3 + 2] = (Math.random() - 0.5) * 30;
      }
    }

    positionsAttr.needsUpdate = true;
  });

  if (!graphics.particles) return null;

  return (
    <group>
      {/* Floating Glowing Ember Particles */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
          color="#f97316"
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Volumetric Sunbeams / Light Shafts beaming down from Skylight */}
      <mesh position={[0, 9, 0]} rotation={[0.4, 0, 0.2]}>
        <cylinderGeometry args={[2, 6, 12, 16, 1, true]} />
        <meshBasicMaterial
          color="#fef08a"
          transparent
          opacity={0.06}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-8, 8, -4]} rotation={[0.3, 0.4, -0.2]}>
        <cylinderGeometry args={[1.5, 5, 10, 16, 1, true]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={0.05}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
