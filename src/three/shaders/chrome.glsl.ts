export const objectVertexShader = /* glsl */ `
  varying vec3 norm, pos, view;
  void main() {
    vec4 v = modelViewMatrix * vec4(position, 1.0);
    norm = normalMatrix * normal;
    pos = position;
    view = v.xyz;
    gl_Position = projectionMatrix * v;
  }
`

export const chromeFragmentShader = /* glsl */ `
  varying vec3 norm, pos, view;
  uniform float t;

  void main() {
    vec3 n = normalize(norm);
    vec3 r = reflect(normalize(view), n);
    float f = pow(1.0 - abs(n.z), 3.0);
    float band = sin(r.y * 8.0 + sin(r.x * 4.0 + 0.4 * t) * 1.8 + r.z * 1.3);
    float b = smoothstep(-0.05, 0.08, band);
    float strip = pow(1.0 - abs(sin(13.0 * r.x + 4.0 * r.z)), 3.0);
    vec3 silver = mix(vec3(0.025), vec3(0.95, 0.94, 0.93), b * (0.72 + 0.27 * r.x));
    silver += vec3(0.93, 0.94, 1.0) * (strip + 0.53 * f);
    silver = mix(silver, vec3(1.0, 0.22, 0.095), smoothstep(0.34, 0.49, -r.y) * smoothstep(0.01, 0.22, band));
    gl_FragColor = vec4(silver, 1.0);
  }
`
