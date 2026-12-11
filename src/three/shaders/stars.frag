precision highp float;

varying float vAlpha;
varying float vWarmth;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);
  if (dist > 0.5) discard;

  float core = smoothstep(0.5, 0.05, dist);
  vec3 coldStar = vec3(0.624, 0.722, 0.784);
  vec3 warmStar = vec3(0.910, 0.690, 0.294);
  vec3 color = mix(coldStar, warmStar, vWarmth);

  gl_FragColor = vec4(color, core * vAlpha * 0.9);
}
