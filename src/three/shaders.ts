/* GLSL kept as plain strings — no loader plugin, no extra build step. */

/** How many click-waves can be in flight at once. Mirrored in ParticleCore. */
export const WAVE_SLOTS = 3;

export const particleVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uDisperse;
  uniform float uGrab;
  // xyz = the direction the click came from, w = seconds since it landed (<0 = idle)
  uniform vec4 uWaves[${WAVE_SLOTS}];

  attribute float aScale;
  attribute float aSeed;
  attribute float aBand;

  varying float vMix;
  varying float vAlpha;
  varying float vFlash;

  void main() {
    vec3 p = position;
    float r = length(p);

    // Differential rotation: the disc runs faster than the shell, the way a
    // real accretion disc does. That difference is most of what sells it.
    float rate = mix(0.075, 0.16, aBand);
    float ang = uTime * rate + aSeed * 0.6;
    float c = cos(ang);
    float s = sin(ang);
    p.xz = mat2(c, -s, s, c) * p.xz;

    // Breathing, plus a per-point wobble so the shell never looks rigid
    float wob = sin(uTime * 0.6 + aSeed * 11.0) * 0.016;
    p *= 1.0 + wob;

    vec3 nd = normalize(p);

    // ── Click waves ────────────────────────────────────────────────────────
    float flash = 0.0;
    for (int i = 0; i < ${WAVE_SLOTS}; i++) {
      float age = uWaves[i].w;
      if (age < 0.0) continue;

      float front = age * 4.6;
      float d = r - front;
      float amp = exp(-d * d * 1.9) * exp(-age * 1.6);

      // Points facing the click move most, so the pulse reads as directional
      float face = 0.4 + 0.6 * max(dot(nd, uWaves[i].xyz), 0.0);

      p += nd * amp * 0.8 * face;
      flash += amp * face;
    }
    vFlash = min(flash, 1.6);

    // Held pointer draws the field in a touch, then it springs back on release
    p *= 1.0 - uGrab * 0.05;

    // Scroll push-out
    p *= 1.0 + uDisperse * (0.5 + aSeed * 2.2);

    vMix = clamp((r - 1.9) / 1.7, 0.0, 1.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * (1.0 + vFlash * 0.7) / max(-mv.z, 0.1);

    vAlpha = (1.0 - uDisperse) * (0.5 + aScale * 0.6);
  }
`;

export const particleFrag = /* glsl */ `
  precision mediump float;

  uniform vec3 uWarm;
  uniform vec3 uCool;

  varying float vMix;
  varying float vAlpha;
  varying float vFlash;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = dot(uv, uv);
    if (d > 0.25) discard;

    // Tight core with a soft skirt reads as a light source, not a dot
    float core = smoothstep(0.25, 0.0, d);
    float falloff = core * core;

    vec3 col = mix(uWarm, uCool, vMix);
    col = mix(col, vec3(1.0), vFlash * 0.55);

    gl_FragColor = vec4(col, falloff * vAlpha * (1.0 + vFlash));
  }
`;

/** Rim light on a back-faced sphere — the atmosphere halo around the globe. */
export const atmosphereVert = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vEye;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vEye = normalize(mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const atmosphereFrag = /* glsl */ `
  precision mediump float;

  uniform vec3 uColor;
  uniform float uPower;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vEye;

  void main() {
    float f = pow(1.0 - abs(dot(vNormal, vEye)), uPower);
    gl_FragColor = vec4(uColor, f * uIntensity);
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
