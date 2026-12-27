export const echoFragmentShader = /* glsl */ `
  varying vec3 norm, pos, view;

  void main() {
    float light = clamp(dot(normalize(norm), normalize(vec3(0.3, 0.6, 0.9))), 0.0, 1.0);
    vec3 dark = vec3(0.035 + 0.065 * light);
    float stripe = abs(fract((pos.z + 0.005) * 10.0) - 0.5);
    float rib = smoothstep(0.441, 0.466, stripe);
    vec3 c = mix(dark, vec3(0.91, 0.90, 0.85), rib);
    if (pos.z > 0.999) c = vec3(0.895, 0.89, 0.873);
    if (pos.z < 0.082) c = vec3(1.0, 0.245, 0.105);
    gl_FragColor = vec4(c, 1.0);
  }
`
