import type { ThreeElements } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { soleGeometry } from './soleShape'
import { sampleTop, shapeFromTop, profileGeometry } from './sideProfile'
import { PALETTE } from './palette'

/**
 * Khola Exterior Boot Tan 1.0: a high-shaft work-boot silhouette
 * in tan canvas over a cream midsole. Origin at floor level.
 */
export function BootTan(props: ThreeElements['group']) {
  const sole = useMemo(() => soleGeometry(0.98, 0.1, 0.04), [])

  const top = useMemo(
    () =>
      sampleTop([
        [-1.12, 1.5],
        [-0.95, 1.6],
        [-0.45, 1.62],
        [-0.05, 1.52],
        [0.14, 1.1],
        [0.32, 0.74],
        [0.58, 0.56],
        [0.95, 0.5],
        [1.25, 0.38],
        [1.44, 0.1],
      ]),
    [],
  )
  const body = useMemo(() => profileGeometry(shapeFromTop(top, -1.12, 1.44), 0.72), [top])

  const canvas = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.tanCanvas, roughness: 0.92 }),
    [],
  )
  const cream = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.cream, roughness: 0.6 }),
    [],
  )
  const lining = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.darkLining, roughness: 0.9 }),
    [],
  )

  // Front slope of the shaft, for laying laces across it.
  const laces = [0.2, 0.45, 0.7, 0.92].map((t) => ({
    // slightly proud of the shaft's front slope so they catch the light
    x: 0.28 - 0.34 * t + 0.06,
    y: 0.82 + 0.66 * t + 0.03,
  }))

  return (
    <group {...props}>
      {/* cream midsole */}
      <mesh geometry={sole} material={cream} position={[0, 0.03, 0]} />
      {/* canvas upper with high shaft */}
      <mesh geometry={body} material={canvas} position={[0, 0.16, 0]} />
      {/* shaft opening */}
      <mesh material={lining} position={[-0.55, 1.72, 0]} scale={[1.55, 1, 0.6]}>
        <cylinderGeometry args={[0.3, 0.3, 0.14, 24]} />
      </mesh>
      {/* laces across the shaft front */}
      {laces.map((l, i) => (
        <mesh key={i} material={cream} position={[l.x, l.y, 0]} rotation={[Math.PI / 2, 0, 0.1]}>
          <cylinderGeometry args={[0.028, 0.028, 0.62, 10]} />
        </mesh>
      ))}
      {/* heel pull tab */}
      <mesh material={cream} position={[-1.13, 1.62, 0]} rotation={[0, 0, 0.22]}>
        <boxGeometry args={[0.045, 0.2, 0.12]} />
      </mesh>
    </group>
  )
}
