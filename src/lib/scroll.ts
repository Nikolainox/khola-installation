// Single source of truth for scroll progress (0..1 across the whole track).
// GSAP ScrollTrigger writes it, everything in the 3D scene and the HTML
// overlay reads it each frame. No competing animation systems.
export const scrollState = { p: 0 }

export const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Normalized position of p inside [a, b], clamped to 0..1. */
export function range(p: number, a: number, b: number): number {
  return Math.min(1, Math.max(0, (p - a) / (b - a)))
}

export function smoothstep(t: number): number {
  return t * t * (3 - 2 * t)
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}
