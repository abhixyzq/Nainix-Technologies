export const chapters = ['origin', 'ocean', 'city', 'heart', 'worlds', 'scope', 'beyond']
export const labels = [
  'Before existence',
  'The impossible ocean',
  'The inverted city',
  'The artificial heart',
  'Worlds we created',
  'Build your reality',
  'Beyond the universe',
]
export const sliders = [
  ['Gravity', -2, 3, 1],
  ['Time speed', -2, 2, 1],
  ['Roughness', 0, 1, 0.25],
  ['Light angle', -180, 180, 24],
  ['Ripple strength', 0, 2, 1],
  ['Particle density', 0.05, 1, 0.7],
  ['Orbit', -70, 70, 0],
] as const
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
export const ease = (v: number) => {
  const t = clamp(v)
  return t * t * (3 - 2 * t)
}
export function pose(t: number, index: number) {
  const x = clamp((t - 1 - index * 0.135) / 1.7)
  return Math.sin(Math.PI * x) ** 2
}
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export interface Shot {
  progress: number
  time: number
  wake: number
  press: number
  point: [number, number]
  signal: number
  orbit: number
  world: number
  district: number
  god: boolean
  params: number[]
  play: number
  reduced: boolean
  paused: boolean
}
