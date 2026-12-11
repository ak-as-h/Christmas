import { OrthographicCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../lib/useReducedMotion';
import auroraFrag from './shaders/aurora.frag?raw';
import auroraVert from './shaders/aurora.vert?raw';

/**
 * Full-viewport aurora shader plane for Chapter VI (Sleigh).
 * @returns {React.JSX.Element}
 */
export function Aurora() {
  const { size } = useThree();
  const reducedMotion = useReducedMotion();
  const matRef = useRef(null);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: auroraVert,
      fragmentShader: auroraFrag,
      depthWrite: false,
      uniforms: {
        uTime: { value: 2.5 },
      },
    });
  }, []);

  useEffect(() => {
    matRef.current = material;
    return () => material.dispose();
  }, [material]);

  useFrame((state) => {
    if (reducedMotion || !matRef.current) return;
    if (matRef.current.uniforms.uTime) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <>
      <OrthographicCamera makeDefault position={[0, 0, 1]} />
      <mesh material={material} scale={[size.width || 1, size.height || 1, 1]}>
        <planeGeometry args={[1, 1]} />
      </mesh>
    </>
  );
}
