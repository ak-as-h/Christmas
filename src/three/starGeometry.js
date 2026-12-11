import * as THREE from 'three';

/**
 * Builds a small 5-point extruded star geometry for ornament & topper reuse.
 * @param {number} outerR
 * @param {number} innerR
 * @param {number} depth
 * @returns {THREE.ExtrudeGeometry}
 */
export function createStarGeometry(outerR, innerR, depth) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.35,
    bevelSize: outerR * 0.08,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}
