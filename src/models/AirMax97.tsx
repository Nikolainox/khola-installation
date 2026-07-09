import type { ThreeElements } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { soleGeometry } from './soleShape'
import { sampleTop, shapeFromTop, bandShape, profileGeometry } from './sideProfile'
import { PALETTE } from './palette'

/**
 * Nike Air Max 97 Olive Sequoia: a chunky runner with layered wave
 * lines and a visible full-length air unit. Origin at floor level.
 */
export function AirMax97(props: ThreeElements['group']) {
  const airUnit = useMemo(() => soleGeometry(1.02, 0.09, 0.04), [])
  const midsole = useMemo(() => soleGeometry(1.04, 0.09, 0.05), [])

  const top = useMemo(
    () =>
      sampleTop([
        [-1.2, 0.52],
        [-1.0, 0.78],
        [-0.6, 0.88],
        [-0.1, 0.8],
        [0.4, 0.7],
        [0.85, 0.58],
        [1.2, 0.38],
        [1.44, 0.1],
      ]),
    [],
  )
  const body = useMemo(() => profileGeometry(shapeFromTop(top, -1.2, 1.44), 0.76), [top])
  // The 97's signature wave lines follow the upper at constant offsets,
  // extruded a touch wider so they sit proud of the surface.
  const waveHi = useMemo(
    () => profileGeometry(bandShape(top, -1.14, 1.32, 0.14, 0.07), 0.92, 0.05),
    [top],
  )
  const waveMid = useMemo(
    () => profileGeometry(bandShape(top, -1.16, 1.36, 0.3, 0.07), 0.92, 0.05),
    [top],
  )
  const waveLo = useMemo(
    () => profileGeometry(bandShape(top, -1.18, 1.4, 0.46, 0.07), 0.92, 0.05),
    [top],
  )

  const olive = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.olive, roughness: 0.8 }),
    [],
  )
  const oliveDeep = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.oliveDeep, roughness: 0.85 }),
    [],
  )
  const silver = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: PALETTE.silver,
        roughness: 0.35,
        metalness: 0.75,
      }),
    [],
  )
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: PALETTE.smoke,
        roughness: 0.15,
        transparent: true,
        opacity: 0.55,
        clearcoat: 1,
        clearcoatRoughness: 0.2,
      }),
    [],
  )
  const lining = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.darkLining, roughness: 0.9 }),
    [],
  )

  return (
    <group {...props}>
      {/* visible full-length air unit at the very bottom */}
      <mesh geometry={airUnit} material={glass} />
      {/* air chamber ribs */}
      {[-1.0, -0.5, 0, 0.5, 1.0].map((x, i) => (
        <mesh key={i} material={oliveDeep} position={[x, 0.07, 0]}>
          <boxGeometry args={[0.05, 0.09, 0.8]} />
        </mesh>
      ))}
      {/* midsole above the air */}
      <mesh geometry={midsole} material={oliveDeep} position={[0, 0.12, 0]} />
      {/* bulbous body */}
      <mesh geometry={body} material={olive} position={[0, 0.28, 0]} />
      {/* wave lines: silver, dark, silver */}
      <mesh geometry={waveHi} material={silver} position={[0, 0.28, 0]} />
      <mesh geometry={waveMid} material={oliveDeep} position={[0, 0.28, 0]} />
      <mesh geometry={waveLo} material={silver} position={[0, 0.28, 0]} />
      {/* ankle opening */}
      <mesh material={lining} position={[-0.55, 1.08, 0]} scale={[1.6, 1, 0.66]}>
        <cylinderGeometry args={[0.28, 0.28, 0.12, 24]} />
      </mesh>
      {/* thin hidden-style laces */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          material={oliveDeep}
          position={[0.5 - i * 0.26, 0.92 + i * 0.055, 0]}
          rotation={[Math.PI / 2, 0, 0.08]}
        >
          <cylinderGeometry args={[0.02, 0.02, 0.6, 10]} />
        </mesh>
      ))}
    </group>
  )
}
