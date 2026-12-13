import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { Mesh } from 'three'
import { modelName } from '../src/mechanics'
import { batch, car, palettes } from './model/shape'
import { body } from './model/body'
import { running } from './model/running'
import { engine, cabin } from './model/inside'
class Reader {
  result: ArrayBuffer | null = null
  onloadend?: () => void
  async readAsArrayBuffer(b: Blob) {
    this.result = await b.arrayBuffer()
    this.onloadend?.()
  }
}
Object.assign(globalThis, { FileReader: Reader })
car.name = modelName
car.userData.tones = Object.values(palettes)
body()
running()
engine()
cabin()
batch(car)
let count = 0,
  tris = 0
car.traverse((o) => {
  if (o instanceof Mesh) {
    count++
    tris += o.geometry.index!.count / 3
    if (!o.geometry.getAttribute('position').array.every(Number.isFinite)) throw Error(o.name)
  }
})
const data = (await new GLTFExporter().parseAsync(car, { binary: true, trs: true })) as ArrayBuffer
mkdirSync('dist', { recursive: true })
writeFileSync(`dist/${modelName}.glb`, new Uint8Array(data))
console.log(count, 'meshes', tris, 'triangles', data.byteLength, 'bytes')
