import * as T from 'three'
import { Assembly, modelName, Point } from './mechanics'
// All lettering stays attached to its respective moving part.
export async function lettering(a: Assembly) {
  const mark = new Image()
  mark.src = `./${modelName}.svg`
  await mark.decode()
  function print(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
    const badge = document.createElement('canvas')
    badge.width = width
    badge.height = height
    const c = badge.getContext('2d')!
    draw(c)
    const map = new T.CanvasTexture(badge)
    map.anisotropy = 8
    return new T.MeshBasicMaterial({ map, alphaTest: 0.32, side: T.DoubleSide, toneMapped: false })
  }
  function attach(parent: string, m: T.Material, p: Point, r: Point, w: number, h: number) {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), m)
    o.position.set(...p)
    o.rotation.set(...r)
    a.map[parent].add(o)
    return o
  }
  const logo = print(768, 110, (c) => {
    c.drawImage(mark, 0, 0, 768, 110)
    c.globalCompositeOperation = 'source-in'
    c.fillStyle = '#e5e4df'
    c.fillRect(0, 0, 768, 110)
  })
  const type = (s: string, size: number = 60) =>
    print(720, 96, (c) => {
      c.fillStyle = '#e4e5e6'
      c.font = 'italic 900 ' + size + 'px Helvetica Neue, sans-serif'
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.fillText(s, 360, 52, 715)
    })
  const half = Math.PI * 0.5
  attach('rearBumper', logo, [2.367, 0.405, 0], [0, half, 0], 0.424, 0.061)
  attach('rearBumper', logo, [2.29, 0.569, 0.587], [0, half - 0.25, 0], 0.179, 0.025)
  attach('rearBumper', type('GT  BLACK SERIES', 73), [2.29, 0.569, -0.583], [0, half + 0.25, 0], 0.212, 0.029)
  attach('bumper', logo, [-2.442, 0.394, 0.355], [0, -half - 0.17, 0], 0.135, 0.018)
  attach('plenum', logo, [-0.058, 0.416, 0], [-half, 0, -half], 0.16, 0.027)
  const enginePlate = print(480, 390, (c) => {
    c.fillStyle = '#b9bbbc'
    c.fillRect(0, 0, 480, 390)
    c.strokeStyle = '#22252b'
    c.lineWidth = 9
    c.strokeRect(12, 12, 456, 366)
    c.drawImage(mark, 63, 51, 354, 68)
    c.textAlign = 'center'
    c.fillStyle = '#121316'
    c.font = 'italic 900 67px Arial'
    c.fillText('V8 BITURBO', 240, 216, 425)
    c.fillRect(41, 247, 398, 6)
    c.font = 'bold 34px Arial'
    c.fillText('GT  BLACK  SERIES', 240, 322)
  })
  attach('plenum', enginePlate, [0.147, 0.4249, 0], [-half, 0, -half], 0.098, 0.108)
  const dial = (text: string) =>
    print(180, 180, (c) => {
      c.fillStyle = '#070a0e'
      c.beginPath()
      c.arc(90, 90, 90, 0, Math.PI * 2)
      c.fill()
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#f8f9f7'
      c.font = 'bold 60px Arial'
      c.fillText(text, 90, 93, 131)
    })
  const functions = [
    ['M', 'ESP', '–', '+', 'OFF', 'P'],
    ['R', 'S', '–', '+', 'TC', 'A'],
  ]
  for (let j = 0; j < 2; j++) {
    const side = j ? 1 : -1
    for (const [i, label] of functions[j].entries())
      attach('cabin', dial(label), [-0.183 + i * 0.086, 0.4786, 0.094 * side], [-half, 0, half], 0.037, 0.037)
    for (const [i, label] of (j ? ['–', 'OK', '+'] : ['−', 'M', '+']).entries())
      attach('steering', dial(label), [0.0619, -0.014 + 0.026 * i, 0.112 * side], [0, half, 0], 0.019, 0.019)
    attach('steering', dial(j ? 'C' : 'M'), [0.066, -0.063, 0.108 * side], [0, half, 0], 0.034, 0.034)
  }
  const decal = type('V8 BITURBO', 85)
  function rubber(front: boolean) {
    return print(1536, 1536, (c) => {
      c.translate(768, 768)
      c.textAlign = 'center'
      for (const [text, angle, pt] of [
        ['GT BLACK SERIES', 0, 39],
        ['SPORT  CUP', Math.PI, 41],
        [front ? '285/35 ZR 19' : '335/30 ZR 20', Math.PI * 0.5, 25],
        ['RADIAL  TUBELESS', Math.PI * 1.5, 24],
      ] as const) {
        const advance = pt * 0.00124
        c.save()
        c.font = 'italic 900 ' + pt + 'px Helvetica Neue, Arial, sans-serif'
        c.rotate(angle - (advance * (text.length - 1)) / 2)
        for (const ch of text) {
          c.fillStyle = '#0c0c0e'
          c.fillText(ch, 1, -623)
          c.fillStyle = '#77797d'
          c.fillText(ch, 0, -626)
          c.rotate(advance)
        }
        c.restore()
      }
      for (let i = 0; i < 4; i++) {
        c.save()
        c.rotate(Math.PI * (0.25 + 0.5 * i))
        c.fillStyle = '#595c62'
        for (let j = -3; j <= 3; j++) {
          c.beginPath()
          c.moveTo(-5, -619)
          c.lineTo(3, -619)
          c.lineTo(12, -657)
          c.lineTo(4, -657)
          c.fill()
          c.rotate(0.031)
        }
        c.restore()
      }
    })
  }
  const tirePrint = [rubber(false), rubber(true)]
  const caliper = print(1000, 248, (c) => {
    c.drawImage(mark, 36, 37, 928, 174)
  })
  for (const s of [1, -1]) {
    attach('fenderF' + s, decal, [-0.594, 0.579, 0.977 * s], [0, 0.171 * s, 0], 0.181, 0.026)
    for (const front of [true, false]) {
      const key = (front ? 'F' : 'R') + (s > 0 ? 'L' : 'R')
      const w = front ? 0.74 : 0.776
      attach(
        'tire' + key,
        tirePrint[Number(front)],
        [0, 0, s * (front ? 0.1599 : 0.1702)],
        [0, s > 0 ? 0 : Math.PI, 0],
        w,
        w,
      )
      const brake = a.map['brake' + key]
      const [top, bottom] = brake.userData.mark as Point[][]
      const stamp = new T.PlaneGeometry(1, 1, top.length - 1, 1)
      const xyz = stamp.getAttribute('position')
      ;[...top, ...bottom].forEach((p, i) => xyz.setXYZ(i, ...p))
      brake.add(new T.Mesh(stamp, caliper))
    }
    attach('bucket' + s, logo, [0.188, 0.717, 0], [0, -half, -0.183], 0.153, 0.022)
    attach('wing', logo, [2.2, 1.139, 0.883 * s], [0, s > 0 ? 0 : Math.PI, -s * 0.035], 0.149, 0.022)
  }
  for (const tach of [true, false]) {
    const scale = print(768, 768, (c) => {
      c.translate(384, 384)
      c.fillStyle = '#151821'
      c.beginPath()
      c.arc(0, 0, 378, 0, 2 * Math.PI)
      c.fill()
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      const n = tach ? 8 : 9
      for (let k = 0; k <= n; k++) {
        const angle = 0.401 + (5.129 * k) / n
        c.fillStyle = '#f0f2f2'
        c.font = 'italic 700 55px Arial'
        c.fillText(String(tach ? k : k * 40), -229 * Math.sin(angle), 229 * Math.cos(angle))
        for (let l = 0; l < 5 && k < n; l++) {
          c.save()
          c.rotate(angle + (l * 5.129) / (n * 5))
          c.fillStyle = l ? '#858b98' : '#fff'
          c.fillRect(-3, 315, 6, l ? 25 : 45)
          c.restore()
        }
      }
      c.font = 'bold 34px Arial'
      c.fillStyle = '#e3e4e7'
      c.fillText(tach ? '× 1000 RPM' : 'km/h', 0, 142)
      c.drawImage(logo.map!.image, -83, -127, 166, 23)
    })
    attach('dash', scale, [-0.061, 0.751, tach ? 0.475 : 0.318], [0, half, 0], 0.129, 0.129)
  }
  // The screen is a real surface in the console. Redraw only when a
  // displayed value changes and avoid uploading pixels with the car at rest.
  let panel!: CanvasRenderingContext2D
  const display = print(768, 256, (c) => {
    panel = c
  })
  const screen = attach('dash', display, [-0.146, 0.806, 0], [0, half, 0], 0.3, 0.104)
  screen.rotateX(0.12)
  let last = ''
  return (rpm: number, mode: string) => {
    const value = Math.floor(rpm)
    const id = mode + value
    if (id === last) return
    last = id
    const c = panel
    c.fillStyle = '#101319'
    c.fillRect(0, 0, 768, 256)
    if (value === 0) {
      c.drawImage(logo.map!.image, 148, 91, 472, 68)
    } else {
      c.fillStyle = '#a2aab5'
      c.font = 'bold 26px Arial'
      c.textAlign = 'left'
      c.fillText('V8  BITURBO', 30, 46)
      c.textAlign = 'right'
      c.fillText(mode.toUpperCase(), 739, 46)
      c.fillStyle = '#f9f9f3'
      c.textAlign = 'left'
      c.font = 'italic bold 84px Arial'
      c.fillText(String(value), 29, 143)
      c.font = 'bold 26px Arial'
      c.fillText('RPM', 241, 142)
      c.font = 'italic bold 47px Arial'
      c.textAlign = 'right'
      c.fillText('N', 727, 141)
      for (let i = 0; i < 40; i++) {
        c.fillStyle = i < value / 200 ? '#f1f1eb' : '#444b55'
        c.fillRect(32 + i * 17.72, 178, 13, 40)
      }
    }
    display.map!.needsUpdate = true
  }
}
