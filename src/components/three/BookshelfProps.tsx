import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useLibraryStore } from '../../store/useLibraryStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { RigidBody, CuboidCollider } from '@react-three/rapier';

interface ShelfProps {
  shelfId: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  category: string;
}

const SingleBookshelfMesh: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  highlighted?: boolean;
}> = ({ position, rotation = [0, 0, 0], highlighted = false }) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Main Outer Mahogany Cabinet Frame */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 3, 0.8]} />
        <meshStandardMaterial
          color={highlighted ? '#7c2d12' : '#451a03'}
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>

      {/* Decorative Golden Top Crown Cornice */}
      <mesh position={[0, 3.05, 0]} castShadow>
        <boxGeometry args={[3.2, 0.15, 0.9]} />
        <meshStandardMaterial color="#9a3412" roughness={0.3} />
      </mesh>

      {/* Internal Shelf Dividers (Horizontal shelves) */}
      {[-0.5, 0.2, 0.9, 1.6, 2.3].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <boxGeometry args={[2.8, 0.08, 0.72]} />
          <meshStandardMaterial color="#292524" roughness={0.6} />
        </mesh>
      ))}

      {/* Rows of Book Spines */}
      {[-0.4, 0.3, 1.0, 1.7].map((rowY, rowIdx) => (
        <group key={rowIdx} position={[0, rowY + 0.25, 0]}>
          {Array.from({ length: 14 }).map((_, bookIdx) => {
            const x = -1.2 + bookIdx * 0.18;
            const colors = ['#991b1b', '#1e3a8a', '#065f46', '#701a75', '#854d0e', '#334155'];
            const color = colors[(rowIdx + bookIdx * 3) % colors.length];
            const height = 0.38 + (bookIdx % 3) * 0.04;

            return (
              <mesh key={bookIdx} position={[x, height / 2, 0.05]} castShadow>
                <boxGeometry args={[0.15, height, 0.5]} />
                <meshStandardMaterial color={color} roughness={0.5} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Interactive Subtle Glow Outline when near */}
      {highlighted && (
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[3.1, 3.1, 0.9]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.25}
            side={THREE.BackSide}
          />
        </mesh>
      )}
    </group>
  );
};

export const BookshelfProps: React.FC = () => {
  const { shelves } = useLibraryStore();
  const { playerPosition, activeInteraction, setActiveInteraction } = usePlayerStore();

  // Proximity check on frame render loop
  useFrame(() => {
    let closestShelf = null;
    let minDistance = 3.2; // 3.2 meter interaction radius

    shelves.forEach((shelf) => {
      const dx = playerPosition[0] - shelf.position[0];
      const dy = playerPosition[1] - shelf.position[1];
      const dz = playerPosition[2] - shelf.position[2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < minDistance) {
        minDistance = dist;
        closestShelf = shelf;
      }
    });

    if (closestShelf !== activeInteraction) {
      setActiveInteraction(closestShelf);
    }
  });

  return (
    <group>
      {/* Render all interactive shelves defined in store */}
      {shelves.map((shelf) => {
        const isNear = activeInteraction?.id === shelf.id;
        return (
          <RigidBody key={shelf.id} type="fixed" colliders="cuboid">
            <SingleBookshelfMesh
              position={shelf.position}
              rotation={shelf.rotation}
              highlighted={isNear}
            />
          </RigidBody>
        );
      })}

      {/* Decorative Ground Floor Reading Tables & Leather Armchairs */}
      {[-6, 6].map((x, i) => (
        <group key={i}>
          {/* Table */}
          <RigidBody type="fixed" colliders="cuboid" position={[x, 0.45, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.9, 1.4]} />
              <meshStandardMaterial color="#451a03" roughness={0.3} />
            </mesh>
            {/* Table Brass Reading Lamp */}
            <mesh position={[0, 0.7, 0]}>
              <cylinderGeometry args={[0.15, 0.25, 0.4, 12]} />
              <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.2} />
            </mesh>
            <pointLight position={[0, 0.8, 0]} color="#fbbf24" intensity={1.5} distance={4} />
          </RigidBody>

          {/* Leather Armchairs */}
          {[-1.2, 1.2].map((offsetZ, j) => (
            <RigidBody key={j} type="fixed" colliders="cuboid" position={[x, 0.4, offsetZ]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.9, 0.8, 0.9]} />
                <meshStandardMaterial color="#7f1d1d" roughness={0.6} />
              </mesh>
            </RigidBody>
          ))}
        </group>
      ))}

      {/* Floor 2 Mezzanine Reading Desks */}
      {[-8, 8].map((x, i) => (
        <RigidBody key={i} type="fixed" colliders="cuboid" position={[x, 5.0, -4]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3, 0.8, 1]} />
            <meshStandardMaterial color="#292524" roughness={0.4} />
          </mesh>
          <pointLight position={[0, 0.7, 0]} color="#fef08a" intensity={1.2} distance={3} />
        </RigidBody>
      ))}
    </group>
  );
};
