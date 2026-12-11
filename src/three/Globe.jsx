import { Environment, Lightformer, PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getTierConfig, isTouchDevice } from '../lib/device';
import { useReducedMotion } from '../lib/useReducedMotion';
import { useStore } from '../store/useStore';
import { MiniVillage } from './MiniVillage';
import { PostEffects } from './PostEffects';
import { SnowParticles } from './SnowParticles';
import { Stars } from './Stars';
import fresnelFrag from './shaders/fresnelGlass.frag?raw';
import fresnelVert from './shaders/fresnelGlass.vert?raw';

/**
 * Interactive 3D snow globe with turned-wood base, physical/fresnel glass dome,
 * pointer tilt, drag/button shake swirl, and scroll-scrubbed camera dive.
 * @param {{
 *   shakeCount: number,
 *   diveProgressRef: { current: number },
 *   onTriggerShake: () => void
 * }} props
 * @returns {React.JSX.Element}
 */
export function Globe({ shakeCount, diveProgressRef, onTriggerShake }) {
  const qualityTier = useStore((s) => s.qualityTier);
  const reducedMotion = useReducedMotion();
  const tierConfig = getTierConfig(qualityTier, isTouchDevice());
  const { size, pointer } = useThree();

  const globeGroupRef = useRef(null);
  const cameraRef = useRef(null);
  const shakeImpulseRef = useRef(0);
  const dragStartRef = useRef(null);
  const lastShakeCountRef = useRef(shakeCount);

  useEffect(() => {
    if (shakeCount !== lastShakeCountRef.current) {
      lastShakeCountRef.current = shakeCount;
      shakeImpulseRef.current = 1.0;
    }
  }, [shakeCount]);

  const baseGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.58),
      new THREE.Vector2(1.18, -0.58),
      new THREE.Vector2(1.22, -0.52),
      new THREE.Vector2(1.16, -0.44),
      new THREE.Vector2(1.04, -0.32),
      new THREE.Vector2(1.08, -0.2),
      new THREE.Vector2(0.95, -0.08),
      new THREE.Vector2(0.88, 0.0),
      new THREE.Vector2(0.0, 0.0),
    ];
    return new THREE.LatheGeometry(pts, 44);
  }, []);

  const fresnelMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: fresnelVert,
      fragmentShader: fresnelFrag,
      transparent: true,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    return () => {
      baseGeometry.dispose();
      fresnelMaterial.dispose();
    };
  }, [baseGeometry, fresnelMaterial]);

  const isCompact = size.width < 768;
  const globeBaseX = isCompact ? 0 : 1.25;
  const globeBaseY = isCompact ? 0.16 : 0.08;
  const globeScale = isCompact ? 0.88 : 1.04;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const dive = reducedMotion ? 0 : diveProgressRef.current;

    if (globeGroupRef.current) {
      if (reducedMotion) {
        globeGroupRef.current.rotation.set(0.05, -0.2, 0);
      } else {
        const maxTilt = 0.14;
        const targetRotY = THREE.MathUtils.clamp(pointer.x * maxTilt, -maxTilt, maxTilt) - 0.15;
        const targetRotX =
          THREE.MathUtils.clamp(-pointer.y * maxTilt * 0.7, -maxTilt, maxTilt) + 0.04;
        const wobble =
          shakeImpulseRef.current > 0.02
            ? Math.sin(state.clock.elapsedTime * 28) * 0.08 * shakeImpulseRef.current
            : 0;

        globeGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          globeGroupRef.current.rotation.y,
          targetRotY + wobble,
          1 - Math.exp(-dt * 5.5)
        );
        globeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          globeGroupRef.current.rotation.x,
          targetRotX,
          1 - Math.exp(-dt * 5.5)
        );
      }
    }

    if (cameraRef.current) {
      const targetX = THREE.MathUtils.lerp(0, globeBaseX * 0.95, dive);
      const targetY = THREE.MathUtils.lerp(0.22, globeBaseY + 0.12, dive);
      const targetZ = THREE.MathUtils.lerp(isCompact ? 5.2 : 5.4, 1.35, dive);
      cameraRef.current.position.set(targetX, targetY, targetZ);
      cameraRef.current.lookAt(globeBaseX * dive, globeBaseY * 0.5, 0);
    }
  });

  return (
    <>
      <PerspectiveCamera
        ref={cameraRef}
        makeDefault
        position={[0, 0.22, isCompact ? 5.2 : 5.4]}
        fov={38}
      />
      <color attach="background" args={['#0E1A2B']} />

      <ambientLight intensity={0.38} color="#9FB8C8" />
      <directionalLight position={[4, 6, 4]} intensity={1.35} color="#F3EDE2" />
      <pointLight position={[-3, 2, 3]} intensity={5.5} color="#9FB8C8" />
      <pointLight position={[2.2, -0.5, 2.5]} intensity={6.5} color="#E8B04B" />

      {tierConfig.physicalGlass ? (
        <Environment resolution={32}>
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#E8B04B"
            position={[4, 4, 3]}
            rotation={[0, -0.5, 0]}
            scale={[6, 6, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.75}
            color="#9FB8C8"
            position={[-5, 3, 2]}
            rotation={[0, 0.8, 0]}
            scale={[8, 6, 1]}
          />
        </Environment>
      ) : null}

      <Stars count={qualityTier === 'low' ? 140 : 260} />

      <group
        ref={globeGroupRef}
        position={[globeBaseX, globeBaseY, 0]}
        scale={globeScale}
        onPointerDown={(e) => {
          dragStartRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!dragStartRef.current) return;
          const dist = Math.hypot(
            e.clientX - dragStartRef.current.x,
            e.clientY - dragStartRef.current.y
          );
          if (dist > 18) {
            dragStartRef.current = null;
            onTriggerShake();
          }
        }}
        onPointerUp={() => {
          dragStartRef.current = null;
        }}
        onClick={(e) => {
          e.stopPropagation();
          onTriggerShake();
        }}
      >
        <mesh geometry={baseGeometry} position={[0, -0.96, 0]}>
          <meshStandardMaterial color="#2C1B12" roughness={0.62} metalness={0.08} />
        </mesh>

        <mesh position={[0, -0.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.93, 0.032, 14, 48]} />
          <meshStandardMaterial color="#E8B04B" metalness={0.86} roughness={0.26} />
        </mesh>

        <mesh position={[0, -1.27, 1.07]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.48, 0.14, 0.03]} />
          <meshStandardMaterial color="#E8B04B" metalness={0.85} roughness={0.3} />
        </mesh>

        <group position={[0, 0.14, 0]}>
          <MiniVillage />
          <SnowParticles
            count={tierConfig.globeParticles}
            radius={1.22}
            shakeImpulseRef={shakeImpulseRef}
          />
        </group>

        <mesh position={[0, 0.14, 0]} renderOrder={5}>
          <sphereGeometry args={[1.34, 48, 48]} />
          {tierConfig.physicalGlass ? (
            <meshPhysicalMaterial
              color="#EAF2F6"
              transmission={0.95}
              roughness={0.12}
              thickness={0.85}
              ior={1.38}
              iridescence={0.22}
              iridescenceIOR={1.3}
              clearcoat={0.45}
              clearcoatRoughness={0.18}
              envMapIntensity={0.55}
              depthWrite={false}
            />
          ) : (
            <primitive object={fresnelMaterial} attach="material" />
          )}
        </mesh>
      </group>

      <PostEffects bloomThreshold={0.6} bloomIntensity={0.9} vignetteDarkness={0.55} />
    </>
  );
}
