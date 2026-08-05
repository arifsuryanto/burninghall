import React, { useRef, useState, useEffect, Suspense } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { RigidBody, RapierRigidBody, CapsuleCollider } from '@react-three/rapier';
import { useCharacterStore } from '../../store/useCharacterStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { FloorLevel } from '../../types';
import { toast } from 'sonner';

// Helper component to render Ready Player Me GLB Avatar model
const AvatarMesh: React.FC<{ url: string; isMoving: boolean; isSprinting: boolean }> = ({
  url,
  isMoving,
  isSprinting,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [modelLoaded, setModelLoaded] = useState(false);

  // Attempt to load GLB model via useGLTF
  let gltf = null;
  try {
    gltf = useGLTF(url);
  } catch (e) {
    // Fallback gracefully to procedural avatar if network block
  }

  // Procedural leg & arm walk animation bobbing
  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();
    const speed = isSprinting ? 14 : isMoving ? 8 : 2;

    if (isMoving) {
      groupRef.current.position.y = Math.abs(Math.sin(time * speed)) * 0.08;
      groupRef.current.rotation.z = Math.sin(time * speed * 0.5) * 0.05;
    } else {
      groupRef.current.position.y = Math.sin(time * 2) * 0.02; // idle breathing
      groupRef.current.rotation.z = 0;
    }
  });

  if (gltf && gltf.scene) {
    return (
      <group ref={groupRef} position={[0, -0.9, 0]}>
        <primitive object={gltf.scene.clone()} scale={1} castShadow receiveShadow />
      </group>
    );
  }

  // Stylish Procedural Scholar Avatar Fallback (Male/Female Rig Capsule)
  return (
    <group ref={groupRef} position={[0, -0.9, 0]}>
      {/* Body Torso - Scholar Coat */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.25, 0.9, 12]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.4} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.4, 0]} castShadow>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#fcd34d" roughness={0.5} />
      </mesh>

      {/* Scholar Glasses Frame */}
      <mesh position={[0, 1.42, 0.18]} castShadow>
        <boxGeometry args={[0.28, 0.08, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} />
      </mesh>

      {/* Scholar Cap / Hair */}
      <mesh position={[0, 1.58, 0]} castShadow>
        <boxGeometry args={[0.4, 0.08, 0.4]} />
        <meshStandardMaterial color="#1e1b4b" />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.12, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.07, 0.5, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.12, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.07, 0.5, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
};

