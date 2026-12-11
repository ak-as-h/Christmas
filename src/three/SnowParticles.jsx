import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mulberry32 } from '../lib/random';
import { useReducedMotion } from '../lib/useReducedMotion';
import snowFrag from './shaders/snow.frag?raw';
import snowVert from './shaders/snow.vert?raw';

/**
 * GPU-driven snow particles confined to the snow globe sphere.
 * All motion and shake swirl run inside the vertex shader via uniforms.
 * @param {{
 *   count: number,
 *   radius?: number,
 *   shakeImpulseRef: { current: number }
 * }} props
 * @returns {React.JSX.Element}
 */
export function SnowParticles({ count, radius = 1.24, shakeImpulseRef }) {
  const gl = useThree((s) => s.gl);
  const reducedMotion = useReducedMotion();
  const matRef = useRef(null);

  const { geometry, material } = useMemo(() => {
    const rand = mulberry32(12252026);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const u = rand();
      const v = rand();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      const r = Math.cbrt(rand()) * radius * 0.95;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      seeds[i * 3] = rand();
      seeds[i * 3 + 1] = rand();
      seeds[i * 3 + 2] = rand();
      sizes[i] = 1.3 + rand() * 2.4;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: snowVert,
      fragmentShader: snowFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 1.5 },
        uShakeImpulse: { value: 0 },
        uRadius: { value: radius },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      },
    });

    return { geometry: geo, material: mat };
  }, [count, radius, gl]);

  useEffect(() => {
    matRef.current = material;
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    if (!matRef.current || reducedMotion) return;

    if (shakeImpulseRef.current > 0.001) {
      shakeImpulseRef.current = Math.max(0, shakeImpulseRef.current * Math.exp(-delta * 0.85));
    } else {
      shakeImpulseRef.current = 0;
    }

    if (matRef.current.uniforms.uTime) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
    if (matRef.current.uniforms.uShakeImpulse) {
      matRef.current.uniforms.uShakeImpulse.value = shakeImpulseRef.current;
    }
  });

  return <points geometry={geometry} material={material} renderOrder={10} frustumCulled={false} />;
}
