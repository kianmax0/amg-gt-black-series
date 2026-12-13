import { PerspectiveCamera, Vector3 } from 'three'

const { cos, sin, PI, atan, min, max, exp } = Math
const clamp = (x: number, a: number, b: number) => min(max(x, a), b)
const home = new Vector3(-0.08, 0.544, 0)
const axis = new Vector3()

export class CameraRig {
  angle = -0.966
  private pitch = 0.171
  private zoom = 7.58
  private aim = home.clone()
  private yaw = this.angle
  private elevation = this.pitch
  private distance = this.zoom
  private center = this.aim.clone()
  spin = false
  constructor(readonly cam: PerspectiveCamera) {}
  resize() {
    this.cam.fov = (360 / PI) * atan(max(0.245, 0.385 / this.cam.aspect))
    this.cam.updateProjectionMatrix()
  }
  reset(exploding: boolean, snap = false) {
    this.spin = false
    const target = exploding ? -0.546 : -0.966
    this.angle = this.yaw + Math.atan2(sin(target - this.yaw), cos(target - this.yaw))
    this.pitch = exploding ? 0.407 : 0.171
    this.zoom = 7.58
    this.aim.copy(home)
    if (snap) {
      this.center.copy(this.aim)
      this.yaw = this.angle
      this.distance = this.zoom
      this.elevation = this.pitch
    }
  }
  orbit(dx: number, dy: number, pan: boolean) {
    const h = min(innerHeight, innerWidth * 0.85)
    if (pan) {
      const k = (this.distance * 0.47) / h
      this.aim.addScaledVector(axis.setFromMatrixColumn(this.cam.matrixWorld, 0), -dx * k)
      this.aim.addScaledVector(axis.setFromMatrixColumn(this.cam.matrixWorld, 1), dy * k)
    } else {
      this.angle -= (dx / h) * 4.25
      this.pitch = clamp(this.pitch + (dy / h) * 3, -1.53, 1.565)
    }
  }
  dolly(factor: number) {
    this.zoom = clamp(this.zoom * factor, 0.29, 20)
  }
  update(dt: number, split: number, shake: number, intro: number, hood: number, doors: number) {
    const a = 1 - exp(-dt * 8.8)
    if (this.spin) {
      this.angle -= dt * 0.168
      this.aim.lerp(home, 1 - exp(-dt * 1.83))
      if (this.zoom < 7.88) this.zoom += (7.9 - this.zoom) * (1 - exp(-dt * 1.96))
    }
    this.yaw += (this.angle - this.yaw) * a
    this.elevation += (this.pitch - this.elevation) * a
    this.distance += (this.zoom - this.distance) * a
    this.center.lerp(this.aim, a)
    // Keep the active model framed during disassembly without changing the orbit.
    const angle = this.yaw + 0.157 * intro,
      alt = this.elevation + 0.063 * intro
    // The long nose and short tail need opposite perspective compensation.
    // Taper it out when the user zooms in so the focus stays where they pan.
    const wide = clamp((this.distance - 3) / 4, 0, 1) * (1 - split)
    const up = sin(alt) ** 2
    const dst =
      this.distance *
      (1 +
        0.85 * split +
        0.052 * intro +
        0.154 * hood +
        0.053 * doors +
        wide * (0.18 * up + 0.22 * up * cos(angle) ** 2 + 0.06 * cos(angle) ** 8))
    const center = axis.copy(this.center)
    const low = wide * (1 - up)
    center.x += 0.154 * sin(angle) * low - 0.125 * split
    center.z -= 0.245 * cos(angle) * low + 0.136 * split
    center.y += 0.058 * split + 0.421 * hood + 0.041 * doors + 0.036 * up * wide
    this.cam.position
      .set(sin(angle) * cos(alt), sin(alt), cos(angle) * cos(alt))
      .multiplyScalar(dst)
      .add(center)
    this.cam.position.y += shake
    this.cam.lookAt(center)
    this.cam.updateMatrixWorld()
  }
}
