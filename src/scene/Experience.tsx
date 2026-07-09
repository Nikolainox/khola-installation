import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { Shell } from '../models/Shell'
import { BootTan } from '../models/BootTan'
import { Gazelle } from '../models/Gazelle'
import { AirMax97 } from '../models/AirMax97'
import { scrollState, range, smoothstep, lerp, REDUCED_MOTION } from '../lib/scroll'

export const HERO_X = -14
export const STATIONS = { boot: -6, gazelle: 0, airmax: 6 }

/** Camera keyframes across the whole scroll. Interpolated per segment. */
type Key = { p: number; pos: [number, number, number]; tgt: [number, number, number] }
const KEYS: Key[] = [
  { p: 0.0, pos: [-11.7, 2.2, 5.4], tgt: [HERO_X, 1.3, 0] },
  { p: 0.09, pos: [-11.95, 2.1, 5.1], tgt: [HERO_X, 1.3, 0] },
  { p: 0.19, pos: [-4.9, 1.7, 6.6], tgt: [-6, 0.85, 0] },
  { p: 0.31, pos: [-5.3, 1.45, 5.7], tgt: [-6, 0.7, 0] },
  { p: 0.37, pos: [-5.35, 1.45, 5.65], tgt: [-6, 0.7, 0] },
  { p: 0.45, pos: [1.0, 1.35, 6.2], tgt: [0, 0.5, 0] },
  { p: 0.57, pos: [0.55, 1.15, 5.3], tgt: [0, 0.42, 0] },
  { p: 0.63, pos: [0.5, 1.15, 5.25], tgt: [0, 0.42, 0] },
  { p: 0.71, pos: [7.0, 1.5, 6.5], tgt: [6, 0.6, 0] },
  { p: 0.83, pos: [6.5, 1.3, 5.6], tgt: [6, 0.5, 0] },
  { p: 0.87, pos: [6.35, 1.35, 6.0], tgt: [5.5, 0.55, 0] },
  { p: 1.0, pos: [0, 2.6, 15.5], tgt: [0, 0.7, 0] },
]

function CameraRig({ og }: { og: boolean }) {
  const { camera, size } = useThree()
  const pos = useMemo(() => new THREE.Vector3(), [])
  const tgt = useMemo(() => new THREE.Vector3(), [])
  const va = useMemo(() => new THREE.Vector3(), [])
  const vb = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    const p = og ? 0 : scrollState.p
    let i = 0
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++
    const k0 = KEYS[i]
    const k1 = KEYS[i + 1]
    const t = smoothstep(range(p, k0.p, k1.p))
    pos.copy(va.fromArray(k0.pos)).lerp(vb.fromArray(k1.pos), t)
    tgt.copy(va.fromArray(k0.tgt)).lerp(vb.fromArray(k1.tgt), t)

    // On narrow screens dolly out along the view axis so the piece still fits.
    // The finale needs extra room in portrait: the row of three is wide.
    const aspect = size.width / size.height
    const baseZoom = aspect < 0.7 ? 1.65 : aspect < 1.1 ? 1.3 : 1
    const finaleZoom = aspect < 0.7 ? 2.7 : aspect < 1.1 ? 1.5 : 1
    const zoomOut = lerp(baseZoom, finaleZoom, range(p, 0.87, 1))
    pos.sub(tgt).multiplyScalar(zoomOut).add(tgt)

    camera.position.copy(pos)
    camera.lookAt(tgt)
  })
  return null
}

/** One museum spotlight aimed straight down at a station. */
function StationLight({ intensity = 380 }: { intensity?: number }) {
  const light = useRef<THREE.SpotLight>(null!)
  const target = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    light.current.target = target
  }, [target])
  return (
    <>
      <spotLight
        ref={light}
        position={[0, 6.5, 0.6]}
        angle={0.35}
        penumbra={0.9}
        decay={2}
        intensity={intensity}
        color="#fff1e0"
      />
      <primitive object={target} position={[0, 0, 0]} />
    </>
  )
}

/**
 * A station: one waiting shoe, one shell floating above it.
 * `win` is the scroll window (progress a..b) of the descend-and-attach.
 * As the shell settles, the shoe seats up onto the shell base.
 */
function Station({
  x,
  win,
  phase,
  children,
}: {
  x: number
  win: [number, number]
  phase: number
  children: ReactNode
}) {
  const shell = useRef<THREE.Group>(null!)
  const shoe = useRef<THREE.Group>(null!)

  useFrame(({ clock }) => {
    const d = smoothstep(range(scrollState.p, win[0], win[1]))
    const t = clock.elapsedTime
    const bob = REDUCED_MOTION ? 0 : Math.sin(t * 0.6 + phase) * 0.05
    shell.current.position.y = lerp(1.6 + bob, 0, d)
    shell.current.rotation.y = (1 - d) * 0.4 * Math.sin(t * 0.2 + phase)
    shoe.current.position.y = lerp(0, 0.26, smoothstep(range(d, 0.6, 0.98)))
  })

  return (
    <group position={[x, 0, 0]} rotation={[0, -0.5, 0]}>
      <group ref={shoe}>{children}</group>
      <group ref={shell} position={[0, 1.6, 0]}>
        <Shell />
      </group>
      <StationLight />
      <ContactShadows
        position={[0, 0.01, 0]}
        scale={6.5}
        blur={2.4}
        opacity={0.55}
        far={2.6}
        resolution={256}
        frames={Infinity}
      />
    </group>
  )
}

/** The hero pedestal: the shell alone, slowly turning in one beam of light. */
function HeroShell() {
  const g = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    g.current.position.y = 1.42 + (REDUCED_MOTION ? 0 : Math.sin(t * 0.5) * 0.05)
    g.current.rotation.y = REDUCED_MOTION ? 0.6 : t * 0.12
  })
  return (
    <group position={[HERO_X, 0, 0]}>
      <group ref={g} position={[0, 1.42, 0]}>
        <Shell />
      </group>
      <StationLight intensity={420} />
      <ContactShadows
        position={[0, 0.01, 0]}
        scale={6.5}
        blur={2.8}
        opacity={0.45}
        far={3.2}
        resolution={256}
        frames={Infinity}
      />
    </group>
  )
}

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0, 0]}>
      <circleGeometry args={[50, 64]} />
      <meshStandardMaterial color="#0c0c0c" roughness={0.96} metalness={0} />
    </mesh>
  )
}

export function Experience({ og = false }: { og?: boolean }) {
  return (
    <>
      <color attach="background" args={['#0a0a0a']} />
      <ambientLight intensity={0.16} />
      {/* dim cool fill so shadow sides keep their color */}
      <directionalLight position={[4, 3, 8]} intensity={0.3} color="#cdd4de" />
      <Floor />
      <CameraRig og={og} />

      <HeroShell />

      <Station x={STATIONS.boot} win={[0.2, 0.31]} phase={0.9}>
        <BootTan />
      </Station>
      <Station x={STATIONS.gazelle} win={[0.46, 0.57]} phase={2.1}>
        <Gazelle />
      </Station>
      <Station x={STATIONS.airmax} win={[0.72, 0.83]} phase={3.7}>
        <AirMax97 />
      </Station>
    </>
  )
}
