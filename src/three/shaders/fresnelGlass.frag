precision highp float;

varying vec3 vNormalView;
varying vec3 vViewPos;

void main() {
  vec3 N = normalize(vNormalView);
  vec3 V = normalize(vViewPos);
  float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.8);

  vec3 rimColor = mix(vec3(0.624, 0.722, 0.784), vec3(0.953, 0.929, 0.886), fresnel);
  float alpha = clamp(0.08 + fresnel * 0.72, 0.08, 0.82);

  gl_FragColor = vec4(rimColor, alpha);
}
