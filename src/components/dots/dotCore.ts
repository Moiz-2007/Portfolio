import * as THREE from 'three'

/*
 * Shared core for the dot-matrix artwork reveal.
 *
 * A flat cover field is scattered as the project card enters the viewport.
 * It is used only for the project card reveal.
 */

export const DOT_PLANE = {
  width: 14,
  height: 9.5,
  rotation: [-0.42, 0, 0.04] as [number, number, number],
  position: [0, -0.1, 0] as [number, number, number],
  fov: 45,
}

function seededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

/** Flat cover field for the project-artwork reveal. */
export function buildRevealGeometry(nx = 180, ny = 124): THREE.BufferGeometry {
  const count = nx * ny
  const position = new Float32Array(count * 3)
  const uv = new Float32Array(count * 2)
  const seeds = new Float32Array(count)
  const rand = seededRandom(0x1a2b3c)
  const stepX = DOT_PLANE.width / (nx - 1)
  const stepY = DOT_PLANE.height / (ny - 1)

  for (let j = 0; j < ny; j++) {
    const y = -DOT_PLANE.height / 2 + j * stepY
    for (let i = 0; i < nx; i++) {
      const index = j * nx + i
      position[index * 3] = -DOT_PLANE.width / 2 + i * stepX
      position[index * 3 + 1] = y
      position[index * 3 + 2] = 0
      uv[index * 2] = i / (nx - 1)
      uv[index * 2 + 1] = j / (ny - 1)
      seeds[index] = rand()
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
  geometry.setAttribute('aUv', new THREE.BufferAttribute(uv, 2))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  return geometry
}

export const revealVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uRefDepth;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec3 uColorBase;
  uniform vec3 uColorAccent;

  attribute vec2 aUv;
  attribute float aSeed;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 pos = position.xy;
    float seed = aSeed;

    float wave = sin(pos.x * 0.8 + uTime * 0.7) * 0.09
               + cos(pos.y * 1.1 - uTime * 0.5) * 0.08;

    /* Diagonal dissolve, staggered per dot. */
    float sweep = clamp(aUv.x * 0.55 + (1.0 - aUv.y) * 0.45, 0.0, 1.0);
    float local = clamp(uReveal * 1.65 - sweep * 0.45 - seed * 0.2, 0.0, 1.0);
    local = local * local * (3.0 - 2.0 * local);

    vec2 dir = normalize(pos + vec2(1e-4));
    pos += dir * local * (1.4 + seed * 2.6);
    pos.x += (seed - 0.5) * local * 1.2;
    float z = wave * (1.0 - local) + local * (0.6 + seed * 1.2);

    vec3 color = uColorBase;
    if (seed > 0.9) color = uColorAccent;
    vColor = color;

    float edge = smoothstep(0.0, 0.06, aUv.x) * smoothstep(0.0, 0.06, 1.0 - aUv.x)
               * smoothstep(0.0, 0.06, aUv.y) * smoothstep(0.0, 0.06, 1.0 - aUv.y);
    vAlpha = (1.0 - local) * (0.62 + 0.35 * seed) * edge;

    vec4 mvPosition = modelViewMatrix * vec4(pos.x, pos.y, z, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float atten = clamp(uRefDepth / max(-mvPosition.z, 0.1), 0.5, 1.8);
    gl_PointSize = uSize * (1.0 - local * 0.65) * (0.75 + seed * 0.4) * atten * uPixelRatio;
  }
`

export const dotFragmentShader = /* glsl */ `
  precision highp float;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float disc = 1.0 - smoothstep(0.34, 0.5, d);
    if (disc <= 0.002 || vAlpha <= 0.002) discard;
    gl_FragColor = vec4(vColor, disc * vAlpha);
  }
`
