import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type P = [number, number, number]
export const { sin, cos, PI, abs, max, min } = Math
export const TAU = PI * 2,
  both = [-1, 1]
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const sat = (n: number) => Math.max(0, min(n, 1))
export const bell = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2))
const V = (p: P) => new T.Vector3(...p)
export const at = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const offset = (p: P, x = 0, y = 0, z = 0): P => [p[0] + x, p[1] + y, p[2] + z]
export const seq = <A>(n: number, f: (t: number, i: number) => A) =>
  Array.from({ length: n + 1 }, (_, i) => f(i / n, i))
// Cubic interpolation along a measured section or a line on the body.
export function spline(keys: number[][], x: number) {
  let i = 0
  while (i < keys.length - 2 && x > keys[i + 1][0]) i++
  const a = keys[max(i - 1, 0)],
    b = keys[i],
    c = keys[i + 1],
    d = keys[min(i + 2, keys.length - 1)]
  const len = c[0] - b[0],
    t = sat((x - b[0]) / len)
  const u = ((c[1] - a[1]) / (c[0] - a[0])) * len,
    w = ((d[1] - b[1]) / (d[0] - b[0])) * len
  return mix(b[1], c[1], t * t * (3 - 2 * t)) + t * (1 - t) * ((1 - t) * u - t * w)
}
export const palettes = {
  ink: 0x0a0b0f,
  paint: 0x313338,
  rubber: 0x1e2024,
  carbon: 0x1b1d21,
  satin: 0x464950,
  alloy: 0x94999c,
  steel: 0x61646b,
  chrome: 0xe4e6e6,
  white: 0xfffefa,
  yellow: 0xffc300,
  glass: 0x212733,
  led: 0xc9d5db,
  tail: 0xa11819,
  lens: 0x252d3b,
  seat: 0x28282c,
  stitch: 0xaaa8a4,
  mesh: 0x37393f,
  face: 0x101114,
  trim: 0x656a70,
  mirror: 0xaeb8bf,
  drl: 0xd3dfed,
  black: 0x101114,
  shade: 0x424447,
}
export type Mat = keyof typeof palettes
const paletteKeys = Object.keys(palettes)
export const car = new T.Group()
export function group(parent: T.Group, name: string, p: P = [0, 0, 0]) {
  const g = new T.Group()
  g.name = name
  g.position.fromArray(p)
  parent.add(g)
  return g
}
function mesh(g: T.Group, m: Mat, geo: T.BufferGeometry, p?: P, r?: P) {
  const obj = new T.Mesh(geo)
  obj.name = m
  if (p) obj.position.set(...p)
  if (r) obj.rotation.set(...r)
  g.add(obj)
  return obj
}
export function box(g: T.Group, m: Mat, p: P, size: P, b = 0, r?: P) {
  return mesh(g, m, b ? new RoundedBoxGeometry(...size, 1, b) : new T.BoxGeometry(...size), p, r)
}
export function ball(g: T.Group, m: Mat, p: P, size: P, r?: P) {
  return mesh(g, m, new T.SphereGeometry(1, 24, 14).scale(...size), p, r)
}
export function bar(g: T.Group, m: Mat, a: P, b: P, r: number, r2 = r, n = 12, open = false) {
  const d = V(b).sub(V(a))
  const obj = mesh(g, m, new T.CylinderGeometry(r2, r, d.length(), n, 1, open), at(a, b, 0.5))
  obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  return obj
}
export function ring(g: T.Group, m: Mat, p: P, rad: number, w: number, axis = 'z', n = 48) {
  return mesh(
    g,
    m,
    new T.TorusGeometry(rad, w, 7, n),
    p,
    axis === 'z' ? [0, 0, 0] : axis === 'x' ? [0, PI / 2, 0] : [PI / 2, 0, 0],
  )
}
export function line(g: T.Group, m: Mat, points: P[], radius = 0.004, closed = false, steps = 0, sides = 6) {
  const curve = new T.CatmullRomCurve3(points.map(V), closed)
  return mesh(g, m, new T.TubeGeometry(curve, steps || max(8, points.length * 2), radius, sides, closed))
}
export type Surface = (u: number, t: number) => P
// Round a patch in its own coordinates so the inset and its outline share a rim.
export function rounded(surface: Surface, rx: number, ry: number): Surface {
  return (u, t) => {
    const x = max(0, 1 - min(u, 1 - u) / rx)
    const y = max(0, 1 - min(t, 1 - t) / ry)
    return surface(
      u + Math.sign(0.5 - u) * rx * x * (1 - Math.sqrt(1 - 0.5 * y * y)),
      t + Math.sign(0.5 - t) * ry * y * (1 - Math.sqrt(1 - 0.5 * x * x)),
    )
  }
}
export function patch(g: T.Group, m: Mat, f: Surface, n = 16, k = 8) {
  const pos = [],
    ids = []
  for (let j = 0; j <= k; j++)
    for (let i = 0; i <= n; i++) {
      pos.push(...f(i / n, j / k))
      const a = j * (n + 1) + i,
        b = a + 1,
        c = a + n + 1,
        d = c + 1
      if (j < k && i < n) ids.push(a, b, c, b, d, c)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(ids)
  geo.computeVertexNormals()
  return mesh(g, m, geo)
}
export function border(g: T.Group, m: Mat, f: Surface, rad = 0.005, n = 18) {
  const loop = [
    ...seq(n, (t) => f(t, 0)),
    ...seq(n, (t) => f(1, t)).slice(1),
    ...seq(n, (t) => f(1 - t, 1)).slice(1),
    ...seq(n, (t) => f(0, 1 - t)).slice(1, -1),
  ]
  line(g, m, loop, rad, true, loop.length)
}
// Extruded silhouette passing through a sequence of 2-D coordinates
export function plate(g: T.Group, m: Mat, xy: number[][], lo: number, hi: number, b = 0.002) {
  const shape = new T.Shape()
  const points = xy.map(([x, y]) => new T.Vector2(x, y))
  // Blend the ends of each aero plate with a small quadratic fillet.
  for (const [i, p] of points.entries()) {
    const toward = (n: number) => {
      const q = points[(i + n + points.length) % points.length]
      return p.clone().lerp(q, min(0.29, 0.027 / p.distanceTo(q)))
    }
    const a = toward(-1),
      z = toward(1)
    if (i === 0) shape.moveTo(a.x, a.y)
    else shape.lineTo(a.x, a.y)
    shape.quadraticCurveTo(p.x, p.y, z.x, z.y)
  }
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, {
    depth: hi - lo,
    bevelEnabled: b > 0,
    bevelSegments: 3,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: 5,
  })
  geo.translate(0, 0, lo)
  return mesh(g, m, geo)
}
export function badge(g: T.Group, x: number, y: number, z: number, r: number, side = -1) {
  ring(g, 'ink', [x, y, z], r, r * 0.1, 'x')
  ring(g, 'chrome', [x + side * r * 0.06, y, z], r, r * 0.067, 'x', 72)
  for (let j = 0; j < 3; j++) {
    const p = (d: number, w: number, h: number): P => [
      x + side * h * r,
      y + r * (d * cos((j * TAU) / 3) - w * sin((j * TAU) / 3)),
      z + r * (d * sin((j * TAU) / 3) + w * cos((j * TAU) / 3)),
    ]
    for (const s of both)
      patch(
        g,
        s > 0 ? 'white' : 'alloy',
        (u, t) => at(p(0, s * 0.125 * t, 0.22 - 0.15 * t), p(1, s * 0.018 * t, 0.09), u),
        1,
        1,
      )
    line(g, 'white', [p(0, 0, 0.22), p(1, 0, 0.09)], r * 0.016, false, 3)
  }
}
// Bake draw calls by moving assembly. The colour stream is also readable by an ordinary glTF viewer.
const display = new T.MeshStandardMaterial({
  side: T.DoubleSide,
  vertexColors: true,
  roughness: 0.52,
  metalness: 0.3,
})
export function batch(g: T.Group) {
  const batches: T.BufferGeometry[] = []
  let paneNumber = 0
  for (const obj of [...g.children]) {
    if (obj instanceof T.Group) {
      batch(obj)
      continue
    }
    if (!(obj instanceof T.Mesh)) continue
    const windowPane = obj.name === 'glass'
    obj.updateMatrix()
    const geo = obj.geometry as T.BufferGeometry
    geo.applyMatrix4(obj.matrix)
    geo.deleteAttribute('uv')
    geo.clearGroups()
    const n = geo.getAttribute('position').count
    if (!geo.index) geo.setIndex(Array.from({ length: n }, (_, i) => i))
    const shade = new T.Color(palettes[obj.name as Mat]),
      colors = new Uint8Array(n * 3),
      k = new Uint8Array(n)
    k.fill(paletteKeys.indexOf(obj.name))
    for (let i = 0; i < n; i++) {
      colors[3 * i] = Math.round(shade.r * 255)
      colors[3 * i + 1] = Math.round(shade.g * 255)
      colors[3 * i + 2] = Math.round(shade.b * 255)
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3, true))
    geo.setAttribute('ink', new T.BufferAttribute(k, 1))
    const normal = geo.getAttribute('normal')
    for (let i = 0; i < normal.count; i++) {
      const len = normal.getX(i) ** 2 + normal.getY(i) ** 2 + normal.getZ(i) ** 2
      if (len < 1e-8) normal.setXYZ(i, 0, 1, 0)
    }
    if (windowPane) {
      const pane = new T.Mesh(geo, display)
      pane.name = g.name + '_glass' + paneNumber++
      g.add(pane)
    } else batches.push(geo)
    g.remove(obj)
  }
  if (batches.length) {
    const b = mergeVertices(mergeGeometries(batches)!, 1e-6)
    // Welding coincident bevel vertices can collapse a triangle to one edge.
    const ids = b.index!.array
    let end = 0
    for (let i = 0; i < ids.length; i += 3) {
      if (ids[i] === ids[i + 1] || ids[i + 1] === ids[i + 2] || ids[i] === ids[i + 2]) continue
      if (end !== i) ids.copyWithin(end, i, i + 3)
      end += 3
    }
    if (end !== ids.length) b.setIndex(new T.BufferAttribute(ids.slice(0, end), 1))
    const o = new T.Mesh(b, display)
    o.name = g.name + '_surface'
    g.add(o)
  }
}
