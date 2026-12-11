uniform float uTime;
uniform float uShakeImpulse;
uniform float uRadius;
uniform float uPixelRatio;

attribute vec3 aSeed;
attribute float aSize;

varying float vAlpha;

void main() {
  float t = uTime;
  // Base gentle vertical fall inside [-uRadius, uRadius]
  float fallSpeed = 0.14 + aSeed.x * 0.12;
  float yNorm = fract(aSeed.y - t * fallSpeed);
  float baseY = (yNorm * 2.0 - 1.0) * uRadius;

  // Gentle spiral drift
  float angle = aSeed.z * 6.28318 + t * (0.18 + aSeed.x * 0.25);
  float radial = (0.15 + 0.8 * sqrt(aSeed.x)) * sqrt(max(0.02, uRadius * uRadius - baseY * baseY));

  vec3 pos = vec3(
    cos(angle) * radial,
    baseY,
    sin(angle) * radial
  );

  // Shake swirl vortex entirely in vertex shader
  if (uShakeImpulse > 0.001) {
    float swirlAngle = t * (4.5 + aSeed.y * 5.0) * uShakeImpulse + aSeed.z * 12.566;
    float lift = sin(t * 6.0 + aSeed.x * 10.0) * 0.42 * uShakeImpulse;
    vec3 swirled = vec3(
      pos.x * cos(swirlAngle) - pos.z * sin(swirlAngle),
      pos.y + lift,
      pos.x * sin(swirlAngle) + pos.z * cos(swirlAngle)
    );
    pos = mix(pos, swirled, min(1.0, uShakeImpulse * 1.15));
  }

  // Confine strictly inside glass sphere radius
  float len = length(pos);
  if (len > uRadius) {
    pos = (pos / len) * (uRadius * 0.96);
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vAlpha = 0.55 + 0.4 * sin(t * 1.5 + aSeed.z * 6.28318);

  gl_PointSize = aSize * uPixelRatio * (14.0 / max(1.0, -mvPosition.z));
  gl_Position = projectionMatrix * mvPosition;
}
