import type { ThreeElements } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { soleGeometry } from './soleShape'
import { sampleTop, shapeFromTop, profileGeometry } from './sideProfile'
import { PALETTE } from './palette'

/**
 * Adidas Gazelle Blue Grass: a low classic silhouette in blue suede
 * with three simplified stripes per side. Origin at floor level.
 */
export function Gazelle(props: ThreeElements['group']) {
  const sole = useMemo(() => soleGeometry(1.0, 0.12, 0.04), [])

  const top = useMemo(
    () =>
      sampleTop([
        [-1.22, 0.48],
        [-1.05, 0.64],
        [-0.82, 0.66],
        [-0.5, 0.58],
        [-0.1, 0.55],
        [0.35, 0.48],
        [0.75, 0.4],
        [1.1, 0.3],
        [1.38, 0.16],
        [1.46, 0.05],
      ]),
    [],
  )
  const body = useMemo(() => profileGeometry(shapeFromTop(top, -1.22, 1.46), 0.64), [top])

  const suede = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.blueSuede, roughness: 1.0 }),
    [],
  )
  const white = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.offWhite, roughness: 0.55 }),
    [],
  )
  const lining = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.darkLining, roughness: 0.9 }),
    [],
  )

  return (
    <group {...props}>
      {/* white cupsole */}
      <mesh geometry={sole} material={white} position={[0, 0.03, 0]} />
      {/* suede body */}
      <mesh geometry={body} material={suede} position={[0, 0.15, 0]} />
      {/* ankle opening */}
      <mesh material={lining} position={[-0.62, 0.7, 0]} scale={[1.7, 1, 0.68]}>
        <cylinderGeometry args={[0.28, 0.28, 0.12, 24]} />
      </mesh>
      {/* laces over the instep */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          material={white}
          position={[0.42 - i * 0.24, 0.62 + i * 0.055, 0]}
          rotation={[Math.PI / 2, 0, 0.08]}
        >
          <cylinderGeometry args={[0.024, 0.024, 0.56, 10]} />
        </mesh>
      ))}
      {/* three stripes on each flat side */}
      {([1, -1] as const).map((side) =>
        [0, 1, 2].map((i) => (
          <mesh
            key={`${side}-${i}`}
            material={white}
            position={[-0.24 + i * 0.3, 0.36, side * 0.42]}
            rotation={[0, 0, -0.55]}
          >
            <boxGeometry args={[0.08, 0.3, 0.06]} />
          </mesh>
        )),
      )}
      {/* heel tab */}
      <mesh material={white} position={[-1.16, 0.62, 0]} rotation={[0, 0, 0.16]}>
        <boxGeometry args={[0.045, 0.22, 0.18]} />
      </mesh>
    </group>
  )
}
