import assert from 'node:assert/strict'
import { upper, side, F, R } from './model/profile'
import { linkage, modelName } from '../src/mechanics'
import { readFileSync } from 'node:fs'
const bytes = readFileSync(`dist/${modelName}.glb`)
assert.equal(bytes.toString('ascii', 0, 4), 'glTF')
assert.equal(bytes.readUInt32LE(8), bytes.byteLength)
const { nodes, meshes, accessors } = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)))
const names = new Set(nodes.map((node: { name: string }) => node.name))
assert.equal(nodes.length, names.size)
assert(names.has(modelName))
for (const part of [
  'doorL',
  'doorR',
  'bonnet',
  'crank',
  'wheelFR',
  'wheelRL',
  'shaft',
  'bay',
  'steering',
  'cage',
  'wing',
  'hubFL_surface',
]) {
  assert(names.has(part), part)
}
let count = 0
for (let i = 0; i < 4; i++)
  for (const s of [-1, 1]) {
    assert(names.has('piston' + s + '_' + i) && names.has('rod' + s + '_' + i))
    const beta = (s * Math.PI) / 4
    for (let step = 0; step < 720; step++) {
      const { stroke, y, z, rod } = linkage((Math.PI * step) / 180, s, i)
      assert(Math.abs(y + Math.cos(rod) * 0.167 - stroke * Math.cos(beta)) < 1e-9)
      assert(Math.abs(z + Math.sin(rod) * 0.167 - stroke * Math.sin(beta)) < 1e-9)
      assert(Math.abs(Math.hypot(y, z) - 0.05) < 1e-9)
      count++
    }
  }
const triangles = meshes.reduce(
  (acc: number, mesh: { primitives: { indices: number }[] }) =>
    acc + accessors[mesh.primitives[0].indices].count / 3,
  0,
)
console.log(
  'GLB validated:',
  meshes.length,
  'meshes,',
  triangles,
  'triangles.',
  count,
  'linkage poses checked.',
)

// The arch lip must never overtake the shoulder. Such an inversion used to
// fold the panel over itself, leaving a crease in the animated reflection.
for (const axle of [F, R])
  for (const sign of [1, -1])
    for (let i = -200; i <= 200; i++) {
      const x = axle + i * 0.002
      const top = upper(x, 1, sign)
      assert.deepEqual(top, side(x, 0, sign))
      assert(top[1] - side(x, 1, sign)[1] > 0.025)
      const slope = 1e-4
      const dz = Math.abs(top[2] - upper(x, 1 - slope, sign)[2]) / slope
      assert(dz < 0.001, 'The shoulder must roll smoothly down into the side.')
    }
console.log('Checked fender clearance and tangency at 1604 sections.')