export const PlayerController: React.FC = () => {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const avatarUrl = useCharacterStore((s) => s.avatarConfig.avatarUrl);
  const { setPlayerPosition, playerFloor, setPlayerFloor } = usePlayerStore();
  const { camera } = useThree();

  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeys((k) => ({ ...k, [e.code]: true }));
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      setKeys((k) => ({ ...k, [e.code]: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Frame Loop for physics movement + camera tracking + floor detection
  useFrame(() => {
    if (!rigidBodyRef.current) return;

    const pos = rigidBodyRef.current.translation();
    const linvel = rigidBodyRef.current.linvel();

    // Movement Directions
    const moveForward = keys['KeyW'] || keys['ArrowUp'];
    const moveBackward = keys['KeyS'] || keys['ArrowDown'];
    const moveLeft = keys['KeyA'] || keys['ArrowLeft'];
    const moveRight = keys['KeyD'] || keys['ArrowRight'];
    const sprint = keys['ShiftLeft'] || keys['ShiftRight'];
    const jump = keys['Space'];

    const speed = sprint ? 8 : 4.5;
    let dx = 0;
    let dz = 0;

    if (moveForward) dz -= 1;
    if (moveBackward) dz += 1;
    if (moveLeft) dx -= 1;
    if (moveRight) dx += 1;

    const moving = dx !== 0 || dz !== 0;
    setIsMoving(moving);
    setIsSprinting(sprint && moving);

    if (moving) {
      const len = Math.sqrt(dx * dx + dz * dz);
      dx = (dx / len) * speed;
      dz = (dz / len) * speed;
    }

    // Apply linear velocity
    let vy = linvel.y;
    if (jump && Math.abs(vy) < 0.1) {
      vy = 6.5; // Jump impulse
    }

    rigidBodyRef.current.setLinvel({ x: dx, y: vy, z: dz }, true);

    // Update global position store
    const currentPos: [number, number, number] = [pos.x, pos.y, pos.z];
    setPlayerPosition(currentPos);

    // Floor height zone detection
    let newFloor: FloorLevel = 1;
    if (pos.y >= 7.8) {
      newFloor = 3;
    } else if (pos.y >= 3.2) {
      newFloor = 2;
    } else {
      newFloor = 1;
    }

    if (newFloor !== playerFloor) {
      setPlayerFloor(newFloor);
      const floorNames = {
        1: 'Floor 1 — Grand Lobby & Borrowing Wings',
        2: 'Floor 2 — Atrium Glass Bridge & Reading Deck',
        3: 'Floor 3 — High Mezzanine & Rare Archives',
      };
      toast.info(`Entered ${floorNames[newFloor]}`, {
        icon: '🏛️',
      });
    }

    // Smooth Third-Person Camera Follow
    const cameraTargetX = pos.x;
    const cameraTargetY = pos.y + 2.4;
    const cameraTargetZ = pos.z + 5.5;

    camera.position.x += (cameraTargetX - camera.position.x) * 0.1;
    camera.position.y += (cameraTargetY - camera.position.y) * 0.1;
    camera.position.z += (cameraTargetZ - camera.position.z) * 0.1;
    camera.lookAt(pos.x, pos.y + 1.2, pos.z);
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[0, 1.7, 10]}
      enabledRotations={[false, false, false]}
      colliders={false}
      friction={0.5}
    >
      <CapsuleCollider args={[0.5, 0.4]} />
      <AvatarErrorBoundary fallback={<ProceduralAvatar isMoving={isMoving} isSprinting={isSprinting} />}>
        <Suspense fallback={<ProceduralAvatar isMoving={isMoving} isSprinting={isSprinting} />}>
          <AvatarMesh url={avatarUrl} isMoving={isMoving} isSprinting={isSprinting} />
        </Suspense>
      </AvatarErrorBoundary>
    </RigidBody>
  );
};

// Resilient Error Boundary to catch network DNS/connection errors when readyplayer.me is offline
class AvatarErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: any) {
    console.warn("Avatar GLTF loading failed, falling back to local procedural avatar:", error);
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

// Gorgeous local fallback procedural avatar mesh requiring no network assets
const ProceduralAvatar: React.FC<{ isMoving: boolean; isSprinting: boolean }> = ({
  isMoving,
  isSprinting,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();
    const speed = isSprinting ? 14 : isMoving ? 8 : 2;

    if (isMoving) {
      groupRef.current.position.y = Math.abs(Math.sin(time * speed)) * 0.08;
      groupRef.current.rotation.z = Math.sin(time * speed * 0.5) * 0.05;
    } else {
      groupRef.current.position.y = Math.sin(time * 2) * 0.02; // idle breathing
      groupRef.current.rotation.z = 0;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.9, 0]}>
      {/* Body Torso - Scholar Coat */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.25, 0.9, 12]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.4} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.4, 0]} castShadow>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#fcd34d" roughness={0.5} />
      </mesh>

      {/* Scholar Glasses Frame */}
      <mesh position={[0, 1.42, 0.18]} castShadow>
        <boxGeometry args={[0.28, 0.08, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} />
      </mesh>

      {/* Scholar Cap / Hair */}
      <mesh position={[0, 1.58, 0]} castShadow>
        <boxGeometry args={[0.4, 0.08, 0.4]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.12, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.07, 0.5, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.12, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.07, 0.5, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
};
