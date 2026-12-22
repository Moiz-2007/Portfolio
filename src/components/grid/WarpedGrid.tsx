import { useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { hasWebGL, prefersReducedMotion } from '../../lib/capabilities'

/*
 * PHASE STRUCTURE — one continuous interactive displacement grid.
 *
 * A single subdivided plane is bent in the vertex shader by a smooth
 * Gaussian well with a raised rim. Lines are derived in the fragment shader
 * from UV space with fwidth-based anti-aliasing, so line spacing stays even
 * regardless of how far the surface is pushed. No geometry is rebuilt and no
 * React state is touched per frame.
 *
 * The plane is far wider than the viewport, so its borders never appear.
 * Displacement is bounded and applied at full strength across the whole
 * visible surface: the well follows the pointer into every corner. A narrow
 * guard only fades the outermost plane border, well outside the camera view.
 * The pointer is sampled against the real canvas rectangle, then unprojected
 * onto the mesh's own local plane.
 */

/** Pointer in normalized canvas space: 0,0 = bottom-left, 1,1 = top-right. */
type PointerState = MutableRefObject<{ x: number; y: number; active: boolean }>

/** Rest position of the well, in plane-local units. */
const REST_CENTER = new THREE.Vector2(-1.1, 0.4)

/* Plane is far larger than the camera frustum on every side, so its tilted
   border never enters the viewport, even at the extreme screen corners. */
const PLANE_WIDTH = 48
const PLANE_HEIGHT = 32

/* The well centre may travel to the visible corners of the plane. */
const CENTER_LIMIT_X = 6
const CENTER_LIMIT_Y = 4.4

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uCenter;
  uniform float uAmplitude;
  uniform float uRadius;
  uniform float uPulse;

  varying vec2 vUv;
  varying vec2 vPos;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec2 p = pos.xy;

    /* Only the outermost plane border fades; the camera never sees it. */
    float border = smoothstep(22.0, 24.0, abs(p.x)) + smoothstep(14.0, 16.0, abs(p.y));
    float falloff = 1.0 - clamp(border, 0.0, 1.0);

    /* The well sits under the pointer, anywhere on the visible surface. */
    vec2 delta = p - uCenter;
    float t = length(delta) / uRadius;
    float well = exp(-t * t * 2.2);
    float rimT = (t - 1.0) * 2.6;
    float rim = exp(-rimT * rimT);

    /* Bounded displacement keeps line spacing even across the whole surface. */
    float lift = min(well * uAmplitude * (1.0 + uPulse * 0.08), uAmplitude);
    pos.z -= lift * falloff;
    pos.z += rim * uAmplitude * 0.18 * falloff;

    /* Subtle global breathing, present everywhere on the surface. */
    pos.z += sin(uTime * 0.28 + p.x * 0.55 + p.y * 0.4) * 0.03 * falloff;

    vPos = p;
    vDepth = pos.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uLineColor;
  uniform vec3 uBaseColor;
  uniform vec2 uGridCount;
  uniform vec2 uResolution;
  uniform float uTime;

  varying vec2 vUv;
  varying vec2 vPos;
  varying float vDepth;

  float gridLine(vec2 uv, vec2 count) {
    vec2 coord = uv * count;
    vec2 g = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), vec2(0.0001));
    return 1.0 - min(min(g.x, g.y), 1.0);
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    float minor = gridLine(vUv, uGridCount);
    float major = gridLine(vUv, uGridCount / 6.0);
    float line = max(minor * 0.55, major * 0.95);

    /* Plane border fade is far outside the viewport; kept as a safety net. */
    vec2 edge = smoothstep(vec2(0.0), vec2(0.03), vUv)
      * smoothstep(vec2(0.0), vec2(0.03), 1.0 - vUv);
    float edgeFade = edge.x * edge.y;

    /* Lines read at the same strength to all four edges; the centre only
       gains a small emphasis so the well still leads the composition. */
    float centre = smoothstep(9.0, 1.2, length(vPos * vec2(0.8, 1.0)));
    float presence = 0.72 + centre * 0.28;
    float slope = clamp(length(vec2(dFdx(vDepth), dFdy(vDepth))) * 2.0, 0.0, 1.0);
    float depthLight = smoothstep(-1.55, 0.3, vDepth);
    float depthShade = 0.48 + depthLight * 0.52 + slope * 1.25;

    vec3 color = uBaseColor * (0.74 + depthLight * 0.46);
    color += uLineColor * line * edgeFade * presence * depthShade;
    color = clamp(color, 0.0, 1.0);

    vec2 grainUv = gl_FragCoord.xy / max(uResolution, vec2(1.0)) * 900.0;
    float grain = hash(grainUv + fract(uTime) * 7.0) - 0.5;
    color += grain * 0.012;

    float lineAlpha = line * edgeFade * presence * (0.75 + slope * 0.6);
    float alpha = clamp(lineAlpha + 0.55 * edgeFade * (0.55 + centre * 0.45), 0.0, 1.0);

    gl_FragColor = vec4(color, alpha);
  }
