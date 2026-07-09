import * as THREE from 'three'

/**
 * Side-profile modelling: each upper is a 2D silhouette (x = length,
 * y = height) extruded across the shoe's width. This is what makes the
 * three shoes read as a boot, a low-top and a runner from the camera's
 * side-on museum angle.
 */

/** Sampled top line of a profile from control points, as y = f(x). */
export function sampleTop(controls: [number, number][], n = 96): (x: number) => number {
  const curve = new THREE.SplineCurve(controls.map(([x, y]) => new THREE.Vector2(x, y)))
  const pts = curve.getPoints(n)
  return (x: number) => {
    if (x <= pts[0].x) return pts[0].y
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i].x) {
        const t = (x - pts[i - 1].x) / (pts[i].x - pts[i - 1].x || 1e-6)
        return pts[i - 1].y + t * (pts[i].y - pts[i - 1].y)
      }
    }
    return pts[pts.length - 1].y
  }
}

/** Closed silhouette: flat bottom from x0..x1, top edge following f(x). */
export function shapeFromTop(top: (x: number) => number, x0: number, x1: number, n = 60): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(x0, 0)
  s.lineTo(x1, 0)
  for (let i = n; i >= 0; i--) {
    const x = x0 + ((x1 - x0) * i) / n
    s.lineTo(x, top(x))
  }
  s.closePath()
  return s
}

/** A thin band that follows the top line at a constant offset below it. */
export function bandShape(
  top: (x: number) => number,
  x0: number,
  x1: number,
  offset: number,
  thickness: number,
  n = 40,
): THREE.Shape {
  const s = new THREE.Shape()
  const lo = (x: number) => Math.max(0.03, top(x) - offset - thickness)
  const hi = (x: number) => Math.max(0.03 + thickness, top(x) - offset)
  s.moveTo(x0, lo(x0))
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n
    s.lineTo(x, lo(x))
  }
  for (let i = n; i >= 0; i--) {
    const x = x0 + ((x1 - x0) * i) / n
    s.lineTo(x, hi(x))
  }
  s.closePath()
  return s
}

/** Extrude a silhouette across the width, centered on z = 0. */
export function profileGeometry(
  shape: THREE.Shape,
  width: number,
  bevelThickness = 0.1,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness,
    bevelSegments: 5,
    curveSegments: 24,
  })
  geo.translate(0, 0, -width / 2)
  return geo
}
