import { P, mix, sin, cos, abs, sat, bell, spline, min, PI } from './shape'
export const F = -1.345,
  R = 1.345
const base = 0.68
// The hood and trunk end in swept curves that turn continuously into both shoulders.
export const tip = (w: number) => -2.228 + 0.124 * abs(w) ** 2.75
export const tailTip = (w: number) => 2.264 - 0.041 * w * w
const sweep = (t: number, inner: number, outer: number) => inner * t + outer * (1 - cos((t * PI) / 2))
export const nose = (t: number) => tip(1) + sweep(t, 0.134, 0.067)
export const tailX = (t: number) => tailTip(1) - sweep(t, 0.046, 0.138)
const span = (x: number) =>
  spline(
    [
      [-2.395, 0.966],
      [-2.076, 1.003],
      [-1.47, 1.069],
      [-1.17, 1.061],
      [-0.72, 0.968],
      [-0.36, 0.956],
      [0.33, 0.958],
      [0.9, 1.045],
      [1.35, 1.094],
      [1.65, 1.081],
      [2.04, 1.022],
      [2.31, 0.942],
    ],
    x,
  )
export const height = (x: number) =>
  spline(
    [
      [-2.4, 0.662],
      [-2.2, 0.723],
      [-1.86, 0.775],
      [-1.23, 0.805],
      [-0.6, 0.831],
      [-0.29, 0.843],
      [0.52, 0.86],
      [1.26, 0.885],
      [1.7, 0.878],
      [2.04, 0.842],
      [2.33, 0.81],
    ],
    x,
  )
const front = (x: number) => bell(x, F, 0.666)
const rear = (x: number) => bell(x, R, 0.681)
export const innerZ = (x: number) => base + 0.052 * front(x) + 0.045 * rear(x)
export function deck(x: number, u: number) {
  const a = abs(u)
  return (
    height(x) -
    0.031 * a * a +
    (0.008 + 0.047 * front(x) + 0.041 * rear(x)) * a ** 4 +
    bell(x, -1.53, 0.72) * (0.026 * bell(a, 0.31, 0.137) - 0.014 * bell(a, 0.743, 0.243))
  )
}
// A Hermite crest inherits the deck tangent. The outside rolls down to a
// vertical tangent at the door, safely above the top of the wheel opening.
export function upper(x: number, t: number, s: number): P {
  const z = innerZ(x),
    w = span(x) - z,
    h = deck(x, 1)
  const peak = 0.024 + 0.064 * front(x) + 0.047 * rear(x)
  const drop = 0.119 - 0.103 * front(x) - 0.049 * rear(x) - 0.012 * bell(x, 0.04, 0.68)
  const r = 0.403
  let y: number
  if (t < r) {
    const q = t / r
    const dy = ((h - deck(x, 0.999)) * 1000 * w * PI * 0.5) / z
    y = h + peak * q * q * (3 - 2 * q) + dy * r * q * (1 - q) ** 2
  } else {
    const q = (t - r) / (1 - r)
    y = h + peak - (peak + drop) * q * q
  }
  return [x, y, s * (z + w * sin((t * PI) / 2))]
}
export const rise = (t: number) => t * (1 - t) * (0.166 + 0.173 * t)
export const cowl = (u: number) => -0.59 + 0.243 * u * u
export const hatch = (u: number) => 1.87 - 0.427 * u * u
export const fore = (u: number) => 0.183 + 0.177 * u * u
export const aft = (u: number) => 0.977 - 0.104 * u * u
export const crown = (x: number, t: number) => 1.34 - 0.063 * t * t - 0.026 * t ** 4 - 0.207 * (x - 0.567) ** 2
export const archR = (x: number) => (x < 0 ? 0.389 : 0.406)
export const wheelX = (x: number) => (x < 0 ? F : R)
const archAngle = (x: number) => Math.acos(min(abs(x - wheelX(x)) / archR(x), 1))
function lower(x: number) {
  const r = archR(x),
    d = abs(x - wheelX(x))
  if (d <= r) return r - 0.025 + r * sin(archAngle(x))
  return mix(0.159, r - 0.025, sat(1 - (d - r) / 0.05))
}
export function side(x: number, t: number, s: number): P {
  const [, h, z] = upper(x, 1, 1)
  const y = mix(h, lower(x), t),
    q = sat((h - y) / 0.64)
  const dent = bell(x, 0.1, 0.7) * (0.019 * bell(y, 0.353, 0.19) + 0.008 * bell(y, 0.582, 0.13))
  const waist = (1 - Math.exp(-62 * q * q)) * (-dent + 0.007 * bell(y, 0.263, 0.057))
  return [x, y, s * (z - 0.088 * q ** 1.89 + waist)]
}
