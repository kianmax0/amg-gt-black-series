import { fastener, stitch, coupler } from './detail'
import {
  P,
  at,
  Surface,
  offset,
  sin,
  cos,
  PI,
  TAU,
  seq,
  abs,
  patch,
  border,
  car,
  group,
  line,
  bar,
  box,
  ring,
  badge,
  both,
} from './shape'

export function engine() {
  const bay = group(car, 'bay')
  box(bay, 'black', [-1.391, 0.227, 0], [1.702, 0.066, 1.344], 0.035)
  box(bay, 'carbon', [-0.61, 0.52, 0], [0.071, 0.51, 1.254], 0.023)
  box(bay, 'mesh', [-2.031, 0.463, 0], [0.099, 0.433, 1.12], 0.023)
  for (let i = -18; i <= 18; i++) box(bay, 'satin', [-1.977, 0.46, i * 0.028], [0.012, 0.389, 0.005])
  for (const s of both) {
    box(bay, 'ink', [-1.363, 0.436, 0.596 * s], [1.512, 0.473, 0.12], 0.033)
    box(bay, 'carbon', [-1.611, 0.618, s * 0.454], [0.443, 0.15, 0.218], 0.044, [0, -s * 0.212, 0])
    for (let j = 0; j < 9; j++)
      bar(bay, 'satin', [-1.769 + 0.034 * j, 0.698, 0.398 * s], [-1.747 + 0.034 * j, 0.698, 0.535 * s], 0.005)
    bar(bay, 'satin', [-1.119, 0.512, 0.53 * s], [-1.119, 0.718, 0.53 * s], 0.091)
    ring(bay, 'alloy', [-1.119, 0.716, 0.53 * s], 0.071, 0.005, 'y')
    for (let k = 0; k < 3; k++) {
      const x = -1.119 + 0.064 * cos((k * TAU) / 3),
        z = s * 0.53 + 0.064 * sin((k * TAU) / 3)
      bar(bay, 'chrome', [x, 0.714, z], [x, 0.731, z], 0.009, 0.009, 6)
    }
    line(
      bay,
      'chrome',
      [
        [-1.127, 0.718, 0.523 * s],
        [-0.783, 0.754, 0.357 * s],
        [-0.655, 0.759, 0.1 * s],
      ],
      0.018,
    )
    line(
      bay,
      'rubber',
      [
        [-1.69, 0.567, 0.448 * s],
        [-1.83, 0.554, 0.355 * s],
        [-1.847, 0.488, 0.223 * s],
        [-1.61, 0.496, 0.219 * s],
      ],
      0.051,
    )
  }
  // Wheelhouse liners, cowl seal and the strut tower cross member.
  for (const s of both) {
    box(bay, 'black', [-1.327, 0.699, s * 0.653], [1.076, 0.071, 0.157], 0.025)
    line(
      bay,
      'rubber',
      [
        [-1.97, 0.668, s * 0.571],
        [-1.74, 0.76, s * 0.631],
        [-1.297, 0.769, s * 0.635],
        [-0.681, 0.764, s * 0.581],
      ],
      0.014,
    )
    for (let j = 0; j < 4; j++) fastener(bay, [-1.768 + 0.263 * j, 0.734, s * 0.605], [0, 1, 0], 0.009)
    line(
      bay,
      'satin',
      [
        [-0.89, 0.655, s * 0.31],
        [-0.778, 0.724, s * 0.294],
        [-0.756, 0.743, s * 0.191],
        [-0.61, 0.742, s * 0.141],
      ],
      0.012,
    )
    box(bay, 'steel', [-0.665, 0.751, s * 0.102], [0.086, 0.027, 0.081], 0.007)
    fastener(bay, [-0.661, 0.769, s * 0.105], [0, 1, 0], 0.01)
  }
  bar(bay, 'alloy', [-0.66, 0.749, -0.104], [-0.66, 0.749, 0.104], 0.018)
  line(
    bay,
    'rubber',
    seq(30, (t) => [-0.587, 0.769 + 0.023 * sin(t * PI), 1.18 * t - 0.59] as P),
    0.011,
  )
  // Radiator bracing, paired fan shrouds and coolant plumbing.
  box(bay, 'carbon', [-2.03, 0.69, 0], [0.146, 0.036, 1.17], 0.01)
  for (let k = -4; k <= 4; k++) fastener(bay, [-2.041, 0.709, 0.131 * k], [0, 1, 0], 0.008)
  for (const s of both) {
    const z = s * 0.272
    ring(bay, 'black', [-1.949, 0.473, z], 0.177, 0.013, 'x', 48)
    bar(bay, 'satin', [-1.972, 0.473, z], [-1.909, 0.473, z], 0.056, 0.042, 20)
    for (let k = 0; k < 9; k++) {
      const a = (k * TAU) / 9
      patch(
        bay,
        'rubber',
        (u, t) => {
          const r = 0.045 + 0.126 * t,
            phi = a + 0.35 * t + 0.264 * u
          return [-1.925 - 0.029 * u, 0.473 + r * sin(phi), z + r * cos(phi)]
        },
        4,
        7,
      )
    }
    line(
      bay,
      'rubber',
      [
        [-1.967, 0.641, 0.308 * s],
        [-1.807, 0.657, 0.268 * s],
        [-1.743, 0.624, 0.138 * s],
        [-1.55, 0.578, 0.129 * s],
      ],
      0.024,
    )
    coupler(bay, [-1.929, 0.646, 0.302 * s], [-1.868, 0.654, 0.292 * s], 0.026)
    for (let k = 0; k < 3; k++) {
      const z = (0.566 + 0.027 * k) * s
      line(
        bay,
        k === 1 ? 'satin' : 'ink',
        [
          [-1.776, 0.679, z],
          [-1.47, 0.694, z],
          [-1.39, 0.702, z],
          [-1.294, 0.699, z + 0.024 * s],
          [-0.96, 0.694, z + 0.038 * s],
          [-0.729, 0.675, z],
        ],
        0.009,
      )
    }
    for (let k = 0; k < 3; k++) {
      const a = (k * TAU) / 3
      const x = -1.118 + 0.046 * sin(a),
        z = 0.53 * s + 0.046 * cos(a)
      fastener(bay, [x, 0.722, z], [0, 1, 0], 0.008)
    }
    bar(bay, 'black', [-1.119, 0.711, 0.53 * s], [-1.119, 0.741, 0.53 * s], 0.035, 0.024, 28)
    ring(bay, 'chrome', [-1.119, 0.74, 0.53 * s], 0.024, 0.0027, 'y')
    box(bay, 'seat', [-0.822, 0.644, 0.482 * s], [0.243, 0.124, 0.166], 0.023)
    box(bay, 'satin', [-0.822, 0.711, 0.482 * s], [0.218, 0.021, 0.141], 0.007)
    if (s === 1) {
      for (let j = -2; j <= 2; j++)
        box(bay, 'rubber', [-0.822 + 0.034 * j, 0.724, 0.482], [0.015, 0.007, 0.124])
    } else {
      bar(bay, 'black', [-0.822, 0.716, -0.482], [-0.822, 0.759, -0.482], 0.053, 0.045, 24)
      ring(bay, 'chrome', [-0.822, 0.759, -0.482], 0.039, 0.003, 'y')
      box(bay, 'trim', [-0.822, 0.764, -0.482], [0.066, 0.012, 0.013], 0.004)
    }
  }
  const motor = group(car, 'engine', [-1.18, 0.332, 0])
  const pan = group(motor, 'oilpan')
  box(pan, 'steel', [0, -0.089, 0], [0.733, 0.092, 0.285], 0.023)
  box(pan, 'ink', [0, -0.135, 0], [0.626, 0.019, 0.246], 0.008)
  for (let i = 0; i < 9; i++) box(pan, 'satin', [0.07 * i - 0.28, -0.146, 0], [0.018, 0.018, 0.216], 0.006)
  for (const s of both) {
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.085
      bar(pan, 'chrome', [x, -0.117, s * 0.121], [x, -0.139, s * 0.121], 0.009, 0.009, 6)
      box(pan, 'alloy', [x, -0.092, s * 0.141], [0.015, 0.071, 0.017], 0.004)
    }
    line(
      pan,
      'alloy',
      [
        [-0.364, -0.068, 0.145 * s],
        [0.355, -0.068, 0.145 * s],
      ],
      0.007,
    )
  }
  // Equal pitch radii give all three pulleys the crankshaft speed. The
  // straight spans meet tangential circular arcs, so the belt stays taut.
  const accessories = group(motor, 'accessories')
  const centers: P[] = [
    [-0.401, 0, 0],
    [-0.401, 0.123, -0.176],
    [-0.401, 0.123, 0.176],
  ]
  const tangents = centers.map((p, i) => {
    const next = centers[(i + 1) % centers.length]
    return Math.atan2(next[2] - p[2], next[1] - p[1]) - PI / 2
  })
  for (const [i, center] of centers.entries()) {
    const pulley = group(accessories, 'pulley' + i, center)
    bar(pulley, 'black', [-0.016, 0, 0], [0.02, 0, 0], 0.061, 0.061, 36)
    ring(pulley, 'chrome', [-0.017, 0, 0], 0.055, 0.003, 'x')
    ring(pulley, 'steel', [-0.018, 0, 0], 0.03, 0.003, 'x')
    fastener(pulley, [-0.018, 0, 0], [-1, 0, 0], 0.014)
    for (let k = 0; k < 6; k++) {
      const a = (TAU * k) / 6
      const bolt: P = [-0.018, 0.04 * cos(a), 0.04 * sin(a)]
      fastener(pulley, bolt, [-1, 0, 0], 0.005, 'alloy')
    }
    if (i) {
      bar(accessories, 'steel', offset(center, 0.022), offset(center, 0.185), 0.055, 0.071, 24)
      for (let k = 0; k < 6; k++)
        ring(accessories, 'satin', offset(center, 0.038 + 0.015 * k), 0.059 + 0.0013 * k, 0.004, 'x', 22)
      bar(accessories, 'satin', offset(center, 0.13), [-0.253, 0.04, 0], 0.025)
    }
    const a = tangents[(i + 2) % 3],
      b = tangents[i],
      span = (b - a + TAU) % TAU
    const arc = (p: P, phi: number, t: number) =>
      offset(p, 0.032 * t - 0.016, 0.065 * cos(phi), 0.065 * sin(phi))
    patch(accessories, 'rubber', (u, t) => arc(center, a + u * span, t), 24, 1)
    patch(accessories, 'rubber', (u, t) => at(arc(center, b, t), arc(centers[(i + 1) % 3], b, t), u), 1, 1)
    for (const t of [0, 0.96]) {
      line(
        accessories,
        'satin',
        seq(18, (u) => arc(center, a + u * span, t)),
        0.0026,
        false,
        19,
        5,
      )
      bar(accessories, 'satin', arc(center, b, t), arc(centers[(i + 1) % 3], b, t), 0.0026, 0.0026, 5)
    }
  }
  const crank = group(motor, 'crank')
  bar(crank, 'steel', [-0.421, 0, 0], [0.391, 0, 0], 0.026, 0.026, 24)
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.167,
      d = j === 1 || j === 2 ? -1 : 1
    bar(crank, 'chrome', [x - 0.042, 0.05 * d, 0], [x + 0.042, 0.05 * d, 0], 0.021, 0.021, 28)
    for (const k of both) {
      const r = x + k * 0.049
      box(crank, 'steel', [r, 0.009 * d, 0], [0.022, 0.153, 0.074], 0.01)
      bar(crank, 'satin', [r - 0.012, -0.031 * d, 0], [r + 0.012, -0.031 * d, 0], 0.056, 0.056, 26)
    }
  }
  for (const [r, z] of [
    [0.085, -0.362],
    [0.064, -0.389],
    [0.121, 0.349],
  ]) {
    bar(crank, 'black', [z, 0, 0], [z + 0.034, 0, 0], r, r, 36)
    ring(crank, 'chrome', [z - 0.003, 0, 0], r * 0.81, 0.005, 'x')
    for (let j = 0; j < 6; j++)
      bar(
        crank,
        'alloy',
        [z - 0.011, r * 0.57 * sin((j * PI) / 3), r * 0.57 * cos((j * PI) / 3)],
        [z, r * 0.57 * sin((j * PI) / 3), r * 0.57 * cos((j * PI) / 3)],
        0.008,
        0.008,
        6,
      )
  }
  for (const s of both) {
    const bank = group(motor, 'bank' + s)
    bank.rotation.x = (s * PI) / 4
    const block = group(bank, 'block' + s),
      head = group(bank, 'cylhead' + s),
      cover = group(bank, 'cover' + s)
    box(block, 'steel', [0, 0.184, 0], [0.691, 0.205, 0.187], 0.016)
    box(head, 'satin', [0, 0.297, 0], [0.722, 0.052, 0.209], 0.008)
    box(cover, 'carbon', [0, 0.37, 0], [0.718, 0.091, 0.216], 0.03)
    box(cover, 'black', [0, 0.413, 0], [0.618, 0.018, 0.146], 0.008)
    for (let j = 0; j < 5; j++)
      box(cover, j === 2 ? 'alloy' : 'steel', [0, 0.424, 0.021 * (j - 2)], [0.537, 0.005, 0.007])
    for (const k of both) {
      const cam = group(bank, 'cam' + s + '_' + k, [0, 0.335, k * 0.054])
      bar(cam, 'chrome', [-0.346, 0, 0], [0.338, 0, 0], 0.014)
      bar(cam, 'satin', [-0.371, 0, 0], [-0.349, 0, 0], 0.044, 0.044, 24)
      for (let j = 0; j < 8; j++) {
        const x = (j - 3.5) * 0.079
        bar(
          cam,
          'steel',
          [x - 0.011, 0.007 * cos(j * 1.571), 0.007 * sin(j * 1.571)],
          [x + 0.011, 0.007 * cos(j * 1.571), 0.007 * sin(j * 1.571)],
          0.022,
        )
        const valve = group(bank, 'valve' + s + '_' + k + '_' + j, [x, 0.278, k * 0.054])
        bar(valve, 'chrome', [0, -0.023, 0], [0, 0.04, 0], 0.005)
        bar(valve, 'satin', [0, -0.026, 0], [0, -0.02, 0], 0.017, 0.014)
        line(
          valve,
          'steel',
          seq(36, (t) => [0.011 * sin(t * TAU * 4), -0.004 + t * 0.036, 0.011 * cos(t * TAU * 4)] as P),
          0.00195,
          false,
          42,
          4,
        )
        bar(valve, 'alloy', [0, 0.031, 0], [0, 0.036, 0], 0.013, 0.013, 12)
      }
      for (let i = 0; i < 6; i++)
        bar(
          cover,
          'alloy',
          [(i - 2.5) * 0.123, 0.401, 0.085 * k],
          [(i - 2.5) * 0.123, 0.414, 0.085 * k],
          0.007,
          0.007,
          6,
        )
    }
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 0.167 + 0.018 * s
      const piston = group(bank, 'piston' + s + '_' + j, [x, 0.167, 0])
      bar(piston, 'alloy', [0, -0.034, 0], [0, 0.039, 0], 0.063, 0.063, 40)
      for (let i = 0; i < 3; i++) ring(piston, 'ink', [0, 0.009 + 0.01 * i, 0], 0.063, 0.0024, 'y')
      bar(piston, 'satin', [-0.065, 0, 0], [0.065, 0, 0], 0.012)
      const rod = group(motor, 'rod' + s + '_' + j, [x, 0, 0])
      bar(rod, 'steel', [0, 0, 0], [0, 0.167, 0], 0.023, 0.014)
      box(rod, 'alloy', [0, 0.084, 0], [0.027, 0.124, 0.039], 0.005)
      for (const k of both) {
        fastener(rod, [k * 0.014, 0.037, 0], [k, 0, 0], 0.006)
        bar(piston, 'steel', [0, 0.039, k * 0.029], [0, 0.04, k * 0.029], 0.015, 0.015, 16)
        ring(piston, 'satin', [0, 0.04, k * 0.029], 0.015, 0.0016, 'y', 16)
      }
      ring(rod, 'chrome', [0, 0, 0], 0.027, 0.008, 'x')
      ring(rod, 'steel', [0, 0.167, 0], 0.018, 0.006, 'x')
      bar(block, 'satin', [x, 0.101, 0], [x, 0.289, 0], 0.08, 0.08, 36, true)
      ring(block, 'alloy', [x, 0.286, 0], 0.077, 0.004, 'y')
      for (const side of both) {
        const h = side > 0 ? 0.292 : 0.078
        bar(block, 'ink', [x, h, 0], [x, h + 0.003, 0], 0.065, 0.065, 32)
        ring(block, 'chrome', [x, h, 0.0], 0.067, 0.004, 'y')
        ring(block, 'steel', [x, h + 0.004, 0], 0.053, 0.005, 'y')
        for (const j of both) {
          bar(
            block,
            'satin',
            [x + j * 0.068, 0.063, 0.079 * side],
            [x + j * 0.068, 0.29, 0.079 * side],
            0.013,
            0.012,
            7,
          )
          bar(
            block,
            'alloy',
            [x + j * 0.068, 0.281, 0.079 * side],
            [x + j * 0.068, 0.301, 0.079 * side],
            0.009,
            0.009,
            6,
          )
        }
        box(block, 'alloy', [x, 0.176, side * 0.094], [0.113, 0.041, 0.011], 0.004)
        box(block, 'satin', [x, 0.157, side * 0.097], [0.081, 0.099, 0.011], 0.004)
        ring(block, 'chrome', [x, 0.157, side * 0.104], 0.025, 0.004)
        bar(block, 'black', [x, 0.157, side * 0.101], [x, 0.157, side * 0.108], 0.017, 0.017, 8)
      }
      line(
        head,
        'steel',
        [
          [x, 0.28, 0.093 * s],
          [x, 0.26, 0.174 * s],
          [x - 0.048, 0.197, 0.194 * s],
          [x - 0.089, 0.176, 0.146 * s],
        ],
        0.028,
      )
      line(
        cover,
        'ink',
        [
          [x, 0.34, -0.091 * s],
          [x, 0.417, -0.123 * s],
          [x - 0.07, 0.417, -0.124 * s],
        ],
        0.011,
      )
    }
    // One rail, four coil leads and threaded fasteners per cylinder bank.
    bar(cover, 'alloy', [-0.315, 0.377, -s * 0.114], [0.316, 0.377, -s * 0.114], 0.011)
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.167
      box(cover, 'satin', [x, 0.424, s * 0.073], [0.067, 0.022, 0.042], 0.005)
      fastener(cover, [x, 0.436, s * 0.073], [0, 1, 0], 0.007)
      line(
        cover,
        'rubber',
        [
          [x, 0.375, -s * 0.114],
          [x - 0.023, 0.401, -s * 0.128],
          [x - 0.05, 0.428, -s * 0.113],
          [x - 0.059, 0.429, -s * 0.067],
        ],
        0.007,
      )
      coupler(cover, [x + 0.012, 0.377, -s * 0.114], [x + 0.036, 0.377, -s * 0.114], 0.012)
    }
    const turbo = group(motor, 'turbo' + s)
    const p: P = [-0.209, 0.295, 0.087 * s]
    bar(turbo, 'satin', offset(p, -0.065), offset(p, 0.12), 0.067, 0.067, 28)
    ring(turbo, 'alloy', p, 0.066, 0.023, 'x')
    ring(turbo, 'chrome', offset(p, -0.062), 0.045, 0.01, 'x')
    bar(turbo, 'ink', offset(p, -0.069), offset(p, -0.066), 0.039)
    for (let i = 0; i < 8; i++)
      bar(
        turbo,
        'alloy',
        offset(p, -0.071),
        offset(p, -0.07, 0.035 * sin((PI * i) / 4), 0.035 * cos((PI * i) / 4)),
        0.003,
      )
    line(
      turbo,
      'satin',
      [offset(p, 0, 0.062), [-0.137, 0.375, 0.113 * s], [0.058, 0.355, 0.101 * s], [0.225, 0.276, 0.059 * s]],
      0.038,
    )
    line(
      turbo,
      'rubber',
      [offset(p, -0.05), [-0.364, 0.265, 0.082 * s], [-0.446, 0.297, 0.196 * s], [-0.399, 0.313, 0.379 * s]],
      0.057,
    )
    for (let i = 0; i < 6; i++) {
      const t = i / 6
      const pos: P = [-0.446 + 0.02 * t * t, 0.297 + 0.013 * t, (0.195 + 0.131 * t) * s]
      ring(turbo, 'steel', pos, 0.057, 0.0033, 'z', 32).rotation.y = 0.264 * t * s
    }
    coupler(turbo, [-0.415, 0.311, 0.33 * s], [-0.4, 0.313, 0.37 * s], 0.057)
    line(
      turbo,
      'alloy',
      [
        [-0.25, 0.346, 0.155 * s],
        [-0.17, 0.386, 0.179 * s],
        [-0.047, 0.348, 0.195 * s],
        [0.07, 0.305, 0.213 * s],
      ],
      0.007,
    )
    for (let i = 0; i < 4; i++) {
      const phi = (i * PI) / 2
      fastener(turbo, offset(p, -0.068, 0.056 * sin(phi), 0.056 * cos(phi)), [-1, 0, 0], 0.0045)
    }
  }
  const plenum = group(motor, 'plenum')
  box(plenum, 'ink', [0.104, 0.351, 0], [0.442, 0.109, 0.21], 0.035)
  box(plenum, 'carbon', [0.014, 0.393, 0], [0.554, 0.043, 0.268], 0.019)
  for (let i = 0; i < 2; i++) box(plenum, 'steel', [0.014, 0.417, (i - 0.5) * 0.21], [0.524, 0.009, 0.01])
  box(plenum, 'alloy', [0.147, 0.419, 0], [0.121, 0.009, 0.109], 0.006)
  for (const s of both)
    for (const k of both) fastener(plenum, [0.014 + k * 0.245, 0.416, 0.079 * s], [0, 1, 0], 0.006)
}
export function cabin() {
  const g = group(car, 'cabin')
  box(g, 'seat', [0.203, 0.223, 0], [1.421, 0.072, 1.42], 0.03)
  box(g, 'black', [-0.427, 0.456, 0], [0.131, 0.481, 1.461], 0.054)
  box(g, 'seat', [0.911, 0.532, 0], [0.091, 0.615, 1.43], 0.036)
  box(g, 'carbon', [0.207, 0.346, 0], [1.259, 0.199, 0.317], 0.048)
  box(g, 'satin', [0.063, 0.43, 0], [0.788, 0.051, 0.276], 0.024)
  for (let i = 0; i < 6; i++)
    for (const s of both) {
      const x = -0.183 + 0.086 * i
      bar(g, 'black', [x, 0.455, s * 0.094], [x, 0.47, s * 0.094], 0.032, 0.03, 14)
      ring(g, 'alloy', [x, 0.472, s * 0.094], 0.024, 0.003, 'y', 24)
    }
  box(g, 'black', [0.13, 0.468, 0], [0.187, 0.04, 0.108], 0.018)
  box(g, 'seat', [0.479, 0.464, 0], [0.32, 0.116, 0.244], 0.033)
  bar(g, 'chrome', [-0.027, 0.427, 0], [0.008, 0.58, 0], 0.023)
  box(g, 'carbon', [0.009, 0.575, 0], [0.071, 0.088, 0.092], 0.031)
  for (const s of both) {
    stitch(g, [0.341, 0.524, 0.092 * s], [0.611, 0.524, 0.092 * s], [0, 0, 0.002], 31)
    for (let j = 0; j < 6; j++) {
      const x = -0.183 + 0.086 * j
      bar(g, 'trim', [x, 0.469, 0.094 * s], [x, 0.475, 0.094 * s], 0.016, 0.015, 18)
      box(g, 'white', [x, 0.477, 0.094 * s], [0.011, 0.002, 0.002])
      if (j % 2 === 0) box(g, 'white', [x, 0.477, 0.094 * s], [0.002, 0.002, 0.011])
    }
    box(g, 'steel', [0.218, 0.263, s * 0.368], [0.571, 0.031, 0.022], 0.004)
  }
  const dash = group(g, 'dash')
  for (const x of [-0.188, -0.193]) stitch(dash, [x, 0.771, -0.588], [x, 0.771, 0.615], [-0.0017, 0, 0], 108)
  box(dash, 'carbon', [-0.104, 0.676, -0.37], [0.02, 0.11, 0.332], 0.009)
  line(
    dash,
    'chrome',
    [
      [-0.093, 0.629, -0.548],
      [-0.087, 0.629, -0.377],
      [-0.084, 0.629, -0.199],
    ],
    0.0035,
  )
  box(dash, 'black', [-0.113, 0.542, -0.394], [0.045, 0.127, 0.407], 0.021)
  box(dash, 'alloy', [-0.085, 0.573, -0.398], [0.008, 0.01, 0.079], 0.003)
  for (const s of both) {
    line(
      dash,
      'satin',
      [
        [-0.105, 0.646, s * 0.205],
        [-0.029, 0.539, s * 0.178],
        [0.185, 0.455, s * 0.152],
      ],
      0.012,
    )
    line(
      dash,
      'rubber',
      [
        [-0.108, 0.692, s * 0.244],
        [-0.081, 0.667, s * 0.233],
        [-0.045, 0.619, s * 0.224],
      ],
      0.017,
    )
  }
  box(dash, 'black', [-0.083, 0.598, 0], [0.113, 0.083, 0.378], 0.013)
  for (let i = 0; i < 7; i++) {
    const z = 0.043 * (i - 3)
    box(dash, 'steel', [-0.024, 0.6, z], [0.021, 0.029, 0.032], 0.004)
    box(dash, 'ink', [-0.015, 0.605, z], [0.008, 0.014, 0.026])
    box(dash, 'white', [-0.01, 0.605, z], [0.003, 0.002, 0.012])
  }
  for (const s of both) {
    bar(dash, 'satin', [-0.048, 0.599, s * 0.167], [-0.001, 0.599, s * 0.167], 0.027, 0.027, 24)
    ring(dash, 'alloy', [0, 0.599, s * 0.167], 0.024, 0.002, 'x')
  }
  box(dash, 'seat', [-0.299, 0.69, 0], [0.374, 0.159, 1.399], 0.06)
  line(
    dash,
    'alloy',
    [
      [-0.131, 0.694, -0.682],
      [-0.098, 0.657, 0],
      [-0.135, 0.694, 0.683],
    ],
    0.007,
  )
  box(dash, 'ink', [-0.179, 0.808, 0], [0.047, 0.137, 0.341], 0.015, [0, 0, 0.12])
  box(dash, 'lens', [-0.155, 0.808, 0], [0.006, 0.108, 0.301], 0, [0, 0, 0.12])
  for (const z of [-0.606, -0.159, -0.053, 0.053, 0.159, 0.606]) {
    const x = abs(z) > 0.39 ? -0.107 : -0.083
    bar(dash, 'ink', [x - 0.057, 0.702, z], [x, 0.702, z], 0.049, 0.048, 32)
    ring(dash, 'alloy', [x, 0.702, z], 0.046, 0.004, 'x')
    ring(dash, 'steel', [x + 0.003, 0.702, z], 0.037, 0.002, 'x', 28)
    box(dash, 'chrome', [x + 0.007, 0.702, z], [0.007, 0.011, 0.028], 0.002)
    for (const k of both)
      bar(dash, 'trim', [x + 0.002, 0.672, z + k * 0.016], [x + 0.002, 0.732, z + k * 0.016], 0.0015)
    for (let j = -2; j <= 2; j++)
      bar(dash, 'satin', [x, 0.702 + 0.015 * j, z - 0.033], [x, 0.702 + 0.015 * j, z + 0.033], 0.003)
  }
  box(dash, 'black', [-0.136, 0.752, 0.396], [0.132, 0.163, 0.354], 0.044)
  for (const z of [0.318, 0.475]) {
    bar(dash, 'ink', [-0.097, 0.751, z], [-0.064, 0.751, z], 0.069, 0.068, 36)
    ring(dash, 'chrome', [-0.06, 0.751, z], 0.066, 0.004, 'x')
    for (let j = 0; j < 24; j++) {
      const a = j * 0.223 + 0.401
      bar(
        dash,
        'white',
        [-0.059, 0.751 - 0.059 * cos(a), z + 0.059 * sin(a)],
        [-0.059, 0.751 - 0.05 * cos(a), z + 0.05 * sin(a)],
        0.0018,
        0.0018,
        6,
      )
    }
    bar(dash, 'steel', [-0.054, 0.751, z], [-0.049, 0.751, z], 0.009, 0.008, 24)
    const needle = group(dash, 'needle' + (z > 0.4 ? 'A' : 'B'), [-0.055, 0.751, z])
    bar(needle, 'tail', [0, 0, 0], [0, -0.046, 0.02], 0.003, 0.001)
  }
  for (let j = 0; j < 2; j++)
    box(g, 'alloy', [-0.344, 0.343, 0.313 + 0.146 * j], [0.022, 0.116, 0.071], 0.008, [0, 0, 0.36])
  const wheel = group(g, 'steering', [0.086, 0.697, 0.392])
  wheel.rotation.z = 0.237
  bar(wheel, 'black', [-0.212, 0, 0], [0.017, 0, 0], 0.046)
  ring(wheel, 'ink', [0.019, 0, 0], 0.163, 0.022, 'x', 66)
  for (const s of both) {
    bar(wheel, 'seat', [0.019, 0, 0], [0.019, 0.025, s * 0.151], 0.034, 0.021)
    bar(wheel, 'alloy', [0.039, -0.021, 0], [0.038, -0.139, s * 0.053], 0.012)
    box(wheel, 'satin', [0.049, 0.013, s * 0.101], [0.017, 0.057, 0.071], 0.008)
    for (const y of [-0.014, 0.012, 0.038]) {
      bar(wheel, 'ink', [0.055, y, s * 0.112], [0.06, y, s * 0.112], 0.01, 0.01)
      box(wheel, 'alloy', [0.061, y, s * 0.112], [0.001, 0.002, 0.011])
    }
    bar(wheel, 'black', [0.056, 0.013, s * 0.083], [0.063, 0.013, s * 0.083], 0.011)
    ring(wheel, 'alloy', [0.064, 0.013, s * 0.083], 0.009, 0.0015, 'x', 14)
    bar(wheel, 'satin', [0.022, -0.063, 0.108 * s], [0.06, -0.063, 0.108 * s], 0.026, 0.025, 22)
    ring(wheel, 'chrome', [0.061, -0.063, 0.108 * s], 0.021, 0.002, 'x', 24)
    bar(wheel, 'ink', [0.062, -0.063, 0.108 * s], [0.065, -0.063, 0.108 * s], 0.019)
    box(wheel, 'stitch', [0.066, -0.05, 0.108 * s], [0.002, 0.006, 0.002])
    box(wheel, 'chrome', [-0.019, 0.012, s * 0.121], [0.009, 0.147, 0.036], 0.004)
  }
  bar(wheel, 'black', [0.02, 0, 0], [0.061, 0, 0], 0.063, 0.053, 32)
  ring(wheel, 'satin', [0.055, 0, 0], 0.054, 0.003, 'x', 38)
  for (const k of both) {
    bar(wheel, 'carbon', [0.044, -0.129, 0.018 * k], [0.024, -0.159, 0.057 * k], 0.013, 0.008)
    box(wheel, 'alloy', [0.051, 0.043, 0.089 * k], [0.013, 0.006, 0.036], 0.002)
    box(wheel, 'alloy', [0.051, -0.019, 0.089 * k], [0.014, 0.006, 0.039], 0.002)
    bar(wheel, 'satin', [-0.061, 0.029, 0.033 * k], [-0.084, 0.072, 0.223 * k], 0.011, 0.009)
    bar(wheel, 'black', [-0.084, 0.072, 0.204 * k], [-0.084, 0.081, 0.258 * k], 0.017, 0.017, 16)
    for (const z of [0.218, 0.228, 0.238]) ring(wheel, 'trim', [-0.084, 0.076, z * k], 0.017, 0.0013, 'z', 14)
  }
  badge(wheel, 0.066, 0, 0, 0.031, 1)
  box(wheel, 'alloy', [0.019, 0.162, 0], [0.044, 0.044, 0.013], 0.004)
  for (let j = 0; j < 80; j++) {
    const a = (j * TAU) / 80
    const rim = (a: number): P => [0.041, 0.159 * cos(a), 0.159 * sin(a)]
    bar(wheel, 'stitch', rim(a), rim(a + 0.042), 0.00085, 0.00085, 4)
  }
  for (const s of both) {
    const seat = group(g, 'bucket' + s, [0.384, 0.336, 0.415 * s])
    box(seat, 'seat', [0, 0, 0], [0.516, 0.139, 0.432], 0.051)
    box(seat, 'black', [0.212, 0.352, 0], [0.141, 0.812, 0.402], 0.063, [0, 0, -0.21])
    box(seat, 'seat', [0.124, 0.336, 0], [0.078, 0.644, 0.297], 0.031, [0, 0, -0.21])
    for (const k of both) {
      box(seat, 'carbon', [0.144, 0.337, k * 0.194], [0.216, 0.594, 0.108], 0.046, [0, 0, -0.157])
      box(seat, 'black', [0, 0.067, k * 0.191], [0.47, 0.15, 0.081], 0.036)
      box(seat, 'ink', [0.145, 0.577, k * 0.082], [0.084, 0.061, 0.103], 0.023)
      line(
        seat,
        'stitch',
        [
          [0.064, 0.09, k * 0.179],
          [0.043, 0.31, k * 0.174],
          [0.081, 0.554, k * 0.18],
        ],
        0.0027,
      )
      const harness: Surface = (u, t) => [
        0.13 - 0.139 * t - 0.18 * sin(t * 2.59),
        0.57 - 0.465 * t,
        (0.084 - 0.05 * t) * k + (u - 0.5) * 0.063,
      ]
      patch(seat, 'satin', harness, 5, 26)
      border(seat, 'ink', harness, 0.002)
      for (const u of [0.081, 0.919])
        line(
          seat,
          'trim',
          seq(14, (t) => offset(harness(u, t), -0.001, 0, 0)),
          0.00095,
          false,
          17,
          4,
        )
      for (const t of [0.392, 0.445])
        bar(seat, 'alloy', offset(harness(0, t), -0.004), offset(harness(1, t), -0.004), 0.003)
      for (const u of [0, 1])
        line(seat, 'alloy', [offset(harness(u, 0.392), -0.004), offset(harness(u, 0.445), -0.004)], 0.003)
      stitch(seat, [-0.224, 0.144, 0.191 * k], [0.176, 0.144, 0.191 * k], [0, 0, 0.002], 37)
      stitch(seat, [0.013, 0.125, 0.202 * k], [0.084, 0.568, 0.202 * k], [0, 0, 0.002], 38)
      if (k === 1)
        for (let j = 0; j < 5; j++)
          box(seat, 'satin', [-0.198 + 0.056 * j, 0.07, 0], [0.006, 0.006, 0.246], 0.002)
      line(
        seat,
        'satin',
        [
          [-0.083, 0.114, 0],
          [-0.067, 0.097, 0.14 * k],
          [-0.056, 0.068, 0.226 * k],
        ],
        0.015,
      )
      box(seat, 'alloy', [-0.048, 0.116, 0.155 * k], [0.026, 0.023, 0.04], 0.004)
    }
    box(seat, 'carbon', [0.263, 0.706, 0], [0.14, 0.204, 0.276], 0.049, [0, 0, -0.183])
    bar(seat, 'satin', [-0.093, 0.116, 0], [-0.13, 0.116, 0], 0.035, 0.035, 28)
    ring(seat, 'alloy', [-0.131, 0.116, 0], 0.026, 0.003, 'x', 26)
    box(seat, 'black', [-0.136, 0.116, 0], [0.007, 0.012, 0.037], 0.003)
    box(seat, 'alloy', [-0.089, 0.104, 0], [0.031, 0.054, 0.089], 0.01)
  }
  const cage = group(car, 'cage')
  line(
    cage,
    'satin',
    [
      [0.719, 0.283, -0.573],
      [0.789, 1.074, -0.561],
      [0.813, 1.178, -0.446],
      [0.813, 1.178, 0.446],
      [0.789, 1.074, 0.561],
      [0.719, 0.283, 0.573],
    ],
    0.025,
  )
  for (const s of both) {
    box(cage, 'alloy', [0.719, 0.276, s * 0.573], [0.127, 0.019, 0.097], 0.005)
    for (const d of both) fastener(cage, [0.719 + 0.041 * d, 0.287, s * 0.573], [0, 1, 0], 0.007)
    coupler(cage, [0.761, 0.738, 0.565 * s], [0.766, 0.792, 0.564 * s], 0.029)
  }
  for (const s of both) {
    bar(cage, 'satin', [0.784, 0.404, 0.568 * s], [0.784, 1.102, -0.529 * s], 0.017)
    bar(cage, 'satin', [0.784, 1.102, -0.529 * s], [1.514, 0.568, -0.452 * s], 0.022)
  }
}