`

function Scene({ pointer, reduced }: { pointer: PointerState; reduced: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const smooth = useRef(new THREE.Vector2(REST_CENTER.x, REST_CENTER.y))
  const { size, gl, camera } = useThree()

  const work = useMemo(
    () => ({
      raycaster: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
      inverse: new THREE.Matrix4(),
      origin: new THREE.Vector3(),
      direction: new THREE.Vector3(),
      hit: new THREE.Vector3(),
    }),
    []
  )

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uCenter: { value: new THREE.Vector2(REST_CENTER.x, REST_CENTER.y) },
      uAmplitude: { value: 1.5 },
      uRadius: { value: 2.1 },
      uPulse: { value: 0 },
      uLineColor: { value: new THREE.Color('#9aa2b4') },
      uBaseColor: { value: new THREE.Color('#080a0f') },
      uGridCount: {
        value: new THREE.Vector2(
          Math.round((120 * PLANE_WIDTH) / 14),
          Math.round((82 * PLANE_HEIGHT) / 9.5)
        ),
      },
    }),
    []
  )

  useEffect(() => {
    const dpr = gl.getPixelRatio()
    uniforms.uResolution.value.set(size.width * dpr, size.height * dpr)
  }, [size, gl, uniforms])

  useFrame((state, delta) => {
    if (reduced) return
    const mesh = meshRef.current
    const targetX = pointer.current.active ? 0 : REST_CENTER.x
    const targetY = pointer.current.active ? 0 : REST_CENTER.y

    let target = work.hit.set(targetX, targetY, 0)

    if (pointer.current.active && mesh) {
      /* Canvas-normalized pointer -> NDC -> ray -> plane-local hit point. */
      work.ndc.set(pointer.current.x * 2 - 1, pointer.current.y * 2 - 1)
      mesh.updateMatrixWorld()
      work.inverse.copy(mesh.matrixWorld).invert()
      work.raycaster.setFromCamera(work.ndc, camera)
      work.origin.copy(work.raycaster.ray.origin).applyMatrix4(work.inverse)
      work.direction.copy(work.raycaster.ray.direction).transformDirection(work.inverse)

      if (Math.abs(work.direction.z) > 1e-5) {
        const t = -work.origin.z / work.direction.z
        if (t > 0) {
          work.hit.copy(work.origin).addScaledVector(work.direction, t)
        }
      }

      target = work.hit
      target.x = THREE.MathUtils.clamp(target.x, -CENTER_LIMIT_X, CENTER_LIMIT_X)
      target.y = THREE.MathUtils.clamp(target.y, -CENTER_LIMIT_Y, CENTER_LIMIT_Y)
    }

    const step = Math.min(delta, 0.05)
    const rate = pointer.current.active ? 10 : 4.5
    const k = 1 - Math.exp(-step * rate)

    smooth.current.x += (target.x - smooth.current.x) * k
    smooth.current.y += (target.y - smooth.current.y) * k

    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uCenter.value.copy(smooth.current)
    uniforms.uPulse.value =
      Math.sin(state.clock.elapsedTime * 0.45) * 0.65 +
      Math.sin(state.clock.elapsedTime * 0.19 + 1.3) * 0.35
  })

  return (
    <mesh ref={meshRef} rotation={[-0.42, 0, 0.04]} position={[0, -0.1, 0]}>
      <planeGeometry args={[PLANE_WIDTH, PLANE_HEIGHT, 288, 192]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

export default function WarpedGrid() {
  const hostRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const lastClient = useRef({ x: 0, y: 0 })
  const [usable, setUsable] = useState(false)
  const [reduced] = useState(() => prefersReducedMotion())
  const [inView, setInView] = useState(true)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (hasWebGL()) setUsable(true)
  }, [])

  useEffect(() => {
    if (!usable || reduced) return
    const host = hostRef.current
    if (!host) return

    /* Always map against the real canvas box, never the window. */
    const update = (clientX: number, clientY: number) => {
      const canvas = host.querySelector('canvas')
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const x = (clientX - rect.left) / rect.width
      const y = 1 - (clientY - rect.top) / rect.height

      if (x < 0 || x > 1 || y < 0 || y > 1) {
        pointer.current.active = false
        return
      }

      pointer.current.x = THREE.MathUtils.clamp(x, 0, 1)
      pointer.current.y = THREE.MathUtils.clamp(y, 0, 1)
      pointer.current.active = true
    }

    const onMove = (event: PointerEvent) => {
      lastClient.current.x = event.clientX
      lastClient.current.y = event.clientY
      update(event.clientX, event.clientY)
    }

    const onLeave = () => {
      pointer.current.active = false
    }

    /* Scroll and resize move the canvas box; re-map the last point. */
    const onViewportChange = () => update(lastClient.current.x, lastClient.current.y)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    window.addEventListener('pointercancel', onLeave, { passive: true })
    window.addEventListener('resize', onViewportChange)
    window.addEventListener('scroll', onViewportChange, { passive: true })
    window.addEventListener('blur', onLeave)
    document.documentElement.addEventListener('pointerleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('pointercancel', onLeave)
      window.removeEventListener('resize', onViewportChange)
      window.removeEventListener('scroll', onViewportChange)
      window.removeEventListener('blur', onLeave)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [usable, reduced])

  useEffect(() => {
    if (!usable) return
    const host = hostRef.current
    if (!host) return

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '80px',
    })
    observer.observe(host)

    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [usable])

  return (
    <div className="warped-grid" ref={hostRef} aria-hidden="true">
      {usable ? (
        <Canvas
          dpr={[1, 1.5]}
          frameloop={reduced ? 'demand' : inView && !hidden ? 'always' : 'never'}
          camera={{ position: [0, 0.35, 7.1], fov: 45, near: 0.1, far: 30 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
          onCreated={({ gl, camera }) => {
            gl.setClearAlpha(0)
            camera.lookAt(0, 0, 0)
          }}
        >
          <Scene pointer={pointer} reduced={reduced} />
        </Canvas>
      ) : (
        <div className="warped-grid-fallback" />
      )}
    </div>
  )
}
