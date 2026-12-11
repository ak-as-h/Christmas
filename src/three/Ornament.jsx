import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../lib/useReducedMotion';
import { createStarGeometry } from './starGeometry';

const BAUBLE_COLORS = ['#B3261E', '#E8B04B', '#9FB8C8', '#F3EDE2'];

/**
 * Procedural 3D ornament placed on the Christmas tree surface with swing-on-hang motion.
 * @param {{
 *   ornament: import('../lib/storage').StoredOrnament,
 *   dropping: boolean
 * }} props
 * @returns {React.JSX.Element}
 */
export function Ornament({ ornament, dropping }) {
  const swingRef = useRef(null);
  const rootRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const swingAgeRef = useRef(0);
  const fallVelocityRef = useRef(0);

  const starGeo = useMemo(() => createStarGeometry(0.11, 0.048, 0.03), []);
  const caneGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.11, 0),
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(0.03, 0.09, 0),
      new THREE.Vector3(0.075, 0.06, 0),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.018, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
      caneGeo.dispose();
    };
  }, [starGeo, caneGeo]);

  // Offset slightly outward along surface normal so ornament rests outside pine needles
  const anchorPos = useMemo(() => {
    const p = new THREE.Vector3(...ornament.position);
    const n = new THREE.Vector3(...ornament.normal).normalize();
    return p.addScaledVector(n, 0.08).toArray();
  }, [ornament.position, ornament.normal]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (dropping && rootRef.current && !reducedMotion) {
      fallVelocityRef.current += dt * 7.5;
      rootRef.current.position.y -= fallVelocityRef.current * dt;
      rootRef.current.rotation.z += dt * 3.2;
      return;
    }

    if (swingRef.current && !reducedMotion && swingAgeRef.current < 3.0) {
      swingAgeRef.current += dt;
      const amp = Math.exp(-swingAgeRef.current * 1.8) * 0.42;
      swingRef.current.rotation.z = Math.sin(swingAgeRef.current * 10) * amp;
    }
  });

  const color = BAUBLE_COLORS[ornament.hueIndex % BAUBLE_COLORS.length];

  return (
    <group ref={rootRef} position={anchorPos}>
      <group ref={swingRef}>
        {/* Tiny brass hook */}
        <mesh position={[0, 0.07, 0]}>
          <torusGeometry args={[0.02, 0.005, 6, 12]} />
          <meshStandardMaterial color="#E8B04B" metalness={0.85} roughness={0.25} />
        </mesh>

        {ornament.kind === 'ball' ? (
          <group position={[0, -0.02, 0]}>
            <mesh>
              <sphereGeometry args={[0.085, 16, 16]} />
              <meshStandardMaterial color={color} roughness={0.18} metalness={0.42} />
            </mesh>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.022, 0.025, 0.025, 10]} />
              <meshStandardMaterial color="#E8B04B" metalness={0.85} roughness={0.25} />
            </mesh>
          </group>
        ) : null}

        {ornament.kind === 'bell' ? (
          <group position={[0, -0.02, 0]}>
            <mesh>
              <coneGeometry args={[0.078, 0.13, 14, 1, true]} />
              <meshStandardMaterial
                color="#E8B04B"
                metalness={0.86}
                roughness={0.24}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <sphereGeometry args={[0.022, 10, 10]} />
              <meshStandardMaterial color="#F3EDE2" metalness={0.4} roughness={0.35} />
            </mesh>
          </group>
        ) : null}

        {ornament.kind === 'cane' ? (
          <group position={[-0.025, -0.03, 0]}>
            <mesh geometry={caneGeo}>
              <meshStandardMaterial color="#F3EDE2" roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <torusGeometry args={[0.02, 0.007, 6, 10]} />
              <meshStandardMaterial color="#B3261E" roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.07, 0]}>
              <torusGeometry args={[0.02, 0.007, 6, 10]} />
              <meshStandardMaterial color="#B3261E" roughness={0.4} />
            </mesh>
          </group>
        ) : null}

        {ornament.kind === 'pinecone' ? (
          <group position={[0, -0.03, 0]}>
            <mesh scale={[0.78, 1.35, 0.78]}>
              <dodecahedronGeometry args={[0.072, 0]} />
              <meshStandardMaterial color="#6F472B" roughness={0.82} metalness={0.18} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <coneGeometry args={[0.055, 0.05, 6]} />
              <meshStandardMaterial color="#E8B04B" metalness={0.65} roughness={0.35} />
            </mesh>
          </group>
        ) : null}

        {ornament.kind === 'star' ? (
          <mesh geometry={starGeo} position={[0, -0.02, 0]}>
            <meshStandardMaterial
              color="#E8B04B"
              emissive="#E8B04B"
              emissiveIntensity={0.45}
              metalness={0.78}
              roughness={0.22}
            />
          </mesh>
        ) : null}
      </group>
    </group>
  );
}
