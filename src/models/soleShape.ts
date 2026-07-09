import * as THREE from 'three'

/**
 * Parametric footprint outline for every model in the installation.
 * Drawn in the XY plane: X runs heel (-) to toe (+), Y is width.
 * All shoes and the shell extrude from scaled copies of this outline,
 * which is what makes the "one shell fits every shoe" geometry literal.
 */
export function footprintShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape()
  const L = 3.0 * scale // length
  const W = 1.08 * scale // max width
  const w = W / 2
  const heel = -L / 2
  const toe = L / 2

  s.moveTo(heel + 0.4 * scale, -w * 0.78)
  // heel cup
  s.quadraticCurveTo(heel - 0.12 * scale, -w * 0.52, heel - 0.12 * scale, 0)
  s.quadraticCurveTo(heel - 0.12 * scale, w * 0.52, heel + 0.4 * scale, w * 0.78)
  // medial side out to the ball of the foot
  s.quadraticCurveTo(heel + 1.5 * scale, w * 1.02, heel + 2.1 * scale, w * 0.98)
  // toe
  s.quadraticCurveTo(toe - 0.05 * scale, w * 0.88, toe, w * 0.1)
  s.quadraticCurveTo(toe, -w * 0.5, toe - 0.75 * scale, -w * 0.82)
  // lateral side with a narrower waist
  s.quadraticCurveTo(heel + 1.75 * scale, -w * 0.78, heel + 1.3 * scale, -w * 0.6)
  s.quadraticCurveTo(heel + 0.85 * scale, -w * 0.5, heel + 0.4 * scale, -w * 0.78)
  return s
}

/** Footprint with a smaller footprint punched out: the shell's side wall. */
export function footprintRing(outerScale: number, innerScale: number): THREE.Shape {
  const outer = footprintShape(outerScale)
  const innerPts = footprintShape(innerScale).getPoints(48).reverse()
  outer.holes.push(new THREE.Path(innerPts))
  return outer
}

/** Solid extruded footprint, laid flat, base at y = 0. */
export function soleGeometry(
  scale: number,
  depth: number,
  bevel = 0.05,
  bevelThickness = bevel,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(footprintShape(scale), {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness,
    bevelSegments: 4,
    curveSegments: 24,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, bevelThickness, 0)
  return geo
}

/** Extruded footprint ring (a wall), laid flat, base at y = 0. */
export function wallGeometry(
  outerScale: number,
  innerScale: number,
  height: number,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(footprintRing(outerScale, innerScale), {
    depth: height,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
    curveSegments: 24,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, 0.02, 0)
  return geo
}
