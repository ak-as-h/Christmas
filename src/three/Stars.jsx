import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mulberry32 } from '../lib/random';
import { useReducedMotion } from '../lib/useReducedMotion';
import starsFrag from './shaders/stars.frag?raw';
import starsVert from './shaders/stars.vert?raw';

/**
 * Procedural twinkling night sky stars rendered via custom shader points.
 * @param {{ count?: number }} props
 * @returns {React.JSX.Element}
 */
export function Stars({ count = 260 }) {
  const gl = useThree((s) => s.gl);
  const reducedMotion = useReducedMotion();
  const matRef = useRef(null);

  const { geometry, material } = useMemo(() => {
    const rand = mulberry32(20261224);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const warmth = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 10 + rand() * 14;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.65 + 1.2;
      positions[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 2.5;

      sizes[i] = 1.4 + rand() * 2.6;
      phases[i] = rand();
      warmth[i] = rand() > 0.72 ? 1 : 0.12;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aWarmth', new THREE.BufferAttribute(warmth, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: starsVert,
      fragmentShader: starsFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      },
    });

    return { geometry: geo, material: mat };
  }, [count, gl]);

  useEffect(() => {
    matRef.current = material;
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (reducedMotion || !matRef.current) return;
    if (matRef.current.uniforms.uTime) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
