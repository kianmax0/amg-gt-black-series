import { extractor, hoodCatch, fastener, stitch } from './detail'
import { Group } from 'three'
import {
  P,
  Surface,
  rounded,
  mix,
  offset,
  at,
  max,
  cos,
  sin,
  PI,
  abs,
  seq,
  line,
  bar,
  patch,
  group,
  box,
  border,
  ball,
  both,
  car,
} from './shape'
import { fascia, tail } from './ends'

import {
  tip,
  nose,
  tailTip,
  tailX,
  upper,
  innerZ,
  deck,
  side,
  cowl,
  hatch,
  fore,
  aft,
  crown,
  archR,
  wheelX,
  height,
  rise,
} from './profile'
const frontEnd = nose(1),
  rearEnd = tailX(1)
function belt(g: Group, s: number, a: number, b: number, edge: number) {
  const x = (u: number, t: number) => mix(edge < 0 ? nose(t) : a, edge > 0 ? tailX(t) : b, u)
  patch(g, 'paint', (u, t) => upper(x(u, t), t, s), 94, 36)
  const start = edge < 0 ? frontEnd : a,
    end = edge > 0 ? rearEnd : b
  const breaks = [start, end]
  if (edge) {
    const w = wheelX(edge),
      r = archR(w)
    for (const k of both) breaks.push(w + k * r, w + k * (r + 0.05))
    const arc = seq(78, (u) => w - r * cos(u * PI))
    const rim: P[] = arc.map((a) => side(a, 1, s))
    rim.unshift(side(w - r - 0.05, 1, s))
    rim.push(side(w + r + 0.05, 1, s))
    line(g, 'ink', rim, 0.008, false, 92)
    line(
      g,
      'paint',
      rim.map((p) => offset(p, 0, 0.008, s * 0.002)),
      0.006,
      false,
      92,
    )
    patch(
      g,
      'ink',
      (u, t) => {
        const p = side(w - r * cos(PI * u), 1, s)
        return [p[0], p[1], p[2] - s * t * 0.326]
      },
      78,
      1,
    )
    for (const d of both)
      patch(g, 'ink', (u, t) => offset(side(w + d * (r + 0.05 * u), 1, s), 0, 0, -s * t * 0.32), 6, 1)
  }
  breaks.sort((a, b) => a - b)
  for (let i = 1; i < breaks.length; i++) {
    const l = breaks[i - 1],
      h = breaks[i],
      arc = abs(h - l - 2 * archR(l)) < 0.001
    patch(
      g,
      'paint',
      (u, t) => side(mix(l, h, arc ? 0.5 - 0.5 * cos(u * PI) : u), t, s),
      arc ? 78 : max(6, Math.ceil((h - l) * 54)),
      23,
    )
  }
}
function canopy() {
  const roof = group(car, 'canopy')
  const rtop = (x: number, t: number): P => [x, crown(x, t), t * (0.586 - 0.025 * (x - 0.55))]
  const mid: Surface = (u, t) => rtop(mix(fore(2 * t - 1), aft(2 * t - 1), u), 2 * t - 1)
  patch(roof, 'carbon', mid, 44, 54)
  border(roof, 'ink', mid, 0.003)
  for (const d of both) {
    const glass = group(roof, d < 0 ? 'windscreen' : 'backlight')
    const wind: Surface = (u, t) => {
      const z = u * 2 - 1,
        x = (d < 0 ? cowl : hatch)(z),
        x1 = (d < 0 ? fore : aft)(z)
      const p = at([x, deck(x, z), innerZ(x) * z], rtop(x1, z), t)
      return offset(p, d * (d < 0 ? 0.034 : 0.058) * sin(PI * t), rise(t))
    }
    patch(glass, 'glass', wind, 64, 32)
    border(glass, 'ink', wind, 0.009, 44)
    for (const s of both) {
      line(
        roof,
        'paint',
        seq(30, (t) => wind((s + 1) / 2, t)),
        d < 0 ? 0.026 : 0.041,
      )
      line(
        roof,
        'ink',
        seq(28, (t) => wind(s > 0 ? 0.981 : 0.019, t)),
        0.007,
      )
    }
    if (d < 0) {
      for (let i = 0; i < 2; i++) {
        const p = 0.02 + i * 0.434
        line(
          glass,
          'rubber',
          seq(10, (t) => offset(wind(p + t * 0.49, 0.088 - 0.034 * t), -0.011, 0.009)),
          0.006,
        )
        line(
          glass,
          'ink',
          [
            offset(wind(p + 0.414, 0.022), -0.018, 0.008),
            offset(wind(p + 0.32, 0.06), -0.017, 0.008),
            offset(wind(p + 0.245, 0.071), -0.018, 0.008),
          ],
          0.009,
        )
      }
    } else {
      for (let j = 1; j <= 11; j++)
        line(
          glass,
          'mesh',
          seq(16, (u) => wind(0.025 + 0.95 * u, 0.072 * j)),
          0.001,
        )
    }
  }
  for (const s of both) {
    line(
      roof,
      'paint',
      seq(20, (t) => mid(t, s > 0 ? 1 : 0)),
      0.018,
    )
    const pillar: Surface = (u, t) => {
      const x = mix(0.843, hatch(1), u),
        p: P = [x, deck(x, 1), s * innerZ(x)]
      return offset(at(p, rtop(aft(1), s), t), 0.058 * sin(PI * t) * u, rise(t), s * 0.016 * sin(t * PI))
    }
    patch(roof, 'paint', pillar, 20, 22)
    const quarter: Surface = (u, t) => {
      const v = t * (0.885 - 0.81 * u)
      return offset(pillar(0.073 + u * 0.682, v), 0, 0.008, s * 0.009)
    }
    patch(roof, 'glass', quarter, 24, 18)
    border(roof, 'ink', quarter, 0.008)
  }
}
function door(s: number) {
  const x = cowl(1),
    b = 0.836
  const pivot: P = [x, 0, 0.954 * s],
    d = group(car, s > 0 ? 'doorL' : 'doorR', pivot)
  const panel = group(d, 'skin' + s, [-x, 0, -0.954 * s])
  belt(panel, s, x, b, 0)
  for (const q of [x, b]) {
    const seam = [...seq(16, (t) => upper(q, t, s)), ...seq(20, (t) => side(q, t, s)).slice(1)]
    line(panel, 'ink', seam, 0.005)
    patch(panel, 'satin', (u, t) => offset(side(q, u, s), 0, 0, -s * (0.213 + 0.043 * u) * t), 16, 1)
  }
  const glass: Surface = (u, t) => {
    const ax = mix(x, fore(1), t) - 0.034 * sin(PI * t),
      bx = mix(0.856, aft(1), t)
    const x0 = mix(x, 0.856, u)
    return [
      mix(ax, bx, u),
      mix(deck(x0, 1), crown(mix(fore(1), aft(1), u), 1) - 0.012, t) + rise(t) * (1 - 0.74 * u),
      s * (mix(innerZ(x0), 0.594 - 0.017 * u, t) + 0.022 * sin(PI * t)),
    ]
  }
  patch(panel, 'glass', glass, 28, 24)
  border(panel, 'ink', glass, 0.011)
  line(
    panel,
    'alloy',
    seq(24, (t) => offset(glass(t, 0), 0, 0.004, 0.007 * s)),
    0.003,
  )
  line(
    panel,
    'ink',
    seq(18, (t) => side(mix(x, b, t), 0.94, s)),
    0.004,
  )
  const trim: Surface = (u, t) => [
    mix(x + 0.018, b - 0.014, u),
    0.181 + 0.6 * t,
    s * (0.727 + 0.022 * sin(PI * t)),
  ]
  patch(panel, 'seat', trim, 14, 10)
  for (const y of [0.449, 0.544])
    stitch(panel, [-0.193, y, s * 0.673], [0.63, y + 0.038, s * 0.673], [0, 0.002, 0], 64)
  const handle = rounded((u, t) => [0.04 + u * 0.19, 0.578 + t * 0.045, s * 0.704], 0.19, 0.47)
  patch(panel, 'black', handle, 16, 6)
  line(
    panel,
    'alloy',
    seq(10, (t) => offset(handle(t, 0.62), 0, 0, -s * 0.011)),
    0.007,
  )
  for (let j = 0; j < 5; j++)
    box(panel, 'steel', [0.004 + 0.038 * j, 0.522, s * 0.674], [0.026, 0.007, 0.015], 0.002)
  box(panel, 'seat', [0.226, 0.756, s * 0.766], [1.161, 0.08, 0.143], 0.028)
  box(panel, 'satin', [0.242, 0.495, s * 0.717], [0.93, 0.064, 0.085], 0.022, [0, 0, 0.045])
  line(
    panel,
    'chrome',
    [
      [-0.245, 0.637, 0.709 * s],
      [0.03, 0.672, 0.714 * s],
      [0.37, 0.619, 0.708 * s],
      [0.708, 0.585, 0.709 * s],
    ],
    0.008,
  )
  for (let i = 0; i < 4; i++) ringAt(panel, -0.122, 0.343, s, 0.067 - 0.011 * i)
  const pt = side(0.618, 0.09, s)
  ball(panel, 'ink', pt, [0.118, 0.031, 0.012])
  box(panel, 'paint', offset(pt, 0, 0.003, 0.013 * s), [0.185, 0.033, 0.028], 0.011, [0, -s * 0.13, 0])
  line(panel, 'chrome', [offset(pt, -0.072, 0.01, 0), offset(pt, 0.062, 0.011, 0.025 * s)], 0.003)
  // Aerodynamic mirror with a separate reflective back
  line(
    panel,
    'carbon',
    [
      [-0.19, 0.801, 0.81 * s],
      [-0.197, 0.871, 0.94 * s],
      [-0.19, 0.907, 1.046 * s],
    ],
    0.023,
  )
  ball(panel, 'ink', [-0.193, 0.913, s * 1.062], [0.096, 0.058, 0.142])
  ball(panel, 'paint', [-0.197, 0.926, s * 1.063], [0.095, 0.054, 0.144])
  line(
    panel,
    'rubber',
    seq(32, (t) => [-0.19 + 0.095 * cos(t * PI * 2), 0.917, s * (1.063 + 0.144 * sin(t * PI * 2))] as P),
    0.003,
    true,
    38,
  )
  ball(panel, 'mirror', [-0.132, 0.92, s * 1.063], [0.036, 0.043, 0.124], [0, s * 0.13, 0])
  line(
    panel,
    'white',
    [
      [-0.29, 0.912, 1.066 * s],
      [-0.264, 0.918, 1.155 * s],
      [-0.207, 0.922, 1.207 * s],
    ],
    0.0045,
  )
}
function ringAt(g: Group, x: number, y: number, s: number, r: number) {
  line(
    g,
    'satin',
    seq(32, (t) => [x + r * cos(2 * PI * t), y + r * sin(2 * PI * t), s * 0.711] as P),
    0.002,
  )
}
function bonnet() {
  const g = group(car, 'bonnet', [cowl(0), height(cowl(0)), 0])
  const p = group(g, 'hoodPanel', [-cowl(0), -height(cowl(0)), 0])
  const hood: Surface = (u, t) => {
    const w = 2 * t - 1,
      x = mix(tip(w), cowl(w), u) + 0.002
    return [x, deck(x, w), w * innerZ(x)]
  }
  patch(p, 'paint', hood, 76, 88)
  border(p, 'ink', rounded(hood, 0.055, 0.066), 0.004, 72)
  // Raised enamel medallion mounted to the bonnet.
  const emblem = hood(0.018, 0.5)
  bar(p, 'alloy', emblem, offset(emblem, 0, 0.008), 0.037, 0.037, 48)
  bar(p, 'ink', offset(emblem, 0, 0.007), offset(emblem, 0, 0.01), 0.032, 0.032, 48)
  for (let i = 0; i < 3; i++)
    line(
      p,
      'chrome',
      [
        offset(emblem, 0, 0.012),
        offset(
          emblem,
          0.031 * cos((i * 2 * PI) / 3),
          0.012 + 0.006 * cos((i * 2 * PI) / 3),
          0.031 * sin((i * 2 * PI) / 3),
        ),
      ],
      0.002,
    )
  for (const s of both) {
    const brace = (a: number, b: number) => offset(hood(a, 0.5 + s * b), 0, -0.023)
    line(p, 'satin', [brace(0.029, 0.38), brace(0.292, 0.33), brace(0.794, 0.114), brace(0.934, 0.095)], 0.014)
    line(p, 'black', [brace(0.026, 0.436), brace(0.501, 0.436), brace(0.909, 0.431)], 0.021)
  }
  // The return lip and struts are visible when the hood is raised.
  patch(p, 'carbon', (u, t) => offset(hood(u, t), 0, -0.014), 34, 36)
  for (const s of both) {
    const point = (x: number, w: number, h = 0.004): P => [x, deck(x, w) + h, s * innerZ(x) * w]
    // Broad carbon extractors with rolled lips and a separate recessed throat.
    const duct = rounded(
      (u, t) => {
        const x = mix(-1.896 + 0.061 * t, -0.759 + 0.085 * t, u)
        const z = mix(0.351 + 0.06 * (1 - u), 0.918 - 0.078 * (1 - u) ** 2, t)
        return point(x, z, 0.006 + 0.014 * sin(t * PI) * sin(u * PI))
      },
      0.216,
      0.265,
    )
    patch(p, 'carbon', duct, 54, 24)
    border(p, 'ink', duct, 0.007, 52)
    const recess = rounded(
      (u, t) => offset(duct(0.058 + 0.912 * u, 0.044 + 0.912 * t), 0, 0.005 + 0.023 * u * u * sin(PI * t)),
      0.189,
      0.28,
    )
    patch(p, 'black', recess, 52, 25)
    extractor(p, recess)
    line(
      p,
      'trim',
      seq(36, (u) => recess(u, 0.97)),
      0.003,
    )
    const mouth = rounded((u, t) => offset(recess(0.824 + u * 0.162, 0.096 + t * 0.817), 0, 0.004), 0.23, 0.155)
    patch(p, 'mesh', mouth, 12, 22)
    border(p, 'ink', mouth, 0.004, 28)
    line(
      p,
      'satin',
      seq(25, (t) => mouth(0.04, t)),
      0.005,
    )
    line(
      p,
      'trim',
      seq(24, (t) => point(-1.897 + t * 1.184, 0.325 - 0.044 * t)),
      0.002,
    )
    for (const x of [-1.995, -0.708]) {
      const h = point(x, 0.735, 0.003)
      hoodCatch(p, h)
    }
    // Fender-top louvres
    const vents = group(car, 'vents' + s)
    for (let i = 0; i < 6; i++) {
      const a = -1.568 + i * 0.071
      const fn: Surface = (u, t) =>
        offset(
          upper(a + 0.039 * u + 0.035 * t, 0.12 + t * (0.399 - 0.053 * abs(2.5 - i)), s),
          0,
          0.006,
          s * 0.003,
        )
      patch(vents, 'carbon', fn, 6, 12)
      line(
        vents,
        'paint',
        seq(14, (t) => offset(fn(0, t), 0, 0.006)),
        0.008,
      )
      line(
        vents,
        'trim',
        seq(14, (t) => offset(fn(0, t), 0, 0.01)),
        0.003,
      )
    }
  }
  const scoop = rounded(
    (u, t) => offset(hood(0.694 + 0.067 * u, 0.5 + (t - 0.5) * (0.289 - 0.028 * u)), 0, 0.008 + 0.01 * u),
    0.31,
    0.17,
  )
  patch(p, 'mesh', scoop, 12, 34)
  border(p, 'ink', scoop, 0.005)
  line(
    p,
    'paint',
    seq(36, (t) => offset(scoop(0.99, t), 0, 0.005)),
    0.011,
  )
  line(
    p,
    'trim',
    seq(32, (t) => offset(scoop(0.025, t), 0, 0.003)),
    0.002,
  )
}
function trim(s: number) {
  const g = group(car, 'skirt' + s)

  // A shallow cove behind the front wheel with a thin horizontal blade.
  const vent = rounded(
    (u, t) =>
      offset(side(mix(-0.86 + 0.045 * t, -0.372, u), 0.077 + 0.335 * t + 0.039 * u, s), 0, 0, 0.005 * s),
    0.3,
    0.37,
  )
  patch(g, 'paint', vent, 28, 12)
  line(
    g,
    'satin',
    seq(24, (u) => vent(u, 0.032)),
    0.003,
  )
  line(
    g,
    'carbon',
    seq(30, (u) => offset(vent(u, 0.935), 0, 0, 0.018 * s)),
    0.012,
  )
  line(
    g,
    'alloy',
    seq(30, (u) => offset(vent(u, 0.935), 0.002, 0.006, 0.029 * s)),
    0.003,
  )
  const sill: Surface = (u, t) => {
    const x = mix(-0.902, 0.9, u)
    return [
      x,
      0.111 + 0.105 * (1 - t) + 0.033 * cos(2 * u * PI),
      s * (0.924 + 0.049 * cos(2 * PI * u) + sin(t * 1.42) * 0.074),
    ]
  }
  patch(g, 'carbon', sill, 52, 8)
  line(
    g,
    'alloy',
    seq(48, (t) => offset(sill(0.031 + 0.938 * t, 0.719), 0, 0.002, 0.001 * s)),
    0.002,
  )
  for (let i = 0; i < 9; i++)
    fastener(g, offset(sill(0.046 + (0.908 * i) / 8, 0.391), 0, 0.001, 0.002 * s), [0, 0.3, s], 0.005, 'steel')
  border(g, 'ink', sill, 0.011)
  line(
    g,
    'trim',
    seq(40, (u) => sill(u, 0.89)),
    0.005,
  )
  for (const x of [-0.812, 0.808]) bar(g, 'carbon', [x, 0.17, 0.81 * s], [x, 0.17, 0.957 * s], 0.069)
}
export function body() {
  bonnet()
  canopy()
  for (const s of both) {
    const front = group(car, 'fenderF' + s),
      rear = group(car, 'fenderR' + s)
    belt(front, s, frontEnd, cowl(1), -1)
    belt(rear, s, 0.836, rearEnd, 1)
    // Body-colored fuel door, encircled by the actual shoulder profile.
    if (s === -1) {
      const seam = seq(48, (t) =>
        offset(upper(1.202 + 0.097 * cos(t * PI * 2), 0.55 + 0.218 * sin(t * PI * 2), s), 0, 0.001, 0.001 * s),
      )
      line(rear, 'ink', seam, 0.0035, true, 56)
    }
    const shut = seq(30, (u) => offset(side(mix(1.858, rearEnd, u), 0.42 + 0.03 * u, s), 0, 0, s * 0.001))
    line(rear, 'ink', shut, 0.002)
    door(s)
    trim(s)
  }
  const trunk = group(car, 'trunk')
  const trunkPanel: Surface = (u, t) => {
    const w = 2 * t - 1,
      x = mix(hatch(w), tailTip(w), u)
    return [x, deck(x, w), w * innerZ(x)]
  }
  patch(trunk, 'paint', trunkPanel, 25, 45)
  border(trunk, 'ink', rounded(trunkPanel, 0.081, 0.044), 0.004, 48)
  fascia()
  tail()
}
