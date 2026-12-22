import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/*
 * Opening stage: a curved wall of lacquered fins in a dark studio room.
 *
 * Layers:
 *   background  shader backdrop with cobalt / warm pools that drift with the pointer
 *   middle      instanced fin wall (88% pearl metal, sparse cobalt and orange fins)
 *   foreground  four large dark fins placed against the view frustum
 *   air         slow dust points
 *
 * The pointer bends a soft wave through the wall; scrolling pushes the camera
 * through the parting fins. One useFrame drives every motion, so React never
 * re-renders per frame. Everything is procedural: no fetched assets.
 */

export type OpeningPointer = MutableRefObject<{ x: number; y: number }>

type OpeningSceneProps = {
  lite: boolean
  active: boolean
  pointer: OpeningPointer
  scroll: MutableRefObject<number>
  onReady: () => void
  onFail: () => void
}

const BG = '#07090e'
const FLOOR_Y = -4.15
const WALL_WIDTH = 15.6
const CAMERA_FOV = 38
const CAMERA_REST_DESKTOP = 8.9
const CAMERA_REST_MOBILE = 10.6
const WALL_COUNTS = { full: 84, lite: 40 }
const FOREGROUND_COUNT = 4

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)
const easeInOutCubic = (t: number) => {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function makeRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

type Blade = {
  x: number
  z: number
  rotY: number
  height: number
  phase: number
  color: THREE.Color
}

const PEARL = new THREE.Color('#ded8cc')
const PEARL_DIM = new THREE.Color('#b7b1a5')
const COBALT = new THREE.Color('#3a4dff')
const ORANGE = new THREE.Color('#ff7a2f')

function buildWall(count: number): Blade[] {
  const rand = makeRandom(20260422)
  const blades: Blade[] = []
  for (let i = 0; i < count; i++) {
    const u = count > 1 ? i / (count - 1) - 0.5 : 0
    const x = u * WALL_WIDTH
    const z = -2.0 + 0.05 * x * x
    const r = rand()
    const color = r < 0.055 ? COBALT : r < 0.085 ? ORANGE : r > 0.8 ? PEARL_DIM : PEARL
    blades.push({
      x,
      z,
      rotY: -Math.atan(0.1 * x),
      height: 7.2 + rand() * 1.15,
      phase: rand() * Math.PI * 2,
      color,
    })
  }
  return blades
}

const FOREGROUND: Array<{ side: number; u: number; dz: number; lean: number; h: number }> = [
  { side: -1, u: 1.05, dz: 0.28, lean: 0.05, h: 1.55 },
  { side: -1, u: 1.26, dz: -0.2, lean: 0.09, h: 1.75 },
  { side: 1, u: 0.94, dz: 0.18, lean: -0.05, h: 1.5 },
  { side: 1, u: 1.17, dz: -0.26, lean: -0.085, h: 1.72 },
]

const BACKDROP_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const BACKDROP_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec3 col = mix(vec3(0.014, 0.017, 0.026), vec3(0.030, 0.035, 0.052), smoothstep(0.0, 1.0, uv.y));

    /* cobalt pool, upper right */
    vec2 c1 = (uv - vec2(0.72 + uPointer.x * 0.035, 0.64 + uPointer.y * 0.03)) * vec2(1.75, 1.0);
    col += vec3(0.075, 0.11, 0.52) * exp(-dot(c1, c1) * 5.2) * (0.9 + 0.08 * sin(uTime * 0.22));

    /* warm pool, lower left */
    vec2 c2 = (uv - vec2(0.18 + uPointer.x * 0.02, 0.26)) * vec2(1.4, 1.0);
    col += vec3(0.34, 0.15, 0.06) * exp(-dot(c2, c2) * 7.0) * (0.82 + 0.08 * cos(uTime * 0.18));

    /* cool haze behind the wall */
    col += vec3(0.045, 0.055, 0.10) * smoothstep(0.32, 0.88, uv.y) * (1.0 - abs(uv.x - 0.5) * 1.15);

    /* vignette */
    float v = smoothstep(1.0, 0.28, length((uv - 0.5) * vec2(1.25, 1.15)));
    col *= 0.55 + 0.45 * v;

    gl_FragColor = vec4(col, 1.0);
  }
