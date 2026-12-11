uniform float uTime;
uniform float uPixelRatio;

attribute float aSize;
attribute float aPhase;
attribute float aWarmth;

varying float vAlpha;
varying float vWarmth;

void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  float twinkle = 0.55 + 0.45 * sin(uTime * (1.2 + aPhase * 0.4) + aPhase * 6.28318);
  vAlpha = twinkle;
  vWarmth = aWarmth;

  gl_PointSize = aSize * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));
  gl_Position = projectionMatrix * mvPosition;
}
