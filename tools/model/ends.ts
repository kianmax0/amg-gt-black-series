import { fastener, headlamp, coupler, exhaustTrim, wingHardware } from './detail'
import {
  P,
  Surface,
  rounded,
  offset,
  at,
  mix,
  sin,
  PI,
  abs,
  seq,
  patch,
  border,
  car,
  group,
  line,
  bar,
  box,
  ring,
  plate,
  badge,
} from './shape'
import { tip, nose, tailTip, tailX, upper, innerZ, deck, side } from './profile'

// Loft the nose from the lower apron to the clamshell. The middle two
// control sections carry the convex shoulder around the corner of the car.
function noseSkin(w: number, t: number): P {
  const z = abs(w),
    s = w < 0 ? -1 : 1
  const u = z / 0.67,
    v = (z - 0.67) / 0.33
  const bx = nose(1),
    x0 = tip(u)
  const top: P = z <= 0.67 ? [x0, deck(x0, u), innerZ(x0) * u] : upper(nose(v), v, 1)
  const tapered = (x: number) => mix(x, bx, 0.305 * z * z + 0.695 * z ** 5)
  const edge = side(bx, 1 - t, 1)
  const width = z + z ** 4 * (1 - z)
  const point = (a: number, b: number, c: number, d: number) =>
    a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3
  const x = point(tapered(-2.319), tapered(-2.359), tapered(-2.513), top[0])
  const y = point(0.159, 0.309 + 0.045 * z, top[1] - 0.061, top[1])
  const blend = z ** 6
  const corner = upper(bx, 1, 1)
  const h = y + blend * (edge[1] - point(0.159, 0.354, corner[1] - 0.061, corner[1]))
  const k = point(0.914 * width, 1.02 * width, 1.02 * width, top[2])
  const widthCorrection = edge[2] - point(0.914, 1.02, 1.02, corner[2])
  // Ease the final few centimetres into the door-side tangent. Keep the
  // hood and lower lip fixed while matching the side surface in between.
  const join = Math.max(0, (z - 0.84) / 0.16)
  const shoulder = side(x, 1 - t, 1)
  const sideWidth = shoulder[2] - 0.24 * (h - shoulder[1]) * (1 - t)
  return [x, h, s * mix(k + blend * widthCorrection, sideWidth, join * join * (3 - 2 * join) * (1 - t ** 18))]
}

