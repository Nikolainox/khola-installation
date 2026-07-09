import type { ThreeElements } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { soleGeometry, wallGeometry, footprintShape } from './soleShape'
import { PALETTE } from './palette'

/**
 * The Khola Exterior: an outsole tray with a raised side wall that cups
 * the lower half of any shoe. The hero object of the installation.
 * Origin is at the bottom of the tread, so y = 0 means "standing on the floor".
 */
export function Shell(props: ThreeElements['group']) {
  const base = useMemo(() => soleGeometry(1.14, 0.13, 0.06), [])
  const wall = useMemo(() => wallGeometry(1.14, 0.96, 0.26), [])

  // Transverse tread ridges: sample the footprint width along its length.
  const treads = useMemo(() => {
    const pts = footprintShape(1.08).getPoints(96)
    const rows: { x: number; width: number }[] = []
    for (let i = 0; i < 7; i++) {
      const x = -1.35 + (i * 2.7) / 6
      let maxY = 0
      for (const p of pts) {
        if (Math.abs(p.x - x) < 0.18) maxY = Math.max(maxY, Math.abs(p.y))
      }
      if (maxY > 0.1) rows.push({ x, width: maxY * 2 * 0.82 })
    }
    return rows
  }, [])

  const bodyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: PALETTE.bone,
        roughness: 0.38,
        metalness: 0.02,
        clearcoat: 0.55,
        clearcoatRoughness: 0.5,
      }),
    [],
  )
  const darkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.boneDark, roughness: 0.75 }),
    [],
  )

  return (
    <group {...props}>
      {/* outsole plate */}
      <mesh geometry={base} material={bodyMat} position={[0, 0.04, 0]} />
      {/* cupping side wall */}
      <mesh geometry={wall} material={bodyMat} position={[0, 0.17, 0]} />
      {/* tread */}
      {treads.map((t, i) => (
        <mesh key={i} material={darkMat} position={[t.x, 0.025, 0]}>
          <boxGeometry args={[0.16, 0.05, t.width]} />
        </mesh>
      ))}
      {/* fastening studs on the wall, two per side */}
      {[
        [-1.05, 0.32, 0.48],
        [-1.05, 0.32, -0.48],
        [0.95, 0.3, 0.5],
        [0.95, 0.3, -0.5],
      ].map((p, i) => (
        <mesh
          key={`stud-${i}`}
          material={darkMat}
          position={[p[0], p[1], p[2]]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.045, 0.045, 0.05, 16]} />
        </mesh>
      ))}
      {/* raised heel counter on the wall */}
      <mesh material={bodyMat} position={[-1.45, 0.36, 0]}>
        <cylinderGeometry args={[0.42, 0.46, 0.26, 24, 1, true, Math.PI, Math.PI]} />
      </mesh>
    </group>
  )
}
