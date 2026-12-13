import { fastener, coupler } from './detail'
import {
  P,
  Surface,
  offset,
  mix,
  sin,
  cos,
  PI,
  TAU,
  seq,
  patch,
  car,
  group,
  line,
  bar,
  box,
  ball,
  ring,
  both,
} from './shape'
import { F, R } from './profile'
export function running() {
  for (const front of [true, false])
    for (const s of both) {
      const key = (front ? 'F' : 'R') + (s > 0 ? 'L' : 'R'),
        x = front ? F : R,
        y = front ? 0.364 : 0.381,
        z = front ? 0.883 : 0.904
      const anchor = group(car, 'hub' + key, [x, y, s * z])
      const wheel = group(anchor, 'wheel' + key),
        tire = group(wheel, 'tire' + key),
        brake = group(anchor, 'brake' + key)
      const half = front ? 0.155 : 0.165,
        r = y - 0.094
      const point = (a: number, R: number, Z: number): P => [R * cos(a), R * sin(a), s * Z]
      const cyl = (
        g: typeof wheel,
        m: Parameters<typeof bar>[1],
        r: number,
        a: number,
        b: number,
        open = false,
      ) => bar(g, m, [0, 0, a * s], [0, 0, b * s], r, r, 72, open)
      const profile = [
        [r, -half * 0.91],
        [r + 0.022, -half],
        [y - 0.027, -half],
        [y - 0.008, -half * 0.87],
        [y, -half * 0.69],
        [y, 0.69 * half],
        [y - 0.008, 0.87 * half],
        [y - 0.027, half],
        [r + 0.045, half * 1.026],
        [r + 0.023, half * 1.023],
        [r + 0.003, half * 1.003],
        [r, 0.98 * half],
      ]
      for (let i = 1; i < profile.length; i++)
        patch(
          tire,
          'rubber',
          (u, t) =>
            point(u * TAU, mix(profile[i - 1][0], profile[i][0], t), mix(profile[i - 1][1], profile[i][1], t)),
          108,
          1,
        )
      for (let j = -2; j <= 2; j++) {
        const lane = j * 0.044
        ring(tire, 'ink', [0, 0, lane], y - 0.0006, 0.004, 'z', 104)
        ring(tire, 'satin', [0, 0, lane + 0.003], y - 0.00055, 0.0012, 'z', 104)
        if (j === 2) continue
        for (let i = 0; i < 38; i++) {
          const a = (TAU * (i + 0.5 * (j % 2))) / 38
          patch(
            tire,
            'ink',
            (u, t) =>
              point(a + 0.034 * t * (j < 0 ? 1 : -1) + 0.009 * u, y + 0.00069, lane + 0.003 + 0.025 * t),
            1,
            2,
          )
        }
      }
      for (const w of [-1, 1])
        for (let i = 0; i < 60; i++) {
          const a = (i * TAU) / 60
          const slit: Surface = (u, t) =>
            point(a + 0.063 * t + 0.015 * u, y + 0.0008 - 0.012 * t ** 4, w * (0.078 + 0.063 * t))
          patch(tire, 'ink', slit, 1, 5)
        }
      for (const d of [0.012, 0.02, 0.056, 0.062])
        ring(tire, d === 0.056 ? 'satin' : 'ink', [0, 0, half * 1.018 * s], r + d, 0.002, 'z', 88)
      for (let i = 0; i < 56; i++) {
        const a = (i * TAU) / 56
        const fn: Surface = (u, t) =>
          point(a + 0.026 * u + 0.047 * t, r + 0.06 + 0.014 * t, half * (1.012 - 0.012 * t))
        patch(tire, 'ink', fn, 1, 1)
      }
      const valvePoint = (distance: number, R: number) => point(-0.946, R, distance)
      bar(wheel, 'satin', valvePoint(0.104, r - 0.014), valvePoint(0.162, r - 0.021), 0.007, 0.006)
      bar(wheel, 'alloy', valvePoint(0.154, r - 0.021), valvePoint(0.161, r - 0.021), 0.008)
      bar(wheel, 'black', valvePoint(0.163, r - 0.021), valvePoint(0.181, r - 0.023), 0.006, 0.006, 8)
      // Deep channel and turned rim
      cyl(wheel, 'black', r, -half, half, true)
      for (const [dz, rad, w, m] of [
        [0, 0, 0.012, 'ink'],
        [0.009, 0, 0.006, 'chrome'],
        [-0.008, -0.013, 0.005, 'satin'],
        [-0.028, -0.021, 0.006, 'alloy'],
        [-0.029, -0.03, 0.005, 'ink'],
      ] as const)
        ring(wheel, m, [0, 0, s * (half + dz)], r + rad, w, 'z', 88)
      for (let i = 0; i < 5; i++)
        for (const d of both) {
          const a = PI * 0.5 + (TAU * i) / 5
          const spoke = (u: number, t: number, h = 0) =>
            point(
              a + d * (0.164 + 0.137 * t + 0.052 * t * t) + (2 * u - 1) * mix(0.224, 0.045, t),
              mix(0.049, r - 0.005, t),
              half - 0.037 + 0.047 * sin(t * 2.21) - 0.017 * t ** 5 + h,
            )
          patch(wheel, 'satin', (u, t) => spoke(u, t), 5, 18)
          for (const k of [0, 1]) {
            patch(wheel, 'black', (u, t) => spoke(k, t, -0.04 * u), 1, 16)
            line(
              wheel,
              'ink',
              seq(18, (t) => spoke(k, t)),
              0.005,
            )
            line(
              wheel,
              k ? 'alloy' : 'chrome',
              seq(16, (t) => spoke(k ? 0.81 : 0.21, t, 0.004)),
              k ? 0.003 : 0.004,
            )
          }
          patch(wheel, 'face', (u, t) => spoke(0.36 + u * 0.31, t, 0.002), 3, 16)
        }
      cyl(wheel, 'satin', 0.083, 0.06, 0.128)
      cyl(wheel, 'black', 0.048, 0.127, 0.14)
      ring(wheel, 'chrome', [0, 0, 0.141 * s], 0.042, 0.003)
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5
        bar(wheel, 'ink', point(a, 0.061, 0.124), point(a, 0.061, 0.13), 0.015)
        fastener(wheel, point(a, 0.061, 0.13), [0, 0, s], 0.011, 'chrome')
        for (const k of both)
          bar(wheel, 'satin', point(a + 0.42 * k, 0.087, 0.094), point(a + 0.42 * k, 0.11, 0.121), 0.007, 0.004)
      }
      for (let i = 0; i < 3; i++)
        line(wheel, 'chrome', [[0, 0, 0.145 * s], point(PI / 2 + (i * TAU) / 3, 0.043, 0.142)], 0.004)
      // Ventilated, drilled rotors and six-pot caliper
      const rotor = group(brake, 'rotor' + key)
      // Two friction faces sandwich a layer of open, swept cooling vanes.
      cyl(rotor, 'alloy', 0.232, -0.021, -0.015)
      cyl(rotor, 'alloy', 0.232, 0.007, 0.013)
      for (let i = 0; i < 47; i++) {
        const a = (i * TAU) / 47
        patch(rotor, 'steel', (u, t) => point(a + 0.12 * u, 0.125 + 0.106 * u, -0.016 + t * 0.024), 4, 1)
        patch(rotor, 'satin', (u, t) => point(a + 0.12 + 0.026 * u, 0.231, -0.015 + t * 0.022), 1, 1)
      }
      cyl(rotor, 'steel', 0.129, -0.033, 0.026)
      cyl(rotor, 'ink', 0.09, -0.092, 0.049)
      for (let j = 0; j < 5; j++)
        ring(rotor, j === 0 ? 'satin' : 'steel', [0, 0, s * 0.0134], 0.226 - j * 0.019, 0.0011, 'z', 62)
      for (let j = 0; j < 34; j++) {
        const a = (j * TAU) / 34
        for (let k = 0; k < 3; k++)
          bar(
            rotor,
            'ink',
            point(a + 0.047 * k, 0.157 + k * 0.024, 0.013),
            point(a + 0.047 * k, 0.157 + k * 0.024, 0.014),
            0.0055,
            0.0055,
            7,
          )
        if (j % 2 === 0) fastener(rotor, point(a, 0.112, 0.026), [0, 0, s], 0.0072)
      }
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5
        bar(rotor, 'alloy', point(a, 0.061, 0.046), point(a, 0.061, 0.053), 0.013)
        bar(rotor, 'ink', point(a, 0.061, 0.052), point(a, 0.061, 0.054), 0.008, 0.008, 10)
      }
      ring(rotor, 'steel', [0, 0, s * 0.05], 0.078, 0.002)
      const angle = front ? -0.36 : -0.43
      const cal = (u: number, t: number, h: number) =>
        point(
          angle + (2 * u - 1) * 0.62,
          mix(0.148 + 0.023 * (2 * u - 1) ** 4, 0.251 - 0.011 * (2 * u - 1) ** 4, t),
          h,
        )
      patch(brake, 'yellow', (u, t) => cal(u, t, 0.072), 24, 3)
      for (const end of [0, 1]) {
        patch(brake, 'yellow', (u, t) => cal(end, t, mix(-0.055, 0.072, u)), 4, 4)
        patch(brake, 'yellow', (u, t) => cal(u, end, mix(-0.055, 0.072, t)), 20, 4)
        line(
          brake,
          'ink',
          seq(18, (u) => cal(u, end, 0.072)),
          0.003,
        )
      }
      // Details on the stationary caliper remain still as the disc spins.
      for (const t of [0.082, 0.903]) {
        line(
          brake,
          'satin',
          seq(21, (u) => cal(0.085 + 0.83 * u, t, 0.073)),
          0.0021,
          false,
          21,
        )
        for (const u of [0.13, 0.87]) fastener(brake, cal(u, t, 0.073), [0, 0, s], 0.006)
      }
      for (let i = 0; i < 3; i++) {
        const u = 0.209 + 0.292 * i
        const p = cal(u, 0.49, -0.056)
        bar(brake, 'yellow', p, offset(p, 0, 0, -0.031 * s), 0.036, 0.032, 18)
        ring(brake, 'satin', offset(p, 0, 0, -0.032 * s), 0.022, 0.003)
      }
      line(
        brake,
        'alloy',
        seq(16, (u) => cal(0.069 + 0.866 * u, 0.972, -0.048)),
        0.003,
      )
      const tube = cal(0.87, 0.52, -0.076)
      line(
        brake,
        'rubber',
        [tube, offset(tube, -0.039, 0.074, -0.061 * s), [0.027, 0.148, -0.136 * s], [0.003, 0.069, -0.122 * s]],
        0.0057,
      )
      coupler(brake, tube, offset(tube, -0.012, 0.028, -0.019 * s), 0.008)
      brake.userData.mark = [0.27, 0.738].map((t) =>
        seq(26, (u) => cal(0.5 + s * (u - 0.5) * 0.606, t, 0.0735)),
      )
      // Suspended hub carriers and two differently sized wishbones.
      const susp = group(car, 'susp' + key, [x, y, s * 0.314])
      for (const k of [-1, 1]) {
        const arm = group(susp, 'arm' + key + k, [0, k * 0.139, 0])
        for (const b of both) {
          const p: P = [b * (k > 0 ? 0.134 : 0.207), 0, 0],
            q: P = [0, 0, s * 0.473]
          bar(arm, 'steel', p, q, 0.024, 0.019)
          ball(arm, 'alloy', p, [0.039, 0.041, 0.034])
          bar(arm, 'satin', offset(p, -0.04), offset(p, 0.04), 0.015)
        }
        ball(arm, 'satin', [0, 0, s * 0.473], [0.035, 0.044, 0.036])
        fastener(arm, [0, k * 0.041, s * 0.473], [0, k, 0], 0.012)
        for (const b of both) {
          const x = b * (k > 0 ? 0.134 : 0.207)
          fastener(arm, [x + 0.039 * b, 0, 0], [b, 0, 0], 0.013)
          bar(arm, 'rubber', [x, 0, 0.02 * s], [x * 0.93, 0, 0.071 * s], 0.032, 0.027, 12)
        }
      }
      bar(anchor, 'alloy', [0, -0.156, -0.109 * s], [0, 0.156, -0.109 * s], 0.036, 0.031)
      const strut = group(susp, 'strut' + key, [0, 0.281, 0.185 * s])
      bar(strut, 'chrome', [0, 0, 0], [0, -0.453, 0.18 * s], 0.021)
      bar(strut, 'satin', [0, -0.18, 0.071 * s], [0, -0.454, 0.18 * s], 0.042)
      line(
        strut,
        'alloy',
        seq(
          128,
          (t) =>
            [0.063 * sin(t * PI * 16), -0.02 - 0.334 * t, 0.071 * s * (2 * t) + 0.06 * cos(t * PI * 16)] as P,
        ),
        0.009,
        false,
        152,
      )
      for (const t of [0, 0.36])
        bar(strut, 'black', [0, -t, 0.397 * t * s], [0, -t - 0.023, 0.397 * t * s], 0.082)
      for (let j = 0; j < 9; j++) {
        const t = 0.369 + 0.009 * j
        const p: P = [0, -t, s * 0.397 * t]
        bar(
          strut,
          j < 3 ? 'steel' : 'alloy',
          p,
          offset(p, 0, -0.004, 0.0016 * s),
          j < 3 ? 0.061 : 0.046,
          j < 3 ? 0.061 : 0.046,
          22,
        )
      }
      bar(strut, 'satin', [0, 0, 0], [0, 0.019, -0.008 * s], 0.029, 0.029, 16)
      fastener(strut, [0, 0.019, -0.008 * s], [0, 1, 0], 0.018)
      for (let j = 0; j < 3; j++) {
        const a = (j * TAU) / 3
        fastener(strut, [0.058 * cos(a), 0, 0.058 * sin(a)], [0, 1, 0], 0.009)
      }
      for (let j = 0; j < 10; j++) {
        const z = (0.045 + j * 0.013) * s
        bar(susp, 'rubber', [0.125, 0, z], [0.125, 0, z + 0.009 * s], 0.037 - 0.001 * j, 0.03 - 0.001 * j)
      }
      bar(susp, 'steel', [0.125, 0, 0], [0.115, 0, 0.462 * s], 0.012)
      if (!front) bar(susp, 'chrome', [0, 0, -0.32 * s], [0, 0, 0.452 * s], 0.035)
    }
  const frame = group(car, 'frame')
  for (const x of [F, R]) {
    box(frame, 'black', [x, 0.254, 0], [0.396, 0.091, 1.087], 0.034)
    for (const k of both)
      bar(frame, 'steel', [x + 0.224 * k, 0.28, -0.536], [x + 0.224 * k, 0.28, 0.536], 0.041)
  }
  box(frame, 'carbon', [0.201, 0.148, 0], [2.14, 0.081, 1.63], 0.025)
  for (const s of both) {
    box(frame, 'satin', [0.174, 0.202, s * 0.77], [2.072, 0.098, 0.136], 0.022)
    line(
      frame,
      'satin',
      [
        [-2.18, 0.24, 0.65 * s],
        [-1.83, 0.304, 0.555 * s],
        [-1.27, 0.307, 0.455 * s],
        [-0.601, 0.211, 0.59 * s],
        [0.666, 0.211, 0.574 * s],
        [1.314, 0.31, 0.527 * s],
        [1.913, 0.286, 0.638 * s],
      ],
      0.071,
    )
  }
  const drive = group(car, 'drive')
  const shaft = group(drive, 'shaft', [0, 0.342, 0])
  bar(shaft, 'carbon', [-0.903, 0, 0], [1.18, 0, 0], 0.072, 0.072, 36)
  for (const x of [-0.904, -0.729, 0.02, 0.596, 0.733]) {
    const r = x === 0.02 ? 0.105 : 0.089
    bar(shaft, 'satin', [x, 0, 0], [x + 0.055, 0, 0], r, r, 18)
    ring(shaft, 'alloy', [x, 0, 0], r, 0.006, 'x')
    ring(shaft, 'alloy', [x + 0.047, 0, 0], r, 0.005, 'x')
  }
  for (const x of [-0.916, 0.724, 1.19]) {
    bar(shaft, 'alloy', [x, 0, 0], [x + 0.042, 0, 0], 0.129, 0.129, 42)
    for (let i = 0; i < 8; i++) {
      const y = sin((i * PI) / 4) * 0.105,
        z = cos((i * PI) / 4) * 0.105
      bar(shaft, 'ink', [x - 0.015, y, z], [x + 0.055, y, z], 0.014, 0.014, 6)
    }
  }
  bar(shaft, 'ink', [-0.94, 0, 0], [-0.914, 0, 0], 0.066, 0.066, 24)
  bar(shaft, 'steel', [-0.99, 0, 0], [-0.931, 0, 0], 0.034, 0.034, 10)
  box(drive, 'satin', [1.061, 0.175, 0], [0.442, 0.107, 0.327], 0.023)
  for (let j = -4; j <= 4; j++) {
    box(drive, 'alloy', [1.057 + j * 0.045, 0.119, 0], [0.016, 0.041, 0.306], 0.004)
    const a = (j * PI) / 6
    line(
      drive,
      'alloy',
      seq(
        8,
        (t) =>
          [
            0.803 + t * 0.545,
            0.342 + sin(a) * (0.148 + 0.086 * sin(t * PI)),
            cos(a) * (0.148 + 0.086 * sin(t * PI)),
          ] as P,
      ),
      0.008,
    )
  }
  for (const side of both) {
    box(drive, 'steel', [1.075, 0.347, 0.193 * side], [0.39, 0.169, 0.084], 0.024)
    for (let i = 0; i < 8; i++) {
      box(drive, 'alloy', [0.918 + i * 0.041, 0.342, 0.233 * side], [0.021, 0.129, 0.014], 0.004, [0, 0, -0.14])
    }
    bar(drive, 'satin', [1.392, 0.356, 0.18 * side], [1.392, 0.356, 0.318 * side], 0.15, 0.118, 18)
    ring(drive, 'chrome', [1.392, 0.356, 0.319 * side], 0.112, 0.007)
    bar(drive, 'black', [1.392, 0.356, 0.314 * side], [1.392, 0.356, 0.403 * side], 0.064, 0.068, 14)
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4,
        x = 1.392 + 0.095 * sin(a),
        y = 0.356 + 0.095 * cos(a)
      bar(drive, 'chrome', [x, y, 0.308 * side], [x, y, 0.335 * side], 0.009, 0.009, 6)
    }
    line(
      drive,
      'black',
      [
        [1.05, 0.465, 0.142 * side],
        [1.185, 0.521, 0.104 * side],
        [1.39, 0.564, 0.107 * side],
        [1.496, 0.499, 0.092 * side],
      ],
      0.015,
    )
  }
  for (let i = 0; i < 6; i++)
    ring(drive, 'alloy', [0.79 + 0.068 * i, 0.342, 0], 0.152 + 0.084 * sin((i * PI) / 8), 0.009, 'x')

  for (let i = 0; i < 8; i++)
    bar(
      drive,
      'steel',
      [0.765 + 0.089 * i, 0.342, 0],
      [0.85 + 0.089 * i, 0.342, 0],
      0.133 + 0.083 * sin((PI * i) / 8),
      0.158 + 0.071 * sin((PI * i) / 8),
      12,
    )
  ball(drive, 'satin', [1.385, 0.364, 0], [0.23, 0.221, 0.286])
  for (const s of both) {
    const exhaust = group(car, 'exhaust' + s)
    line(
      exhaust,
      'steel',
      [
        [-1.214, 0.537, 0.335 * s],
        [-0.891, 0.236, 0.38 * s],
        [-0.48, 0.112, 0.344 * s],
        [0.49, 0.104, 0.341 * s],
        [1.151, 0.18, 0.41 * s],
        [1.625, 0.257, 0.472 * s],
        [1.85, 0.236, 0.648 * s],
      ],
      0.043,
    )
    box(exhaust, 'steel', [1.89, 0.233, 0.64 * s], [0.48, 0.192, 0.356], 0.064)
    for (const z of [0.665, 0.808]) bar(exhaust, 'alloy', [1.805, 0.239, s * z], [2.19, 0.227, s * z], 0.051)
    for (let i = 0; i < 4; i++)
      ring(exhaust, 'chrome', [1.76 + 0.085 * i, 0.233, 0.64 * s], 0.089, 0.006, 'x').scale.x = 1.78
  }
}
