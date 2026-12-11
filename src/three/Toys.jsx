import { PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { COPY } from '../content/copy';
import { useReducedMotion } from '../lib/useReducedMotion';

/**
 * Low-poly procedural wooden train toy.
 */
function TrainToy() {
  return (
    <group scale={0.85}>
      {/* Boiler */}
      <mesh position={[-0.15, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.56, 12]} />
        <meshStandardMaterial color="#B3261E" roughness={0.55} />
      </mesh>
      {/* Cab */}
      <mesh position={[0.24, 0.22, 0]}>
        <boxGeometry args={[0.3, 0.36, 0.34]} />
        <meshStandardMaterial color="#2F5D3A" roughness={0.65} />
      </mesh>
      {/* Smokestack */}
      <mesh position={[-0.32, 0.34, 0]}>
        <cylinderGeometry args={[0.06, 0.045, 0.18, 10]} />
        <meshStandardMaterial color="#E8B04B" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Chassis */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[0.85, 0.08, 0.36]} />
        <meshStandardMaterial color="#3B2518" roughness={0.8} />
      </mesh>
      {/* Wheels */}
      {[-0.26, 0.06, 0.28].map((wx) =>
        [-0.19, 0.19].map((wz) => (
          <mesh key={`${wx}_${wz}`} position={[wx, -0.1, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.04, 14]} />
            <meshStandardMaterial color="#E8B04B" metalness={0.75} roughness={0.3} />
          </mesh>
        ))
      )}
    </group>
  );
}

/**
 * Low-poly rocking horse toy.
 */
function HorseToy() {
  return (
    <group scale={0.82}>
      {/* Rocker runner */}
      <mesh position={[0, -0.2, 0]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.45, 0.032, 8, 22, Math.PI * 0.72]} />
        <meshStandardMaterial color="#8B5A3C" roughness={0.7} />
      </mesh>
      {/* Body */}
      <mesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.13, 0.32, 6, 12]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.65} />
      </mesh>
      {/* Saddle */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.18, 0.05, 0.24]} />
        <meshStandardMaterial color="#B3261E" roughness={0.6} />
      </mesh>
      {/* Neck & Head */}
      <mesh position={[0.22, 0.28, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.065, 0.09, 0.26, 10]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.65} />
      </mesh>
      <mesh position={[0.31, 0.37, 0]} rotation={[0, 0, -0.8]}>
        <boxGeometry args={[0.14, 0.2, 0.11]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.65} />
      </mesh>
      {/* Legs */}
      {[-0.14, 0.14].map((lx) =>
        [-0.08, 0.08].map((lz) => (
          <mesh key={`${lx}_${lz}`} position={[lx, -0.08, lz]}>
            <cylinderGeometry args={[0.03, 0.025, 0.24, 8]} />
            <meshStandardMaterial color="#8B5A3C" roughness={0.75} />
          </mesh>
        ))
      )}
    </group>
  );
}

/**
 * Low-poly brass & crimson spinning top.
 */
function TopToy() {
  return (
    <group scale={0.9}>
      <mesh position={[0, -0.05, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.3, 0.42, 18]} />
        <meshStandardMaterial color="#E8B04B" metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.28, 0.3, 0.09, 18]} />
        <meshStandardMaterial color="#B3261E" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.035, 0.05, 0.2, 10]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.5} />
      </mesh>
    </group>
  );
}

/**
 * Low-poly tin parade drum.
 */
function DrumToy() {
  return (
    <group scale={0.86}>
      <mesh>
        <cylinderGeometry args={[0.3, 0.3, 0.32, 20]} />
        <meshStandardMaterial color="#B3261E" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.165, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.04, 20]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.165, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.04, 20]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.315, 0.022, 8, 24]} />
        <meshStandardMaterial color="#E8B04B" metalness={0.82} roughness={0.25} />
      </mesh>
    </group>
  );
}

/**
 * Low-poly gift parcel with ribbon and bow.
 */
function GiftToy() {
  return (
    <group scale={0.85}>
      <mesh>
        <boxGeometry args={[0.48, 0.44, 0.48]} />
        <meshStandardMaterial color="#2F5D3A" roughness={0.62} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.5, 0.46, 0.1]} />
        <meshStandardMaterial color="#E8B04B" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.1, 0.46, 0.5]} />
        <meshStandardMaterial color="#E8B04B" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[-0.08, 0.28, 0]} rotation={[0, 0, 0.35]}>
        <torusGeometry args={[0.08, 0.024, 8, 16]} />
        <meshStandardMaterial color="#B3261E" roughness={0.4} />
      </mesh>
      <mesh position={[0.08, 0.28, 0]} rotation={[0, 0, -0.35]}>
        <torusGeometry args={[0.08, 0.024, 8, 16]} />
        <meshStandardMaterial color="#B3261E" roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * @param {{
 *   toy: { id: string, name: string },
 *   index: number,
 *   total: number,
 *   vertical: boolean,
 *   hoveredId: string | null,
 *   onHover: (name: string | null, id: string | null) => void
 * }} props
 */
function ToySlot({ toy, index, total, vertical, hoveredId, onHover }) {
  const groupRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isHovered = hoveredId === toy.id;

  useFrame((state, delta) => {
    const grp = groupRef.current;
    if (!grp) return;

    const spacing = vertical ? 1.5 : 2.15;
    const span = total * spacing;
    const offset = reducedMotion
      ? index * spacing - span * 0.5 + spacing * 0.5
      : (((index * spacing + state.clock.elapsedTime * 0.52) % span) + span) % span -
        span * 0.5;

    if (vertical) {
      grp.position.x = THREE.MathUtils.lerp(grp.position.x, isHovered ? 0.25 : 0, delta * 8);
      grp.position.y = -offset;
    } else {
      grp.position.x = offset;
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, isHovered ? 0.34 : 0, delta * 8);
    }

    if (!reducedMotion) {
      grp.rotation.y += delta * (isHovered ? 2.4 : 0.65);
    }
  });

  const renderToy = () => {
    switch (toy.id) {
      case 'train':
        return <TrainToy />;
      case 'horse':
        return <HorseToy />;
      case 'top':
        return <TopToy />;
      case 'drum':
        return <DrumToy />;
      case 'gift':
      default:
        return <GiftToy />;
    }
  };

  return (
    <group
      ref={groupRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(toy.name, toy.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null, null);
      }}
    >
      {/* Brass conveyor tray */}
      <mesh position={[0, -0.32, 0]}>
        <cylinderGeometry args={[0.45, 0.48, 0.05, 18]} />
        <meshStandardMaterial color="#12261D" metalness={0.45} roughness={0.5} />
      </mesh>
      {renderToy()}
    </group>
  );
}

/**
 * 3D workshop conveyor view displaying low-poly procedural toys.
 * @param {{
 *   vertical?: boolean,
 *   hoveredId: string | null,
 *   onHover: (name: string | null, id: string | null) => void
 * }} props
 * @returns {React.JSX.Element}
 */
export function Toys({ vertical = false, hoveredId, onHover }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.45, vertical ? 6.2 : 4.2]} fov={36} />
      <ambientLight intensity={0.65} color="#F3EDE2" />
      <directionalLight position={[3, 5, 4]} intensity={1.45} color="#E8B04B" />
      <pointLight position={[-3, 2, 3]} intensity={5} color="#9FB8C8" />

      {COPY.workshop.toys.map((toy, idx) => (
        <ToySlot
          key={toy.id}
          toy={toy}
          index={idx}
          total={COPY.workshop.toys.length}
          vertical={vertical}
          hoveredId={hoveredId}
          onHover={onHover}
        />
      ))}
    </>
  );
}
