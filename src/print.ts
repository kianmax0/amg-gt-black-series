import * as T from 'three'
import { Assembly, labels, Point } from './mechanics'
import { Exhaust } from './sound'

export class Print {
  readonly ctx: CanvasRenderingContext2D
  readonly tags = document.querySelector<HTMLElement>('#tags')!
  constructor(
    canvas: HTMLCanvasElement,
    readonly cam: T.PerspectiveCamera,
    readonly assembly: Assembly,
  ) {
    this.ctx = canvas.getContext('2d')!
  }
  resize() {
    const px = devicePixelRatio || 1
    this.ctx.canvas.width = innerWidth * px
    this.ctx.canvas.height = innerHeight * px
    this.ctx.setTransform(px, 0, 0, px, 0, 0)
  }
  project(name: string, p: Point) {
    const v = new T.Vector3(...p).applyMatrix4(this.assembly.map[name].matrixWorld).project(this.cam)
    return [(1 + v.x) * 0.5 * innerWidth, (1 - v.y) * 0.5 * innerHeight, v.z]
  }
  tagLayout(show: boolean) {
    const c = this.ctx,
      w = innerWidth,
      h = innerHeight
    this.tags.hidden = !show
    if (!show) return
    if (!this.tags.childElementCount) {
      this.tags.replaceChildren(
        ...labels.map(([, txt]) => {
          const el = document.createElement('span')
          el.className = 'tag'
          el.textContent = txt
          return el
        }),
      )
    }
    const pts = labels.map(([name, , p], i) => ({
      pt: this.project(name, p),
      el: this.tags.children[i] as HTMLElement,
    }))
    for (const {
      pt: [x, y, z],
      el,
    } of pts)
      el.hidden = x < 0 || x > w || y < 0 || y > h || z > 1
    for (const s of [1, -1]) {
      const row = pts
        .filter(({ pt: [x], el }) => !el.hidden && (x < w / 2 ? -1 : 1) === s)
        .sort((a, b) => a.pt[1] - b.pt[1])
      const from = w < 1080 ? 159 : 117,
        to = h - 132
      const gap = Math.min(39, (to - from) / Math.max(1, row.length - 1))
      let prev = from - gap
      row.forEach(({ pt: [x, y], el }, i) => {
        const dx = s > 0 ? w * 0.88 : w * 0.12
        const ny = Math.min(Math.max(y * 1.2 - h * 0.1, prev + gap), to - (row.length - i - 1) * gap)
        const margin = Math.min(w * 0.41, el.offsetWidth + 18)
        const nx = s > 0 ? Math.min(w - margin, dx) : Math.max(margin, dx)
        prev = ny
        el.style.top = ny + 'px'
        el.style.left = nx + 'px'
        el.style.transform = 'translate(' + (s > 0 ? '0' : '-100%') + ',-50%)'
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(nx - s * 20, ny)
        c.lineTo(nx, ny)
        c.lineWidth = 2.6
        c.strokeStyle = '#fcf9eeaa'
        c.stroke()
        c.lineWidth = 1
        c.strokeStyle = '#111319'
        c.stroke()
        c.beginPath()
        c.arc(x, y, 3.6, 0, Math.PI * 2)
        c.fillStyle = '#fffcf1'
        c.fill()
        c.stroke()
      })
    }
  }
  frame(now: number, e: Exhaust, tags: boolean) {
    this.ctx.clearRect(0, 0, innerWidth, innerHeight)
    if (e.on && this.cam.position.x > 1.84 && this.assembly.exploded < 0.03) this.fumes(now, e)
    this.tagLayout(tags)
  }
  fumes(now: number, e: Exhaust) {
    const c = this.ctx
    for (const s of [-1, 1])
      for (const z of [0.659, 0.792]) {
        const x = 2.359 - 0.183 * z * z
        for (let i = 0; i < 9; i++) {
          const u = (now * 0.00114 + i / 9 + z) % 1
          const p = this.project('rearBumper', [
            x + u * 0.532,
            0.219 + 0.099 * u * u + 0.011 * Math.sin(i * 5 + now * 0.015),
            z * s,
          ])
          if (p[2] > 1) continue
          c.beginPath()
          c.ellipse(p[0], p[1], 8 + 23 * u, 5 + 15 * u, 0, 0, Math.PI * 2)
          c.fillStyle = 'rgba(151,154,159,' + 0.147 * (1 - u) + ')'
          c.fill()
          c.strokeStyle = 'rgba(28,28,33,' + 0.23 * (1 - u) + ')'
          c.lineWidth = 1
          c.stroke()
        }
        if (e.pop > 0) {
          const flame = (len: number, dy: number, color: string) => {
            const v = [
              [0, -0.05],
              [0.13, 0.018],
              [0.07, -0.046],
              [len, -0.01],
              [len * 0.55, 0.032],
              [len * 0.27, 0.045],
              [0.03, 0.035],
            ]
            c.beginPath()
            v.forEach(([l, y]) => {
              const [X, Y] = this.project('rearBumper', [x + l * e.pop, 0.227 + y * dy, z * s])
              c.lineTo(X, Y)
            })
            c.closePath()
            c.fillStyle = color
            c.fill()
            c.strokeStyle = '#191920'
            c.stroke()
          }
          flame(0.46, 1.27, '#ff6820')
          flame(0.31, 0.65, '#fff7cb')
        }
      }
  }
}
