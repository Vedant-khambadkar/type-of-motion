import { NOISE_GLSL } from './noise.glsl'

export const screenVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

export const inkFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float t, progress, aspect, pulse, focus, reveal;
  uniform vec2 pointer, windowSize;
  uniform sampler2D paper, letters;

  ${NOISE_GLSL}

  float glyph(vec2 uv) {
    return texture2D(letters, clamp(uv, 0.0001, 0.9999)).r;
  }

  void main() {
    vec2 q = (vUv - 0.5) / windowSize + 0.5;
    if (min(min(q.x, q.y), min(1.0 - q.x, 1.0 - q.y)) < 0.0) discard;

    vec2 uv = q;
    vec2 m = (pointer - 0.5) / windowSize + 0.5;
    vec2 center = mix(vec2(0.5 + 0.13 * sin(t * 0.48), 0.5 + 0.14 * cos(t * 0.63)), m, 0.43 + 0.4 * focus);
    float grain = (hash(gl_FragCoord.xy) - 0.5) * 0.046;

    if (reveal < 0.5) {
      // Keep the perimeter locked to the poster while the middle folds.
      vec2 d = q - center;
      float lens = exp(-dot(d, d) * 8.0);
      float phase = progress * 5.3 + t * 0.77;
      float s = sin(q.y * 9.6 + phase + d.x * 4.0);
      float a = (1.25 + 0.47 * sin(t * 0.95) + progress * 1.7 + focus * 1.1) * lens;
      float ca = cos(a), sa = sin(a);
      vec2 spin = mat2(ca, sa, -sa, ca) * d - d;
      vec2 warp = spin + vec2(0.058 * s, 0.02 * cos(phase + q.x * 10.0));
      uv += warp * smoothstep(0.0, 0.055, q.x * (1.0 - q.x) * q.y * (1.0 - q.y));
      vec2 delta = vec2((0.001 + 0.006 * pulse + 0.009 * focus) * lens, 0.0);
      vec3 mask = vec3(glyph(uv - delta), glyph(uv), glyph(uv + delta));
      vec3 col = mix(vec3(0.956, 0.953, 0.933), vec3(0.054), mask);
      gl_FragColor = vec4(col + grain, 1.0);
    } else {
      float drift = noise(uv * vec2(5.0, 7.0) + vec2(t * 0.18, -t * 0.07));
      float edge = noise(uv * 17.0 - t * 0.1) * 0.046 + drift * 0.16;
      float scroll = smoothstep(-0.44, -0.08, progress);
      float unfold = max(focus, smoothstep(0.015, 0.36, progress));
      float windowMask = 1.0 - smoothstep(0.19, 0.44, length((q - m) * vec2(1.0, 0.8)));
      float disturb = sin(q.y * 27.0 + t * 1.7) * (0.015 * pulse + 0.009 * focus);
      uv.x += disturb * windowMask + 0.085 * (drift - 0.5) * (1.0 - scroll);
      float printMask = glyph(uv);
      vec2 img = (vUv - 0.5) * vec2(min(1.0, aspect), min(1.0, 1.0 / aspect));
      img *= 0.96 - 0.055 * unfold;
      img += vec2(0.5, 0.55) + 0.035 * (pointer - 0.5);
      img.y += disturb * 0.25;
      float visible = 1.0 - smoothstep(scroll * 1.34 - 0.15, scroll * 1.34, q.x + edge);
      vec3 photo = texture2D(paper, img).rgb;
      float radius = length((q - 0.5) * vec2(0.92, 0.85));
      float cut = 1.0 - smoothstep(unfold * 0.92, unfold * 0.92 + 0.05, radius + edge);
      float alpha = max(printMask, cut);
      vec3 color = mix(vec3(0.035), photo, visible);
      gl_FragColor = vec4(color + grain, alpha);
    }
  }
`