`

function Scene({
  lite,
  pointer,
  scroll,
  onReady,
}: {
  lite: boolean
  pointer: OpeningPointer
  scroll: MutableRefObject<number>
  onReady: () => void
}) {
  const size = useThree((state) => state.size)
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)

  const wallRef = useRef<THREE.InstancedMesh>(null)
  const fgRef = useRef<THREE.InstancedMesh>(null)
  const dustRef = useRef<THREE.Points>(null)
  const readyRef = useRef(false)
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  const count = lite ? WALL_COUNTS.lite : WALL_COUNTS.full
  const wall = useMemo(() => buildWall(count), [count])

  const geometry = useMemo(() => new RoundedBoxGeometry(0.19, 1, 0.64, 2, 0.035), [])
  const fgGeometry = useMemo(() => new RoundedBoxGeometry(0.22, 1, 0.72, 2, 0.045), [])

  const wallMaterial = useMemo(
    () =>
      lite
        ? new THREE.MeshStandardMaterial({
            color: '#ffffff',
            metalness: 0.88,
            roughness: 0.32,
            envMapIntensity: 1.0,
          })
        : new THREE.MeshPhysicalMaterial({
            color: '#ffffff',
            metalness: 0.9,
            roughness: 0.27,
            clearcoat: 0.55,
            clearcoatRoughness: 0.22,
            envMapIntensity: 1.05,
          }),
    [lite]
  )

  const fgMaterial = useMemo(
    () =>
      lite
        ? new THREE.MeshStandardMaterial({
            color: '#161922',
            metalness: 0.8,
            roughness: 0.34,
            envMapIntensity: 0.85,
          })
        : new THREE.MeshPhysicalMaterial({
            color: '#161922',
            metalness: 0.85,
            roughness: 0.26,
            clearcoat: 0.5,
            clearcoatRoughness: 0.25,
            envMapIntensity: 1,
          }),
    [lite]
  )

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
    }),
    []
  )

  const dustGeometry = useMemo(() => {
    const n = lite ? 90 : 220
    const rand = makeRandom(77031)
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (rand() - 0.5) * 17
      arr[i * 3 + 1] = -4 + rand() * 9.5
      arr[i * 3 + 2] = -2 + rand() * 9.5
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [lite])

  const smooth = useRef({ x: 0, y: 0 })
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const lookAt = useMemo(() => new THREE.Vector3(), [])

  /* Dispose GPU objects when the stage unmounts. */
  useEffect(
    () => () => {
      geometry.dispose()
      fgGeometry.dispose()
      wallMaterial.dispose()
      fgMaterial.dispose()
      dustGeometry.dispose()
    },
    [geometry, fgGeometry, wallMaterial, fgMaterial, dustGeometry]
  )

  /* Per-instance colours and dynamic matrix usage. */
  useLayoutEffect(() => {
    const mesh = wallRef.current
    if (!mesh) return
    wall.forEach((blade, index) => mesh.setColorAt(index, blade.color))
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    if (fgRef.current) fgRef.current.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  }, [wall])

  /* Procedural studio environment for real reflections, built once. */
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const envScene = new THREE.Scene()
    envScene.background = new THREE.Color('#030409')
    const panels = [
      { rgb: [1.0, 0.84, 0.66], k: 3.6, pos: [-7, 4, 5], size: [7, 6], look: [0, 0.5, 0] },
      { rgb: [0.3, 0.42, 1.0], k: 3.8, pos: [7.5, 2.5, 3], size: [5, 7.5], look: [0, 0.4, 0] },
      { rgb: [0.95, 0.97, 1.0], k: 2.2, pos: [0, 9, 0.5], size: [11, 1.6], look: [0, 0, 0] },
      { rgb: [0.32, 0.38, 0.85], k: 1.4, pos: [0, 1, -9], size: [15, 8], look: [0, 1, 0] },
      { rgb: [1.0, 0.45, 0.2], k: 2.2, pos: [-4.5, -2.5, 4], size: [3.5, 3.5], look: [0, 0, 0] },
      { rgb: [0.75, 0.8, 0.95], k: 1.2, pos: [6, 3, -5], size: [2, 8], look: [0, 0, 0] },
    ]
    const disposables: Array<{ dispose: () => void }> = []
    panels.forEach((panel) => {
      const g = new THREE.PlaneGeometry(panel.size[0], panel.size[1])
      const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
      m.color.setRGB(panel.rgb[0] * panel.k, panel.rgb[1] * panel.k, panel.rgb[2] * panel.k)
      const mesh = new THREE.Mesh(g, m)
      mesh.position.set(panel.pos[0], panel.pos[1], panel.pos[2])
      mesh.lookAt(panel.look[0], panel.look[1], panel.look[2])
      envScene.add(mesh)
      disposables.push(g, m)
    })
    const target = pmrem.fromScene(envScene, 0.04)
    scene.environment = target.texture
    return () => {
      scene.environment = null
      target.dispose()
      pmrem.dispose()
      disposables.forEach((item) => item.dispose())
    }
  }, [gl, scene])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const mesh = wallRef.current
    const fg = fgRef.current
    if (!mesh || !fg) return

    const aspect = size.width / Math.max(1, size.height)
    const aspectK = clamp01((aspect - 0.55) / 0.85)
    const fitX = THREE.MathUtils.lerp(0.46, 1, aspectK)
    const restZ = THREE.MathUtils.lerp(CAMERA_REST_MOBILE, CAMERA_REST_DESKTOP, aspectK)

    const progress = easeInOutCubic(clamp01(scroll.current))

    /* Damped pointer */
    const k = 1 - Math.exp(-dt * 3.2)
    smooth.current.x += (pointer.current.x - smooth.current.x) * k
    smooth.current.y += (pointer.current.y - smooth.current.y) * k
    const px = smooth.current.x
    const py = smooth.current.y

    /* Entrance settle: the camera eases forward from a deeper, offset start. */
    const settle = easeOutCubic(clamp01(t / 1.6))

    /* Controlled camera move: parallax at rest, push through on scroll. */
    const cam = camera as THREE.PerspectiveCamera
    cam.position.set(
      px * 0.95 - (1 - settle) * 1.05,
      0.55 + py * 0.42 + progress * 0.7 + (1 - settle) * 0.3,
      restZ + (1 - settle) * 2.6 - progress * 3.4
    )
    lookAt.set(-px * 1.1, 0.35 + progress * 0.45, -1)
    cam.lookAt(lookAt)
    cam.updateMatrixWorld()

    /* Fin wall: staggered rise, pointer wave, spread on scroll. */
    const pointerWorldX = px * WALL_WIDTH * 0.42 * fitX
    const spread = 1 + progress * 0.95
    const growWindow = lite ? 0.012 : 0.0105
    for (let i = 0; i < count; i++) {
      const blade = wall[i]
      const grow = easeOutCubic(clamp01((t - i * growWindow) / 0.9))
      const dx = blade.x * fitX - pointerWorldX
      const influence = Math.exp(-(dx * dx) / 3.4)
      const idle = Math.sin(t * 0.55 + blade.x * 0.42 + blade.phase * 0.4) * 0.32
      const lift = (idle + influence * 1.55) * (1 - progress * 0.75)
      const height = Math.max(0.001, (blade.height + lift * 0.5) * grow)

      dummy.position.set(
        blade.x * fitX * spread,
        FLOOR_Y + height / 2,
        blade.z + influence * 0.42 * grow * (1 - progress * 0.6) + progress * 0.25
      )
      dummy.rotation.set(
        0,
        blade.rotY * (1 + progress * 0.4),
        (blade.x / (WALL_WIDTH * 0.5)) * progress * 0.28 - dx * influence * 0.028
      )
      dummy.scale.set(1 + influence * 0.22, height, 1 + influence * 0.12)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true

    /* Foreground fins placed against the view frustum, sliding out on scroll. */
    const dist = 4.35
    const halfH = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * dist
    const halfW = halfH * aspect
    const slide = 1 + progress * 2.4
    for (let j = 0; j < FOREGROUND_COUNT; j++) {
      const fin = FOREGROUND[j]
      dummy.position.set(
        fin.side * halfW * fin.u * slide - px * 0.22,
        0.5 + py * 0.12,
        restZ - dist + fin.dz
      )
      dummy.rotation.set(0, fin.side * -0.32, fin.lean - px * 0.014 * fin.side)
      dummy.scale.set(1, halfH * 2 * fin.h * (0.4 + 0.6 * settle), 1)
      dummy.updateMatrix()
      fg.setMatrixAt(j, dummy.matrix)
    }
    fg.instanceMatrix.needsUpdate = true

    /* Slow dust drift */
    const dust = dustRef.current
    if (dust) {
      dust.rotation.y = t * 0.015 + px * 0.08
      dust.position.y = Math.sin(t * 0.18) * 0.22
    }

    uniforms.uTime.value = t
    uniforms.uPointer.value.set(px, py)

    if (!readyRef.current) {
      readyRef.current = true
      onReadyRef.current()
    }
  })

  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 13, 34]} />

      <mesh position={[0, 1.5, -9]} renderOrder={-2}>
        <planeGeometry args={[48, 26]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={BACKDROP_VERTEX}
          fragmentShader={BACKDROP_FRAGMENT}
          depthWrite={false}
          fog={false}
        />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, 0]} renderOrder={-1}>
        <planeGeometry args={[70, 46]} />
        <meshStandardMaterial color="#0a0c12" metalness={0.78} roughness={0.32} envMapIntensity={0.9} />
      </mesh>

      <instancedMesh ref={wallRef} args={[geometry, wallMaterial, count]} frustumCulled={false} />
      <instancedMesh
        ref={fgRef}
        args={[fgGeometry, fgMaterial, FOREGROUND_COUNT]}
        frustumCulled={false}
      />

      <points ref={dustRef} geometry={dustGeometry} frustumCulled={false}>
        <pointsMaterial
          color="#f3eee5"
          size={lite ? 0.024 : 0.02}
          sizeAttenuation
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </points>

      <ambientLight intensity={0.22} color="#b6bdd2" />
      <directionalLight position={[-7, 6, 6]} intensity={1.2} color="#ffd9b0" />
      <pointLight position={[6.5, 3, 4.5]} intensity={18} distance={24} decay={2} color="#4a63ff" />
      <pointLight position={[-5, -2.5, 5.5]} intensity={9} distance={18} decay={2} color="#ff8a45" />
    </>
  )
}

export default function OpeningScene({ lite, active, pointer, scroll, onReady, onFail }: OpeningSceneProps) {
  const onFailRef = useRef(onFail)
  onFailRef.current = onFail
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  return (
    <Canvas
      className="opening-canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={lite ? 1 : [1, 1.75]}
      camera={{ fov: CAMERA_FOV, near: 0.1, far: 60, position: [0, 0.55, 8.9] }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.1
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault()
            onFailRef.current()
          },
          false
        )
      }}
    >
      <Scene lite={lite} pointer={pointer} scroll={scroll} onReady={() => onReadyRef.current()} />
    </Canvas>
  )
}
