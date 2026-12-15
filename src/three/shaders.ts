/* GLSL kept as plain strings — no loader plugin, no extra build step. */

export const particleVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uDisperse;

  attribute float aScale;
  attribute float aSeed;

  varying float vMix;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float r = length(p);

    // Swirl around Y, a little faster the further out a point sits
    float ang = uTime * 0.055 * (0.6 + r * 0.22) + aSeed * 0.8;
    float c = cos(ang);
    float s = sin(ang);
    p.xz = mat2(c, -s, s, c) * p.xz;

    // Breathing, plus a per-point wobble so the shell never looks rigid
    float wob = sin(uTime * 0.7 + aSeed * 11.0) * 0.045;
    p *= 1.0 + wob + uDisperse * (0.5 + aSeed * 2.2);

    vMix = clamp((r - 1.55) / 1.45, 0.0, 1.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale / max(-mv.z, 0.1);

    vAlpha = (1.0 - uDisperse) * (0.5 + aScale * 0.5);
  }
`;

export const particleFrag = /* glsl */ `
  precision mediump float;

  uniform vec3 uWarm;
  uniform vec3 uCool;

  varying float vMix;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = dot(uv, uv);
    if (d > 0.25) discard;

    float falloff = smoothstep(0.25, 0.0, d);
    vec3 col = mix(uWarm, uCool, vMix);

    gl_FragColor = vec4(col, falloff * vAlpha);
  }
`;

export const gridVert = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const gridFrag = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform vec3 uColor;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv * vec2(52.0, 36.0);
    uv.y += uTime * 0.55;

    vec2 f = fract(uv);
    vec2 line = smoothstep(0.0, 0.04, f) * smoothstep(0.0, 0.04, 1.0 - f);
    float grid = 1.0 - min(line.x, line.y);

    // Band-limited: visible only in the middle distance, gone before the horizon
    // and gone before the near edge, so it never crosses the headline.
    float depth = smoothstep(0.08, 0.3, vUv.y) * smoothstep(0.78, 0.42, vUv.y);
    float side = smoothstep(0.0, 0.26, vUv.x) * smoothstep(1.0, 0.74, vUv.x);

    float a = grid * depth * side * 0.17;
    if (a < 0.002) discard;

    gl_FragColor = vec4(uColor, a);
  }
`;
