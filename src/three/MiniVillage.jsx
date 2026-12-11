import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const COTTAGES = [
  { pos: [-0.46, -0.18, 0.24], rotY: 0.4, scale: 0.9, wallColor: '#1E2D26' },
  { pos: [0.44, -0.19, 0.28], rotY: -0.55, scale: 0.85, wallColor: '#2A211C' },
  { pos: [-0.32, -0.18, -0.38], rotY: 1.1, scale: 0.8, wallColor: '#192922' },
  { pos: [0.42, -0.19, -0.32], rotY: -1.15, scale: 0.78, wallColor: '#242A2D' },
];

const PINES = [
  { pos: [-0.72, -0.24, 0.02], scale: 0.95 },
  { pos: [-0.62, -0.22, -0.36], scale: 0.78 },
  { pos: [0.68, -0.24, -0.05], scale: 0.9 },
  { pos: [0.58, -0.23, 0.48], scale: 0.72 },
  { pos: [-0.15, -0.2, 0.62], scale: 0.76 },
  { pos: [0.18, -0.2, -0.62], scale: 0.88 },
  { pos: [-0.42, -0.22, 0.56], scale: 0.68 },
];

/** @param {{ pos: [number, number, number], scale: number }} props */
function PineTree({ pos, scale }) {
  return (
    <group position={pos} scale={scale}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.024, 0.03, 0.12, 6]} />
        <meshStandardMaterial color="#3B2518" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <coneGeometry args={[0.14, 0.22, 7]} />
        <meshStandardMaterial color="#23472C" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <coneGeometry args={[0.11, 0.19, 7]} />
        <meshStandardMaterial color="#2F5D3A" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.37, 0]}>
        <coneGeometry args={[0.075, 0.15, 7]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.92} />
      </mesh>
    </group>
  );
}

/** @param {{ pos: [number, number, number], rotY: number, scale: number, wallColor: string }} props */
function Cottage({ pos, rotY, scale, wallColor }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.2, 0.18, 0.17]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.17, 0.14, 4]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.9} />
      </mesh>
      <mesh position={[0.055, 0.26, -0.03]}>
        <boxGeometry args={[0.032, 0.09, 0.032]} />
        <meshStandardMaterial color="#4A2D24" roughness={0.9} />
      </mesh>
      <mesh position={[-0.045, 0.095, 0.087]}>
        <planeGeometry args={[0.04, 0.05]} />
        <meshStandardMaterial
          color="#E8B04B"
          emissive="#E8B04B"
          emissiveIntensity={2.4}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0.045, 0.095, 0.087]}>
        <planeGeometry args={[0.04, 0.05]} />
        <meshStandardMaterial
          color="#E8B04B"
          emissive="#E8B04B"
          emissiveIntensity={2.1}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/**
 * Miniature winter village (cottages, pines, church steeple) inside the snow globe.
 * @returns {React.JSX.Element}
 */
export function MiniVillage() {
  const moundGeo = useMemo(
    () => new THREE.SphereGeometry(1.18, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42),
    []
  );

  useEffect(() => {
    return () => moundGeo.dispose();
  }, [moundGeo]);

  return (
    <group position={[0, -0.18, 0]}>
      <mesh geometry={moundGeo} position={[0, -0.98, 0]} scale={[0.88, 0.78, 0.88]}>
        <meshStandardMaterial color="#EAE3D5" roughness={0.92} metalness={0.02} />
      </mesh>

      <pointLight position={[0, 0.35, 0.25]} intensity={1.8} distance={2.6} color="#E8B04B" />

      <group position={[0, -0.14, -0.04]}>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.24, 0.26, 0.3]} />
          <meshStandardMaterial color="#253630" roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.32, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.21, 0.16, 4]} />
          <meshStandardMaterial color="#F3EDE2" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.38, 0.06]}>
          <boxGeometry args={[0.1, 0.22, 0.1]} />
          <meshStandardMaterial color="#1F2E28" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.57, 0.06]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.085, 0.22, 4]} />
          <meshStandardMaterial color="#E8B04B" metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.09, 0.152]}>
          <planeGeometry args={[0.06, 0.1]} />
          <meshStandardMaterial
            color="#E8B04B"
            emissive="#E8B04B"
            emissiveIntensity={2.6}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.39, 0.112]}>
          <circleGeometry args={[0.022, 12]} />
          <meshStandardMaterial color="#E8B04B" emissive="#E8B04B" emissiveIntensity={2.8} />
        </mesh>
      </group>

      {COTTAGES.map((c, idx) => (
        <Cottage key={idx} {...c} />
      ))}

      {PINES.map((p, idx) => (
        <PineTree key={idx} {...p} />
      ))}
    </group>
  );
}
