precision highp float;

uniform float uTime;
varying vec2 vUv;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = vUv;
  float t = uTime * 0.08;

  // Layered flowing curtains
  float n1 = snoise(vec2(uv.x * 2.4 + t, uv.y * 1.1 - t * 0.5));
  float n2 = snoise(vec2(uv.x * 4.5 - t * 0.7, uv.y * 2.0 + n1 * 0.35));
  float curtain = smoothstep(0.15, 0.85, 0.5 + 0.5 * (n1 * 0.65 + n2 * 0.35));

  // Vertical band envelope concentrating aurora in upper sky
  float band = smoothstep(0.18, 0.58, uv.y) * smoothstep(0.98, 0.65, uv.y);
  float shimmer = pow(curtain, 1.45) * band;

  vec3 skyBase = mix(vec3(0.043, 0.102, 0.078), vec3(0.055, 0.102, 0.169), smoothstep(0.0, 0.65, uv.y));
  vec3 hollyGreen = vec3(0.184, 0.52, 0.36);
  vec3 tealFrost = vec3(0.18, 0.62, 0.64);
  vec3 emberEdge = vec3(0.70, 0.19, 0.15);

  vec3 auroraCol = mix(hollyGreen, tealFrost, clamp(n2 * 0.5 + 0.5, 0.0, 1.0));
  float edge = smoothstep(0.62, 0.92, curtain) * smoothstep(0.62, 0.95, uv.y);
  auroraCol = mix(auroraCol, emberEdge, edge * 0.38);

  vec3 finalColor = skyBase + auroraCol * shimmer * 0.82;
  gl_FragColor = vec4(finalColor, 1.0);
}