export function fascia() {
  const g = group(car, 'bumper')
  const profile = noseSkin
  patch(g, 'paint', (u, t) => profile(2 * u - 1, t), 220, 54)
  // Trace the grille on the skin. Its lower corners are wide and round;
  // each vertical bar ends at the inside of the same curved reveal.
  const mouth = (w: number, t: number, depth = 0.012): P => offset(profile(w, 0.066 + 0.601 * t), -depth)
  const radius = (t: number) =>
    0.635 - 0.211 * t * t - 0.171 * Math.exp(-t * 16) - 0.159 * Math.exp((t - 1) * 15)
  const grille: Surface = (u, t) => mouth((2 * u - 1) * radius(t), t)
  patch(g, 'mesh', grille, 68, 52)
  border(g, 'ink', grille, 0.013, 65)
  border(g, 'steel', (u, t) => offset(grille(0.008 + 0.984 * u, 0.008 + 0.984 * t), -0.011), 0.003, 65)
  // Slender radiator rails are visible between the separate grille blades.
  for (const t of [0.127, 0.428, 0.68, 0.831]) {
    line(
      g,
      'satin',
      seq(56, (u) => offset(grille(0.014 + 0.972 * u, t), -0.003)),
      0.003,
      false,
      60,
      5,
    )
  }
  line(
    g,
    'trim',
    seq(72, (u) => offset(grille(u, 0.003), -0.013, 0.003)),
    0.005,
  )
  for (let i = -7; i <= 7; i++) {
    const w = (t: number) => i * (0.082 - 0.013 * t)
    const margin = (t: number) => radius(t) - abs(w(t))
    let lo = 0,
      hi = 1
    while (lo < hi && margin(lo) < 0.007) lo += 0.002
    while (hi > lo && margin(hi) < 0.007) hi -= 0.002
    if (hi <= lo) continue
    const fin = (u: number) => {
      const t = mix(lo, hi, u)
      return mouth(w(t), t, 0.023 + 0.022 * sin(PI * t))
    }
    patch(g, 'black', (u, t) => offset(fin(t), u * 0.036, 0, 0.019 * (u - 0.5)), 4, 20)
    line(g, 'satin', seq(28, fin), 0.012)
    line(
      g,
      'alloy',
      seq(28, (u) => offset(fin(u), -0.011, 0, 0.002)),
      0.006,
    )
    line(
      g,
      'white',
      seq(18, (u) => offset(fin(0.57 + 0.4 * u), -0.017, 0, 0.002)),
      0.0024,
    )
  }
  line(
    g,
    'ink',
    seq(74, (u) => mouth((2 * u - 1) * 0.59, 0.267, 0.048)),
    0.009,
  )
  line(
    g,
    'steel',
    seq(74, (u) => offset(mouth((2 * u - 1) * 0.59, 0.267, 0.049), 0, 0.006)),
    0.0024,
  )
  const [hub, cy] = mouth(0, 0.585, 0.072)
  bar(g, 'ink', [hub + 0.041, cy, 0], [hub - 0.009, cy, 0], 0.131, 0.131, 72)
  bar(g, 'face', [hub - 0.009, cy, 0], [hub - 0.013, cy, 0], 0.121, 0.121, 72)
  badge(g, hub - 0.015, cy, 0, 0.117)
  ring(g, 'steel', [hub - 0.015, cy, 0], 0.102, 0.002, 'x', 72)
  ring(g, 'alloy', [hub - 0.014, cy, 0], 0.129, 0.0022, 'x', 72)
  for (const d of [-1, 1]) {
    const base: P = [-2.504, 0.119, 0.403 * d],
      joint = mouth(0.354 * d, 0.504, 0.047)
    coupler(g, at(base, joint, 0.025), at(base, joint, 0.21), 0.008)
    coupler(g, at(base, joint, 0.81), joint, 0.007)
    bar(g, 'steel', [-2.494, 0.11, 0.403 * d], [-2.488, 0.124, 0.403 * d], 0.013)
    fastener(g, [-2.49, 0.125, 0.403 * d], [0, 1, 0], 0.006)
    for (let j = 0; j < 3; j++) {
      const v = offset(mouth(0.354 * d, 0.504, 0.045), 0, 0.012 * j, 0)
      fastener(g, v, [-1, 0, 0], 0.004)
    }
  }
  for (const s of [-1, 1]) {
    // Painted, recessed cheeks and one continuous curved carbon aero blade.
    const cheek: Surface = (u, t) =>
      offset(
        profile(s * mix(0.612 - 0.045 * t, 0.84 + 0.044 * sin(PI * t), u), 0.039 + 0.347 * t + 0.036 * u),
        -0.008 - 0.011 * sin(t * PI),
        0.001,
        s * 0.004,
      )
    patch(g, 'paint', cheek, 32, 24)
    line(
      g,
      'ink',
      seq(37, (u) => cheek(u, 1)),
      0.003,
    )
    const blade: Surface = (u, t) => {
      const w = 0.829 + 0.05 * sin(t * PI) - 0.053 * (u - 0.5) - 0.042 * t ** 4
      return offset(profile(s * w, 0.021 + 0.401 * t), -0.032 - 0.031 * u, 0.014, 0.011 * s)
    }
    patch(g, 'carbon', blade, 8, 36)
    border(g, 'ink', blade, 0.006)
    line(
      g,
      'satin',
      seq(25, (t) => blade(0, t)),
      0.004,
    )
    const flick: Surface = (u, t) => [
      -2.183 + 0.335 * u,
      0.155 + 0.047 * t + 0.157 * u * u,
      s * (0.891 + 0.108 * sin(1.65 * u) + 0.019 * t),
    ]
    patch(g, 'carbon', flick, 36, 7)
    border(g, 'ink', flick, 0.004)
    line(
      g,
      'trim',
      seq(26, (t) => flick(t, 1)),
      0.0027,
    )
    bar(g, 'alloy', [-2.504, 0.119, 0.403 * s], mouth(0.354 * s, 0.504, 0.047), 0.0046)

    // The lamp sweeps over the round wing. Its lower row and the light
    // guide are separate optical elements, inset within a single dark lens.
    const lamp = group(g, 'head' + s)
    const shell = rounded(
      (u, t) => {
        const w = mix(0.553 + 0.021 * (1 - t), 0.825 + 0.048 * t + 0.023 * sin(t * PI), u)
        const y = mix(0.487 + 0.028 * u + 0.053 * u ** 4, 0.701 + 0.221 * u + 0.01 * sin(PI * u), t)
        return offset(profile(w * s, y), -0.006, 0.003, s * 0.004)
      },
      0.309,
      0.478,
    )
    patch(lamp, 'ink', shell, 52, 24)
    border(lamp, 'ink', shell, 0.008, 52)
    const lit = (u: number, t: number, d = 0.01) => offset(shell(u, t), -d, 0.38 * d, s * d * 0.51)
    const glass = rounded((u, t) => lit(0.046 + 0.902 * u, 0.264 + 0.688 * t, 0.005), 0.174, 0.342)
    patch(lamp, 'lens', glass, 38, 19)
    headlamp(lamp, lit)
    for (let i = 0; i < 4; i++) {
      const u = 0.176 + i * 0.146
      patch(
        lamp,
        'led',
        rounded((a, b) => lit(u + 0.086 * a, 0.079 + b * 0.092, 0.013), 0.33, 0.4),
        6,
        6,
      )
    }
    const guide = [
      ...seq(30, (u) => lit(0.898 - 0.767 * u, 0.86 - 0.068 * u, 0.016)),
      lit(0.086, 0.734, 0.016),
      lit(0.074, 0.558, 0.016),
      lit(0.081, 0.369, 0.016),
      ...seq(19, (u) => lit(0.114 + 0.683 * u, 0.297 + 0.054 * u, 0.016)),
    ]
    line(lamp, 'drl', guide, 0.0075)
    line(
      lamp,
      'alloy',
      seq(28, (u) => lit(0.097 + 0.85 * u, 0.951, 0.009)),
      0.003,
    )
  }
  const lip: Surface = (u, t) => {
    const w = u * 2 - 1
    return [
      -2.323 + 0.152 * w * w + 0.316 * w ** 6 - 0.182 * t,
      0.152 - 0.047 * t + 0.014 * w ** 6,
      w * (0.928 + 0.106 * t),
    ]
  }
  patch(g, 'carbon', lip, 96, 13)
  for (let k = 0; k < 15; k++) {
    const q = lip(0.047 + (0.906 * k) / 14, 0.732)
    fastener(g, q, [0, 1, 0], 0.0053, 'steel')
  }
  patch(g, 'black', (u, t) => offset(lip(u, 1), 0, -t * 0.018), 104, 1)
  line(
    g,
    'trim',
    seq(100, (u) => offset(lip(u, 1), 0, -0.013)),
    0.0025,
  )
  border(g, 'ink', lip, 0.009, 75)
  line(
    g,
    'trim',
    seq(95, (u) => offset(lip(u, 0.955), 0, 0.006)),
    0.0034,
  )
  patch(g, 'ink', (u, t) => at(lip(u, 1), [-1.822, 0.1, (2 * u - 1) * 1.009], t), 84, 2)
  for (const s of [-1, 1])
    line(
      g,
      'paint',
      seq(36, (u) => offset(lip(0.5 + s * (0.118 + 0.351 * u), 0.43), 0, 0.006)),
      0.005,
    )
}
function tailSkin(w: number, t: number): P {
  const z = abs(w),
    s = w < 0 ? -1 : 1,
    end = tailX,
    edge = tailTip
  const y = z / 0.67
  const ax = edge(y)
  const top: P =
    z <= 0.67 ? [ax, deck(ax, y), s * y * innerZ(ax)] : upper(end((z - 0.67) / 0.33), (z - 0.67) / 0.33, s)
  const join = side(end(1), 1 - t, s)
  const radius = 0.087
  const wall = 2.165
  const drop = 1 - t
  const blend = Math.max(0, (t - 0.667) / 0.333)
  const v = t + blend * blend * drop
  const width = z + z ** 4 * (1 - z)
  const base = wall + (end(1) - wall) * (0.46 * z * z + 0.54 * z ** 6)
  const x = mix(base, top[0], t) + radius * sin(PI * t) * (0.67 + 0.33 * t) * (1 - z ** 8)
  const a = 1 - z ** 8
  const h = mix(0.159, top[1], mix(t, v, a))
  const bottom = side(end(1), 1, s)
  const z0 = mix(bottom[2] * width, top[2], t)
  const z1 = join[2] - mix(bottom[2], upper(end(1), 1, s)[2], t)
  return [x, h, z0 + (1 - a) * z1]
}
export function tail() {
  const g = group(car, 'rearBumper')
  const face: Surface = (u, t) => tailSkin(2 * u - 1, t)
  patch(g, 'paint', face, 200, 44)
  const point = (w: number, t: number, d = 0.015) => offset(face(0.5 + w * 0.5, t), d)
  // The ribbon follows the fender around the corner at a nearly constant height.
  function atHeight(w: number, y: number, d: number): P {
    let l = 0,
      r = 1
    for (let j = 0; j < 14; j++) {
      const t = (l + r) * 0.5
      if (point(w, t)[1] < y) l = t
      else r = t
    }
    return point(w, (l + r) * 0.5, d)
  }
  patch(g, 'ink', (u, t) => atHeight(0.754 * (u - 0.5), 0.637 + 0.028 * t, 0.013), 42, 4)
  patch(g, 'carbon', (u, t) => atHeight((0.846 + 0.215 * t) * (u - 0.5), 0.694 + 0.123 * t, 0.008), 46, 12)
  for (const s of [-1, 1]) {
    const light = group(g, 'taillight' + s)
    const lamp = rounded(
      (u, t) =>
        atHeight(s * (0.362 + u * 0.516 + 0.025 * t), 0.618 + 0.029 * u + (0.061 + 0.035 * u) * t, 0.018),
      0.16,
      0.46,
    )
    patch(light, 'ink', lamp, 40, 6)
    border(light, 'ink', lamp, 0.008)
    for (const t of [0.21, 0.77])
      line(
        light,
        'tail',
        seq(36, (u) => offset(lamp(0.04 + 0.937 * u, t), 0.012)),
        0.011,
      )
    for (let i = 0; i < 19; i++)
      line(
        light,
        'tail',
        [offset(lamp(0.06 + 0.047 * i, 0.21), 0.013), offset(lamp(0.077 + 0.047 * i, 0.78), 0.013)],
        0.004,
      )
  }
  const emblem = atHeight(0, 0.721, 0.035)
  bar(g, 'ink', offset(emblem, -0.033), emblem, 0.061, 0.061, 48)
  badge(g, emblem[0] + 0.004, emblem[1], 0, 0.053, 1)
  box(g, 'ink', [2.326, 0.405, 0], [0.048, 0.164, 0.656], 0.028)
  box(g, 'satin', [2.355, 0.405, 0], [0.021, 0.129, 0.566], 0.014)
  for (const s of [-1, 1]) {
    fastener(g, [2.365, 0.405, 0.252 * s], [1, 0, 0], 0.007)
    const vent = rounded(
      (u, t) => point(s * (0.49 + u * 0.407), 0.39 + 0.089 * t + 0.01 * u, 0.048),
      0.185,
      0.413,
    )
    patch(g, 'mesh', vent, 24, 6)
    border(g, 'ink', vent, 0.005)
    line(
      g,
      'trim',
      seq(34, (u) => vent(u, 0.967)),
      0.002,
    )
  }
  const grille: Surface = (u, t) => point((u * 2 - 1) * (0.919 - 0.042 * t), 0.01 + t * 0.438, 0.03)
  patch(g, 'carbon', grille, 80, 20)
  border(g, 'ink', grille, 0.019)
  const diff: Surface = (u, t) => [
    mix(1.837, 2.35 - 0.138 * (2 * u - 1) ** 2, t),
    0.092 + (0.171 - 0.133 / (1 + Math.exp(-75 * (abs(2 * u - 1) - 0.574)))) * t,
    (2 * u - 1) * 0.987,
  ]
  patch(g, 'carbon', diff, 116, 8)
  for (let i = -3; i <= 3; i++) fastener(g, diff(0.5 + 0.06636 * i, 0.884), [0, 1, 0], 0.006, 'steel')
  for (const s of [-1, 1])
    line(
      g,
      'trim',
      seq(50, (u) => offset(diff(0.5 + s * 0.466 * u, 0.963), 0.003, 0.003)),
      0.003,
    )
  border(g, 'ink', diff, 0.013, 96)
  for (let j = -4; j <= 4; j++)
    plate(
      g,
      'carbon',
      [
        [1.76, 0.129],
        [2.37, 0.262],
        [2.293, 0.099],
        [1.8, 0.082],
      ],
      j * 0.131 - 0.008,
      j * 0.131 + 0.008,
    )
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const z = s * (0.659 + i * 0.133),
        x = 2.359 - 0.183 * z * z
      bar(g, 'steel', [2.03, 0.233, z], [x, 0.233, z], 0.068, 0.066, 44, true)
      bar(g, 'ink', [x - 0.065, 0.233, z], [x - 0.05, 0.233, z], 0.058, 0.058, 44)
      exhaustTrim(g, x, z)
      ring(g, 'chrome', [x, 0.233, z], 0.063, 0.006, 'x')
    }
    line(
      g,
      'tail',
      seq(19, (u) => point((0.638 + u * 0.279) * s, 0.323 - 0.013 * u, 0.049)),
      0.009,
    )
  }
  // Low split-plane wing. The central lower foil sits just above the hatch.
  const wing = group(car, 'wing')
  for (const s of [-1, 1]) {
    wingHardware(wing, s)
    const z = s * 0.453
    plate(
      wing,
      'carbon',
      [
        [1.897, 0.849],
        [2.124, 0.843],
        [2.148, 1.084],
        [2.261, 1.181],
        [2.118, 1.185],
        [2.029, 1.043],
        [2.02, 0.944],
      ],
      z - 0.012,
      z + 0.012,
    )
    line(
      wing,
      'trim',
      [
        [1.93, 0.867, z + 0.013 * s],
        [2.055, 0.979, z + 0.013 * s],
        [2.056, 1.048, z + 0.013 * s],
        [2.145, 1.165, z + 0.013 * s],
      ],
      0.0032,
    )
    plate(
      wing,
      'carbon',
      [
        [2.003, 1.109],
        [2.306, 1.096],
        [2.364, 1.232],
        [2.333, 1.256],
        [2.093, 1.25],
      ],
      s * 0.873 - 0.008,
      s * 0.873 + 0.008,
    )
    for (const x of [2.135, 2.281]) bar(wing, 'alloy', [x, 1.182, s * 0.875], [x, 1.182, s * 0.888], 0.006)
  }
  for (let i = 0; i < 2; i++) {
    const foil: Surface = (u, t) => [
      (i ? 2.035 : 1.881) + 0.285 * t + 0.037 * (2 * u - 1) ** 2,
      (i ? 1.154 : 0.935) + 0.059 * t - 0.019 * sin(PI * t) + 0.012 * (2 * u - 1) ** 2,
      (2 * u - 1) * (i ? 0.876 : 0.535),
    ]
    patch(wing, 'carbon', foil, 70, 12)
    border(wing, 'ink', foil, 0.011, 44)
    patch(wing, 'black', (u, t) => offset(foil(u, t), 0, -0.013), 66, 10)
    line(
      wing,
      'trim',
      seq(58, (u) => offset(foil(u, 1), 0, 0.01)),
      0.0035,
    )
  }
}
