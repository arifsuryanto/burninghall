import React from 'react';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';

export const BurningHallArchitecture: React.FC = () => {
  return (
    <group>
      {/* ========================================================================= */}
      {/* FLOOR 1: GRAND LOBBY GROUND LEVEL (Y = 0)                                */}
      {/* ========================================================================= */}
      <RigidBody type="fixed" colliders="cuboid">
        {/* Main Floor Tile Base (36m wide x 32m long) */}
        <mesh position={[0, -0.25, 0]} receiveShadow>
          <boxGeometry args={[36, 0.5, 32]} />
          <meshStandardMaterial
            color="#292524"
            roughness={0.4}
            metalness={0.1}
          />
        </mesh>
      </RigidBody>

      {/* Floor 1 Carpet Runners */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4, 28]} />
        <meshStandardMaterial
          color="#991b1b"
          roughness={0.8}
        />
      </mesh>

      {/* Main Outer Perimeter Walls (Ground to Roof = 16m high) */}
      <group>
        {/* Back Wall (North - featuring Cathedral Arched Windows) */}
        <RigidBody type="fixed" colliders="cuboid" position={[0, 8, -16]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[36, 16, 0.6]} />
            <meshStandardMaterial color="#44403c" roughness={0.7} />
          </mesh>
        </RigidBody>

        {/* Front Wall (South - Entrance Doors) */}
        <RigidBody type="fixed" colliders="cuboid" position={[0, 8, 16]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[36, 16, 0.6]} />
            <meshStandardMaterial color="#44403c" roughness={0.7} />
          </mesh>
        </RigidBody>

        {/* Left Outer Wall (West) */}
        <RigidBody type="fixed" colliders="cuboid" position={[-18, 8, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[0.6, 16, 32]} />
            <meshStandardMaterial color="#3f3f46" roughness={0.7} />
          </mesh>
        </RigidBody>

        {/* Right Outer Wall (East) */}
        <RigidBody type="fixed" colliders="cuboid" position={[18, 8, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[0.6, 16, 32]} />
            <meshStandardMaterial color="#3f3f46" roughness={0.7} />
          </mesh>
        </RigidBody>
      </group>

      {/* Grand Cathedral Windows (Back North Wall - Floor 2 to 3 height) */}
      {[-10, -3.3, 3.3, 10].map((x, i) => (
        <group key={i} position={[x, 7.5, -15.6]}>
          <mesh castShadow>
            <boxGeometry args={[3.2, 7, 0.3]} />
            <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.8} />
          </mesh>
          {/* Glowing Translucent Window Glass */}
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[2.8, 6.5]} />
            <meshBasicMaterial
              color="#fef08a"
              transparent
              opacity={0.4}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Floor 1 Heavy Load-Bearing Support Columns */}
      {[-9, 9].map((x, i) =>
        [-8, 0, 8].map((z, j) => (
          <RigidBody key={`${i}-${j}`} type="fixed" colliders="cuboid" position={[x, 4.5, z]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.4, 9, 1.4]} />
              <meshStandardMaterial color="#78350f" roughness={0.5} />
            </mesh>
            {/* Brass Base Ring */}
            <mesh position={[0, -4.2, 0]}>
              <boxGeometry args={[1.7, 0.6, 1.7]} />
              <meshStandardMaterial color="#b45309" metalness={0.7} roughness={0.3} />
            </mesh>
          </RigidBody>
        ))
      )}

      {/* ========================================================================= */}
      {/* FLOOR 2: CENTRAL ATRIUM BRIDGE & BALCONIES (Y = 4.5)                      */}
      {/* ========================================================================= */}
      <group>
        {/* Left Wing Balcony Floor (West) */}
        <RigidBody type="fixed" colliders="cuboid" position={[-13.5, 4.5, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[8.5, 0.4, 30]} />
            <meshStandardMaterial color="#451a03" roughness={0.5} />
          </mesh>
        </RigidBody>

        {/* Right Wing Balcony Floor (East) */}
        <RigidBody type="fixed" colliders="cuboid" position={[13.5, 4.5, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[8.5, 0.4, 30]} />
            <meshStandardMaterial color="#451a03" roughness={0.5} />
          </mesh>
        </RigidBody>

        {/* CENTRAL CONNECTING BRIDGE (Spans across the atrium void!) */}
        <RigidBody type="fixed" colliders="cuboid" position={[0, 4.5, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[18.5, 0.4, 4.5]} />
            <meshStandardMaterial color="#78350f" roughness={0.3} />
          </mesh>
        </RigidBody>

        {/* Bridge Carpet Runner */}
        <mesh position={[0, 4.72, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18.5, 2.5]} />
          <meshStandardMaterial
            color="#991b1b"
            roughness={0.8}
          />
        </mesh>

        {/* Floor 2 Balcony Guard Railings (Wood & Brass) */}
        {/* Bridge Railings (North and South edges of the bridge) */}
        {[-2.25, 2.25].map((z, i) => (
          <RigidBody key={i} type="fixed" colliders="cuboid" position={[0, 5.25, z]}>
            <mesh castShadow>
              <boxGeometry args={[18.5, 1.0, 0.15]} />
              <meshStandardMaterial color="#b45309" roughness={0.4} metalness={0.5} />
            </mesh>
          </RigidBody>
        ))}

        {/* Left/Right Inner Balcony Railings bordering the central void */}
        {[-9.25, 9.25].map((x, i) => (
          <group key={i}>
            <RigidBody type="fixed" colliders="cuboid" position={[x, 5.25, -7.5]}>
              <mesh castShadow>
                <boxGeometry args={[0.15, 1.0, 10.5]} />
                <meshStandardMaterial color="#b45309" roughness={0.4} metalness={0.5} />
              </mesh>
            </RigidBody>
            <RigidBody type="fixed" colliders="cuboid" position={[x, 5.25, 7.5]}>
              <mesh castShadow>
                <boxGeometry args={[0.15, 1.0, 10.5]} />
                <meshStandardMaterial color="#b45309" roughness={0.4} metalness={0.5} />
              </mesh>
            </RigidBody>
          </group>
        ))}
      </group>

      {/* ========================================================================= */}
      {/* FLOOR 3: UPPER MEZZANINE ARCHIVES (Y = 9.0)                              */}
      {/* ========================================================================= */}
      <group>
        {/* Floor 3 Left Balcony Walkway */}
        <RigidBody type="fixed" colliders="cuboid" position={[-14, 9.0, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[7.5, 0.4, 30]} />
            <meshStandardMaterial color="#292524" roughness={0.4} />
          </mesh>
        </RigidBody>

        {/* Floor 3 Right Balcony Walkway */}
        <RigidBody type="fixed" colliders="cuboid" position={[14, 9.0, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[7.5, 0.4, 30]} />
            <meshStandardMaterial color="#292524" roughness={0.4} />
          </mesh>
        </RigidBody>

        {/* Floor 3 North Quiet Mezzanine Bridge */}
        <RigidBody type="fixed" colliders="cuboid" position={[0, 9.0, -12]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[20.5, 0.4, 6]} />
            <meshStandardMaterial color="#451a03" roughness={0.4} />
          </mesh>
        </RigidBody>

        {/* Floor 3 Railings bordering the 3-story Atrium Void */}
        <RigidBody type="fixed" colliders="cuboid" position={[0, 9.75, -9]}>
          <mesh castShadow>
            <boxGeometry args={[20.5, 1.1, 0.15]} />
            <meshStandardMaterial color="#d97706" metalness={0.7} roughness={0.3} />
          </mesh>
        </RigidBody>
      </group>

      {/* ========================================================================= */}
      {/* STAIRCASES CONNECTING FLOORS 1 -> 2 AND FLOORS 2 -> 3                     */}
      {/* ========================================================================= */}
      <group>
        {/* Staircase Left Wing (Floor 1 -> Floor 2) */}
        <RigidBody type="fixed" colliders="cuboid" position={[-10.5, 2.25, 9]} rotation={[0.4, 0, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[3.5, 0.4, 11]} />
            <meshStandardMaterial color="#78350f" roughness={0.4} />
          </mesh>
        </RigidBody>

        {/* Staircase Right Wing (Floor 1 -> Floor 2) */}
        <RigidBody type="fixed" colliders="cuboid" position={[10.5, 2.25, 9]} rotation={[0.4, 0, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[3.5, 0.4, 11]} />
            <meshStandardMaterial color="#78350f" roughness={0.4} />
          </mesh>
        </RigidBody>

        {/* Staircase Left Wing (Floor 2 -> Floor 3) */}
        <RigidBody type="fixed" colliders="cuboid" position={[-12, 6.75, -8]} rotation={[-0.4, 0, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[3, 0.4, 11]} />
            <meshStandardMaterial color="#78350f" roughness={0.4} />
          </mesh>
        </RigidBody>

        {/* Staircase Right Wing (Floor 2 -> Floor 3) */}
        <RigidBody type="fixed" colliders="cuboid" position={[12, 6.75, -8]} rotation={[-0.4, 0, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[3, 0.4, 11]} />
            <meshStandardMaterial color="#78350f" roughness={0.4} />
          </mesh>
        </RigidBody>
      </group>

      {/* ========================================================================= */}
      {/* ROOF & TIMBER SKYLIGHT GRID (OVERHEAD CEILING)                             */}
      {/* ========================================================================= */}
      <group position={[0, 15, 0]}>
        {/* Perimeter Ceiling Frame */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[36, 0.4, 32]} />
          <meshStandardMaterial color="#1c1917" roughness={0.8} />
        </mesh>

        {/* Grand Grid Skylight Glass Panels (beaming sunlight) */}
        <mesh position={[0, -0.05, 0]}>
          <planeGeometry args={[22, 18]} />
          <meshBasicMaterial
            color="#fef08a"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};
