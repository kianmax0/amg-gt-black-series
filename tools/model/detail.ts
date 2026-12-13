import type { Group } from 'three'
import {
  P,
  Mat,
  Surface,
  TAU,
  at,
  bar,
  both,
  box,
  cos,
  line,
  mix,
  offset,
  patch,
  ring,
  seq,
  sin,
} from './shape'

// All hardware is built in the local frame of its parent panel. Adjacent
// parts retain their finish and alignment when the assemblies move apart.
export function fastener(g: Group, p: P, axis: P, r = 0.007, finish: Mat = 'alloy') {
  const q = (t: number): P => [p[0] + t * r * axis[0], p[1] + t * r * axis[1], p[2] + t * r * axis[2]]
  bar(g, 'ink', q(-0.28), q(0.16), r * 1.28, r * 1.28, 12)
  bar(g, finish, q(0.16), q(0.57), r, r * 0.91, 10)
  bar(g, 'ink', q(0.565), q(0.591), r * 0.49, r * 0.49, 6)
}
export function stitch(g: Group, a: P, b: P, width: P, count: number) {
  for (let i = 0; i < count; i++) {
    patch(
      g,
      'stitch',
      (u, t) => {
        const p = at(a, b, (i + u * 0.64) / count)
        return offset(p, width[0] * t, width[1] * t, width[2] * t)
      },
      1,
      1,
    )
  }
}
export function coupler(g: Group, a: P, b: P, r: number) {
  bar(g, 'satin', a, b, r, r, 18)
  for (const t of [0.05, 0.81]) bar(g, 'alloy', at(a, b, t), at(a, b, t + 0.12), r * 1.09, r * 1.09, 18)
  bar(g, 'steel', at(a, b, 0.39), at(a, b, 0.65), 1.16 * r, 1.16 * r, 6)
}
export function headlamp(g: Group, lit: (u: number, t: number, d: number) => P) {
  // Each projector has a fluted reflector, a dark iris, a lens and a small
  // crescent highlight. All layers follow the curvature of the glass.
  for (let i = 0; i < 3; i++) {
    const u = 0.321 + i * 0.179
    const lens = (angle: number, r: number, h: number) =>
      lit(u + 0.069 * r * cos(angle) + 0.013 * r * sin(angle), 0.573 + 0.153 * r * sin(angle), h)
    const disc = (mat: Mat, inner: number, outer: number, d: number, rise: number) => {
      patch(g, mat, (a, t) => lens(TAU * a, mix(inner, outer, t), d + rise * (1 - t)), 32, 3)
    }
    disc('trim', 0.83, 1, 0.013, 0.003)
    for (let k = 0; k < 12; k++)
      patch(g, 'alloy', (a, t) => lens((TAU * (k + 0.42 * a)) / 12, 0.825 + 0.167 * t, 0.0166), 1, 1)
    disc('ink', 0.637, 0.834, 0.017, 0.002)
    disc('mirror', 0.548, 0.636, 0.019, 0.001)
    disc('lens', 0.002, 0.548, 0.02, 0.006)
    line(
      g,
      'white',
      seq(10, (t) => lens(0.21 + 1.92 * t, 0.46, 0.025)),
      0.0016,
      false,
      10,
      4,
    )
    patch(g, 'led', (a, t) => lens(TAU * a, 0.26 * t + 0.0001, 0.027), 20, 2)
  }
  for (let j = 0; j < 7; j++) {
    const u = 0.098 + j * 0.022
    line(g, 'steel', [lit(u, 0.41, 0.012), lit(u + 0.036, 0.703, 0.012)], 0.00125, false, 2, 4)
  }
  line(
    g,
    'alloy',
    seq(26, (u) => lit(0.125 + 0.736 * u, 0.238 + 0.02 * u, 0.01)),
    0.0025,
  )
  line(
    g,
    'white',
    seq(16, (u) => lit(0.777 + 0.092 * u, 0.637 + 0.11 * u, 0.012)),
    0.0019,
  )
  for (let i = 0; i < 4; i++) {
    const x = 0.218 + 0.146 * i
    patch(
      g,
      'trim',
      (a, t) => lit(x + 0.053 * cos(TAU * a), 0.125 + 0.062 * sin(TAU * a), 0.009 + t * 0.002),
      16,
      1,
    )
    line(g, 'white', [lit(x - 0.027, 0.15, 0.014), lit(x + 0.018, 0.15, 0.014)], 0.0011, false, 2, 4)
  }
}
export function extractor(g: Group, recess: Surface) {
  // A set of overlapping curved vanes, each with a folded, polished lip.
  for (let i = 0; i < 6; i++) {
    const x = 0.095 + i * 0.12
    const vane: Surface = (u, t) => {
      const w = 0.05 + 0.9 * t
      const b = 0.032 * (2 * t - 1) ** 2
      return offset(recess(x + 0.084 * u + b, w), 0, 0.002 + 0.017 * (1 - u) * sin(Math.PI * w), 0)
    }
    patch(g, 'carbon', vane, 4, 16)
    patch(g, 'satin', (u, t) => offset(vane(0.008, t), 0, -u * 0.012), 1, 14)
    line(
      g,
      'trim',
      seq(16, (t) => vane(0, t)),
      0.0023,
      false,
      18,
      5,
    )
  }
  for (const t of [0.031, 0.963])
    line(
      g,
      'satin',
      seq(20, (u) => offset(recess(0.125 + 0.714 * u, t), 0, 0.003)),
      0.0022,
    )
}
export function hoodCatch(g: Group, p: P) {
  const q = (dx: number, dy: number, dz: number) => offset(p, dx, dy + 0.135 * dx, dz)
  bar(g, 'carbon', q(0, -0.005, 0), q(0, 0.005, 0), 0.026, 0.024, 24)
  ring(g, 'steel', q(0, 0.005, 0), 0.019, 0.002, 'y', 24)
  fastener(g, q(0, 0.006, 0), [0, 1, 0], 0.008)
  line(
    g,
    'alloy',
    seq(20, (a) => q(0.009 + 0.016 * cos(a * TAU), 0.012, 0.008 * sin(a * TAU))),
    0.00165,
    true,
    24,
    5,
  )
  for (const s of both) bar(g, 'chrome', q(0.001, 0, 0.013 * s), q(0.001, 0.007, 0.013 * s), 0.0024, 0.0024, 6)
}
export function exhaustTrim(g: Group, x: number, z: number) {
  // Perforated inset liner inside a rolled, double-walled tailpipe.
  const p = (a: number, r: number, h: number): P => [x + h, 0.233 + r * sin(a), z + r * cos(a)]
  ring(g, 'steel', [x - 0.009, 0.233, z], 0.053, 0.0034, 'x')
  ring(g, 'trim', [x - 0.045, 0.233, z], 0.049, 0.0027, 'x')
  patch(g, 'satin', (u, t) => p(u * TAU, 0.049 + t * 0.005, mix(-0.048, -0.004, t)), 42, 2)
  for (let k = 0; k < 28; k++)
    for (let j = 0; j < 3; j++) {
      patch(
        g,
        'ink',
        (u, t) => p(((k + 0.45 * u + 0.5 * j) * TAU) / 28, 0.0494 + 0.0014 * j, -0.04 + 0.012 * j + 0.005 * t),
        1,
        1,
      )
    }
}
export function wingHardware(g: Group, s: number) {
  const z = 0.453 * s
  box(g, 'carbon', [2.028, 0.856, z], [0.239, 0.029, 0.104], 0.012, [0, 0, -0.095])
  for (const d of both)
    for (const j of both) fastener(g, [2.029 + 0.085 * d, 0.871 - 0.009 * d, z + 0.036 * j], [0, 1, 0], 0.007)
  for (const [x, y] of [
    [2.117, 1.135],
    [2.1, 1.039],
    [2.086, 0.919],
  ]) {
    fastener(g, [x, y, z + 0.013 * s], [0, 0, s], 0.012)
  }
  for (let i = 0; i < 5; i++) {
    const x = 2.14 + 0.033 * i
    fastener(g, [x, 1.205 + 0.005 * i, 0.881 * s], [0, 0, s], 0.006)
  }
  // Outer edge joint between the fixed and adjustable planes.
  line(
    g,
    'steel',
    [
      [2.07, 1.127, 0.883 * s],
      [2.136, 1.166, 0.883 * s],
      [2.272, 1.177, 0.883 * s],
      [2.327, 1.201, 0.883 * s],
    ],
    0.002,
  )
}
