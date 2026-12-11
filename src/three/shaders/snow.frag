precision highp float;

varying float vAlpha;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);
  if (dist > 0.5) discard;

  float soft = smoothstep(0.5, 0.08, dist);
  vec3 snowColor = vec3(0.953, 0.929, 0.886);

  gl_FragColor = vec4(snowColor, soft * vAlpha * 0.88);
}
