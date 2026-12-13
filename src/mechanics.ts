import * as T from 'three'
export const modelName = 'amg-gt-black-series'
const { sin, cos, sqrt, atan2, PI } = Math
const clamp = (x: number) => Math.min(Math.max(x, 0), 1)
export function ease(x: number) {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
const both = [-1, 1]
export type Point = [number, number, number]
type Tag = [string, string, Point]
export const labels: Tag[] = [
  ['bonnet', 'Carbon hood', [-0.93, -0.03, 0.18]],
  ['bumper', 'Vertical grille', [-2.433, 0.427, 0]],
  ['doorL', 'Left door', [0.62, 0.68, 0]],
  ['wing', 'Twin rear wing', [2.18, 1.2, 0.65]],
  ['wheelFL', 'Forged wheel', [0, 0.09, 0.16]],
  ['engine', 'Biturbo V8', [0, 0.35, 0]],
  ['bucket1', 'Bucket seat', [0.246, 0.67, 0]],
  ['brakeRL', 'Rear rotor', [0, 0.2, 0.03]],
  ['drive', 'Rear transaxle', [1.18, 0.35, 0]],
  ['suspFR', 'Front suspension', [0, 0.15, -0.24]],
  ['crank', 'Crankshaft', [0.04, 0, 0]],
  ['frame', 'Chassis', [0, 0.19, 0.24]],
  ['exhaust1', 'Exhaust', [0.43, 0.11, 0.341]],
]
export function linkage(angle: number, side: number, i: number) {
  const bank = (side * PI) / 4
  const r = i === 1 || i === 2 ? -0.05 : 0.05
  const y = cos(angle) * r,
    z = sin(angle) * r
  const longitudinal = y * cos(bank) + z * sin(bank),
    sideways = z * cos(bank) - y * sin(bank)
  const stroke = longitudinal + sqrt(0.167 ** 2 - sideways ** 2)
  return { y, z, stroke, rod: atan2(stroke * sin(bank) - z, stroke * cos(bank) - y) }
}
export class Assembly {
  readonly map: Record<string, T.Object3D> = {}
  readonly rest: Record<string, T.Vector3> = {}
  exploded = 0
  angle = 0
  cycle = 0
  constructor(car: T.Object3D) {
    car.traverse((o) => {
      this.map[o.name] = o
      this.rest[o.name] = o.position.clone()
    })
  }
  move(key: string, x = 0, y = 0, z = 0) {
    const p = this.map[key].position,
      b = this.rest[key]
    p.set(b.x + x, b.y + y, b.z + z)
  }
  step(dt: number, rpm: number, motion: boolean, open: number[], split: number) {
    const m = this.map,
      e = split
    const a = ease(e / 0.24),
      b = ease((e - 0.14) / 0.32),
      c = ease((e - 0.36) / 0.31),
      d = ease((e - 0.56) / 0.31)
    const v = ease((e - 0.76) / 0.24)
    this.exploded = split
    const angularSpeed = motion ? 3.4 : rpm * ((2 * PI) / 60)
    this.angle = (this.angle + dt * angularSpeed) % (4 * PI)
    if (motion) this.cycle += dt * 3.4
    else if (split === 0) this.cycle = 0
    const theta = this.angle
    m.crank.rotation.x = theta
    for (let j = 0; j < 3; j++) m['pulley' + j].rotation.x = theta
    m.bonnet.rotation.z = -open[2] * 1.11 * (1 - b)
    this.move('bonnet', -0.52 * b, 1.23 * b)
    this.move('bumper', -1.13 * b, 0.145 * b)
    this.move('rearBumper', 1.21 * b, 0.143 * b)
    this.move('wing', 0.41 * b, 1.16 * b)
    this.move('canopy', 0, 1.32 * b)
    this.move('trunk', 0.593 * b, 0.895 * b)
    this.move('bay', -0.13 * b, -0.5 * c)
    this.move('cabin', 0.25 * c, 0.53 * c)
    this.move('cage', 0.44 * c, 0.77 * c)
    this.move('frame', 0, -0.862 * c)
    this.move('drive', 0.685 * d, -0.374 * d)
    this.move('engine', -1.021 * d, 0.62 * d)
    this.move('oilpan', 0, -0.386 * v)
    this.move('plenum', 0, 0.626 * v)
    this.move('accessories', -0.248 * v)
    for (const s of both) {
      const k = s > 0 ? 'doorL' : 'doorR'
      m[k].rotation.y = -s * open[s > 0 ? 0 : 1] * 1.15 * (1 - b)
      this.move(k, 0, 0.62 * b, s * 1.184 * b)
      this.move('fenderF' + s, -0.34 * b, 0.536 * b, s * 0.654 * b)
      this.move('vents' + s, -0.34 * b, 0.536 * b, s * 0.654 * b)
      this.move('fenderR' + s, 0.55 * b, 0.458 * b, s * 0.668 * b)
      this.move('skirt' + s, 0, -0.353 * b, s * 1.08 * b)
      this.move('exhaust' + s, 0.295 * d, -0.613 * d, s * 0.76 * d)
      this.move('block' + s, 0, 0.321 * v)
      this.move('cylhead' + s, 0, 0.485 * v)
      this.move('cover' + s, 0, 0.726 * v)
      this.move('turbo' + s, -0.36 * v, 0.248 * v, s * 0.177 * v)
      for (const z of both) {
        const key = s + '_' + z
        m['cam' + key].rotation.x = theta * 0.5
        this.move('cam' + key, 0, 0.565 * v, z * 0.032 * v)
        for (let i = 0; i < 8; i++) {
          const name = 'valve' + key + '_' + i
          this.move(name, 0, 0.469 * v - 0.014 * Math.max(0, cos(theta * 0.5 + i * 1.571)) ** 4, z * 0.032 * v)
        }
      }
      for (let i = 0; i < 4; i++) {
        const key = s + '_' + i
        const { y, z, stroke, rod } = linkage(theta, s, i)
        m['piston' + key].position.y = stroke
        const link = m['rod' + key]
        link.position.y = y
        link.position.z = z
        link.rotation.x = rod
      }
      for (const f of ['F', 'R']) {
        const key = f + (s === 1 ? 'L' : 'R')
        const travel = a * 0.08 * sin(this.cycle)
        const turn = Math.asin(travel / 0.473)
        this.move('hub' + key, 0, travel, s * (0.52 * a + 0.397 * c + 0.473 * (cos(turn) - 1)))
        this.move('susp' + key, 0, 0, s * (0.52 * a + 0.397 * c))
        m['arm' + key + '1'].rotation.x = -s * turn
        m['arm' + key + '-1'].rotation.x = -s * turn
        m['strut' + key].scale.y = 1 - travel / 0.453
        this.move('wheel' + key, 0, 0, s * (0.616 * a + 0.228 * b))
        this.move('tire' + key, 0, 0, s * (0.328 * a + 0.189 * d))
      }
    }
    // The calipers stay with their uprights while discs and wheels turn together.
    const roll = -this.cycle * 0.26
    for (const axle of ['FL', 'FR', 'RL', 'RR']) {
      m['wheel' + axle].rotation.z = roll * a
      m['rotor' + axle].rotation.z = roll * a
    }
    m.shaft.rotation.x = -roll * 2.2 * d
    // The car is stationary. Only the tachometer follows the engine.
    m.needleA.rotation.x = -rpm * (5.129 / 8000)
  }
}
