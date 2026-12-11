import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getTierConfig, isTouchDevice } from '../lib/device';
import { mulberry32 } from '../lib/random';
import { useReducedMotion } from '../lib/useReducedMotion';
import { useStore } from '../store/useStore';
import { Ornament } from './Ornament';
import { PostEffects } from './PostEffects';
import { createStarGeometry } from './starGeometry';

const LAYER_COUNT = 8;
const OFF_COLOR = new THREE.Color('#192822');
const BULB_PALETTE = [
  new THREE.Color('#E8B04B'),
  new THREE.Color('#B3261E'),
  new THREE.Color('#9FB8C8'),
];

/**
 * Generates noise-displaced irregular cone layer geometry for natural pine silhouette.
 * @param {number} radius
 * @param {number} height
 * @param {number} seed
 * @returns {THREE.ConeGeometry}
 */
function buildIrregularCone(radius, height, seed) {
  const geo = new THREE.ConeGeometry(radius, height, 18, 4);
  const pos = geo.attributes.position;
  const rand = mulberry32(seed);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const radial = Math.hypot(x, z);
    if (radial > 0.04) {
      const jitter = 0.88 + rand() * 0.24;
      pos.setXYZ(i, x * jitter, y + (rand() - 0.5) * 0.05, z * jitter);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural 3D Christmas tree with 8 noise-displaced bough layers, spiral garland,
 * instanced cascade bulb lights, extruded brass star topper, and raycast ornament hanging.
 * @param {{
 *   treeLit: boolean,
 *   ornaments: import('../lib/storage').StoredOrnament[],
 *   droppingOrnaments: boolean,
 *   canDecorate: boolean,
 *   onPlaceOrnament: (point: [number, number, number], normal: [number, number, number]) => void
 * }} props
 * @returns {React.JSX.Element}
 */
export function ChristmasTree({
  treeLit,
  ornaments,
  droppingOrnaments,
  canDecorate,
  onPlaceOrnament,
}) {
  const qualityTier = useStore((s) => s.qualityTier);
  const reducedMotion = useReducedMotion();
  const tierConfig = getTierConfig(qualityTier, isTouchDevice());
  const bulbCount = tierConfig.treeBulbs;

  const bulbsRef = useRef(null);
  const starMatRef = useRef(null);
  const starLightRef = useRef(null);
  const warmBounceRef = useRef(null);

  const litWaveRef = useRef(treeLit ? 1 : 0);
  const wasLitOnMount = useRef(treeLit);
  const tempColor = useMemo(() => new THREE.Color(), []);

  // 8 irregular stacked cone layers
  const coneLayers = useMemo(() => {
    const list = [];
    for (let i = 0; i < LAYER_COUNT; i++) {
      const t = i / (LAYER_COUNT - 1);
      const radius = THREE.MathUtils.lerp(1.58, 0.36, t);
      const height = THREE.MathUtils.lerp(1.05, 0.58, t);
      const y = -1.25 + i * 0.43;
      const geo = buildIrregularCone(radius, height, 400 + i * 37);
      list.push({
        geo,
        y,
        color: i % 2 === 0 ? '#1E432A' : '#285234',
      });
    }
    return list;
  }, []);

  // Spiral garland curve + TubeGeometry + bulb transforms
  const { garlandGeo, bulbTransforms } = useMemo(() => {
    const turns = 6.5;
    const curvePoints = [];
    const totalPts = 90;
    for (let i = 0; i <= totalPts; i++) {
      const t = i / totalPts;
      const angle = t * Math.PI * 2 * turns;
      const radius = THREE.MathUtils.lerp(1.52, 0.24, Math.pow(t, 0.92));
      const y = THREE.MathUtils.lerp(-1.55, 1.98, t);
      curvePoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const tube = new THREE.TubeGeometry(curve, 140, 0.022, 6, false);

    const bulbs = [];
    for (let i = 0; i < bulbCount; i++) {
      const t = (i + 0.5) / bulbCount;
      const pt = curve.getPointAt(t);
      const radial = new THREE.Vector3(pt.x, 0, pt.z).normalize();
      pt.addScaledVector(radial, 0.04);
      bulbs.push({ pos: pt, t });
    }

    return { garlandGeo: tube, bulbTransforms: bulbs };
  }, [bulbCount]);

  const starTopGeo = useMemo(() => createStarGeometry(0.28, 0.12, 0.07), []);

  useEffect(() => {
    return () => {
      coneLayers.forEach((l) => l.geo.dispose());
      garlandGeo.dispose();
      starTopGeo.dispose();
    };
  }, [coneLayers, garlandGeo, starTopGeo]);

  // Initialize bulb instance matrices & initial off/lit state
  useEffect(() => {
    const mesh = bulbsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    bulbTransforms.forEach((b, i) => {
      dummy.position.copy(b.pos);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (wasLitOnMount.current) {
        const base = BULB_PALETTE[i % BULB_PALETTE.length];
        tempColor.copy(base).multiplyScalar(1.75);
        mesh.setColorAt(i, tempColor);
      } else {
        mesh.setColorAt(i, OFF_COLOR);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [bulbTransforms, tempColor]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const mesh = bulbsRef.current;

    if (treeLit) {
      litWaveRef.current = reducedMotion
        ? 1
        : Math.min(1.2, litWaveRef.current + dt * 0.44);
    } else {
      litWaveRef.current = 0;
    }

    if (mesh && treeLit) {
      const wave = litWaveRef.current;
      for (let i = 0; i < bulbCount; i++) {
        const t = i / bulbCount;
        const base = BULB_PALETTE[i % BULB_PALETTE.length];
        if (wave >= t) {
          const age = wave - t;
          const flash = age < 0.14 ? 3.2 - (age / 0.14) * 1.45 : 1.75;
          const twinkle = reducedMotion
            ? 1
            : 0.92 + 0.12 * Math.sin(state.clock.elapsedTime * 2.5 + i * 0.7);
          tempColor.copy(base).multiplyScalar(flash * twinkle);
          mesh.setColorAt(i, tempColor);
        } else {
          mesh.setColorAt(i, OFF_COLOR);
        }
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // Star ignites when wave reaches the crown
    const starOn = treeLit && litWaveRef.current >= 0.95;
    if (starMatRef.current) {
      const pulse = starOn && !reducedMotion
        ? 2.2 + Math.sin(state.clock.elapsedTime * 2.4) * 0.45
        : starOn
          ? 2.2
          : 0;
      starMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        starMatRef.current.emissiveIntensity,
        pulse,
        dt * 5
      );
    }
    if (starLightRef.current) {
      starLightRef.current.intensity = THREE.MathUtils.lerp(
        starLightRef.current.intensity,
        starOn ? 6.5 : 0.2,
        dt * 4
      );
    }
    if (warmBounceRef.current) {
      warmBounceRef.current.intensity = THREE.MathUtils.lerp(
        warmBounceRef.current.intensity,
        treeLit ? 3.6 : 0.6,
        dt * 2.5
      );
    }
  });

  const handleBranchClick = (e) => {
    if (!canDecorate) return;
    e.stopPropagation();
    if (!e.face) return;

    const worldNormal = e.face.normal
      .clone()
      .transformDirection(e.object.matrixWorld)
      .normalize();
    onPlaceOrnament(
      [e.point.x, e.point.y, e.point.z],
      [worldNormal.x, worldNormal.y, worldNormal.z]
    );
  };

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.55, 7.0]} fov={38} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.55}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.48}
        target={[0, 0.2, 0]}
      />

      <ambientLight intensity={0.4} color="#9FB8C8" />
      <directionalLight position={[4, 6, 5]} intensity={1.15} color="#F3EDE2" />
      <pointLight ref={warmBounceRef} position={[0, 0.4, 2.2]} intensity={0.6} color="#E8B04B" />
      <pointLight ref={starLightRef} position={[0, 2.32, 0.2]} intensity={0.2} distance={5} color="#E8B04B" />

      {/* Snowy ground mound contained neatly inside viewport */}
      <mesh position={[0, -1.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.05, 48]} />
        <meshStandardMaterial color="#DFD8C8" roughness={0.94} />
      </mesh>
      <mesh position={[0, -1.94, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.0, 2.32, 48]} />
        <meshBasicMaterial color="#10221A" transparent opacity={0.65} />
      </mesh>

      {/* Turned wooden trunk */}
      <mesh position={[0, -1.62, 0]}>
        <cylinderGeometry args={[0.2, 0.28, 0.7, 12]} />
        <meshStandardMaterial color="#3B2518" roughness={0.9} />
      </mesh>

      {/* 8 irregular cone pine layers */}
      {coneLayers.map((layer, idx) => (
        <mesh
          key={idx}
          geometry={layer.geo}
          position={[0, layer.y, 0]}
          onClick={handleBranchClick}
        >
          <meshStandardMaterial color={layer.color} roughness={0.86} />
        </mesh>
      ))}

      {/* Spiral garland */}
      <mesh geometry={garlandGeo}>
        <meshStandardMaterial color="#E8B04B" metalness={0.65} roughness={0.38} />
      </mesh>

      {/* Instanced bulb lights */}
      <instancedMesh ref={bulbsRef} args={[null, null, bulbCount]}>
        <sphereGeometry args={[0.036, 10, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Crown 5-point brass star */}
      <mesh geometry={starTopGeo} position={[0, 2.28, 0]}>
        <meshStandardMaterial
          ref={starMatRef}
          color="#E8B04B"
          emissive="#E8B04B"
          emissiveIntensity={0}
          metalness={0.82}
          roughness={0.24}
          toneMapped={false}
        />
      </mesh>

      {/* User-placed ornaments */}
      {ornaments.map((orn) => (
        <Ornament key={orn.id} ornament={orn} dropping={droppingOrnaments} />
      ))}

      <PostEffects
        bloomThreshold={0.62}
        bloomIntensity={treeLit ? 1.1 : 0.55}
        vignetteDarkness={0.5}
      />
    </>
  );
}
