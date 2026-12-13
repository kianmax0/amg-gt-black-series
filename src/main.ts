import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
  createIcons,
  Camera,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Ellipsis,
  Power,
  EyeOff,
  Clapperboard,
  Rotate3d,
  RotateCcw,
  Layers,
  CircleHelp,
  SkipForward,
  ArrowLeft,
  Play,
  Pause,
  Tags,
  X,
} from 'lucide'
import { press } from './ink'
import { Assembly, ease, modelName } from './mechanics'
import { CameraRig } from './camera'
import { Print } from './print'
import { Exhaust } from './sound'
import { lettering } from './type'
const $ = <U extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as U
const pressed = (id: string, yes: boolean) => $(id).setAttribute('aria-pressed', String(yes))
const tip = (id: string, msg: string) => {
  $(id).dataset.tip = msg
  $(id).setAttribute('aria-label', msg)
}
const icons = {
  Camera,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Ellipsis,
  Power,
  EyeOff,
  Clapperboard,
  Rotate3d,
  RotateCcw,
  Layers,
  CircleHelp,
  SkipForward,
  ArrowLeft,
  Play,
  Pause,
  Tags,
  X,
}
const changeIcon = (id: string, icon: string) => {
  if ($(id).dataset.icon === icon) return
  $(id).dataset.icon = icon
  $(id).innerHTML = '<i data-lucide="' + icon + '"></i>'
  createIcons({ icons, root: $(id) })
}
const canvas = $<HTMLCanvasElement>('scene'),
  dialog = document.querySelector('dialog')!
let noteTimer = 0
function say(msg: string) {
  clearTimeout(noteTimer)
  $('note').textContent = msg
  $('note').style.opacity = '1'
  noteTimer = window.setTimeout(() => ($('note').style.opacity = '0'), 1850)
}
function fallback(message: string) {
  document.body.classList.add('fault')
  const el = document.querySelector<HTMLElement>('.fallback') || document.createElement('p')
  el.className = 'fallback'
  el.textContent = message
  $('app').appendChild(el)
}
async function main() {
  createIcons({ icons })
  const view = press(canvas)
  const { scene, cam, size, u, paint, render, floor, pu, renderer } = view
  canvas.addEventListener('webglcontextlost', () =>
    fallback('The graphics context was lost. Reload to restore the car.'),
  )
  canvas.addEventListener('webglcontextrestored', () => location.reload())
  renderer.debug.onShaderError = (gl, prog, vs, fs) => {
    console.error(gl.getProgramInfoLog(prog), gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs))
    fallback('The ink shader could not start. Use a browser with WebGL 2 enabled.')
  }
  const load = document.querySelector<HTMLElement>('#load i')!
  const modelUrl = `${import.meta.env.DEV ? './dist/' : './'}${modelName}.glb`
  const car = (
    await new GLTFLoader().loadAsync(modelUrl, (e) => {
      if (e.total) load.style.width = (100 * e.loaded) / e.total + '%'
    })
  ).scene.getObjectByName(modelName)!
  scene.add(car)
  u.palette.value = (car.userData.tones as number[]).map(
    (n) => new T.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255),
  )
  car.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.material = o.name.includes('_glass') ? view.tinted : paint
      o.geometry.computeBoundingBox()
    }
  })
  const machine = new Assembly(car),
    rig = new CameraRig(cam),
    engine = new Exhaust()
  const print = new Print($('effects'), cam, machine)
  const updateDisplay = await lettering(machine)
  updateDisplay(0, engine.label)
  const paints = { black: 'Obsidian Black', silver: 'Silver White' }
  type Paint = keyof typeof paints
  let finish: Paint = 'black'
  const slider = $<HTMLInputElement>('amount')
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  let entry = 0,
    lights = true,
    lab = false,
    tags = false,
    motion = false
  let displayed = -1
  let kick = 0,
    goal = 0,
    split = 0,
    last = 0,
    wake = 0,
    clean = false
  const hinges = [0, 0, 0],
    opened = [false, false, false]
  const closeMenus = () => {
    $('menu').hidden = true
    $('more').setAttribute('aria-expanded', 'false')
  }
  function dirty() {
    wake = performance.now() + 1250
  }
  function resize() {
    const px = Math.min(2.25, Math.max(1.5, devicePixelRatio), 4352 / Math.max(innerWidth, innerHeight))
    size(innerWidth, innerHeight, px)
    rig.resize()
    print.resize()
    dirty()
  }
  window.addEventListener('resize', resize)
  resize()
  const partHint = $('partHint')
  let hoverTimer = 0
  function clearHint() {
    clearTimeout(hoverTimer)
    partHint.hidden = true
    canvas.classList.remove('interactive')
  }
  function sync() {
    clearHint()
    pressed('start', engine.on)
    pressed('rotate', rig.spin)
    for (const id of Object.keys(paints)) pressed(id, finish === id)
    pressed('annotate', tags)
    pressed('motion', motion)
    $('driveHUD').hidden = lab || !engine.on
    $('paintName').textContent = paints[finish]
    $('mode').textContent = engine.label
    $('colors').hidden = lab
    $('dock').hidden = lab
    $('benchbar').hidden = !lab
    changeIcon('audio', engine.muted ? 'volume-x' : 'volume-2')
    changeIcon('motion', motion ? 'pause' : 'play')
    tip('audio', engine.muted ? 'Unmute' : 'Mute')
    tip('start', engine.on ? 'Stop engine · E' : 'Start engine · E')
    tip('motion', motion ? 'Pause mechanisms' : 'Play mechanisms')
    const state = lab
      ? 'Whole car in exploded view.'
      : [
          lights ? 'Lights on' : 'Lights off',
          ...['Left door', 'Right door', 'Hood'].map((name, i) => name + (opened[i] ? ' open' : ' closed')),
        ].join('. ') + '.'
    canvas.setAttribute('aria-label', state + ' Drag to orbit, scroll to zoom. Press ? for controls.')
    dirty()
  }
  function spin(active: boolean) {
    clearHint()
    rig.spin = active
    pressed('rotate', active)
    dirty()
  }
  function bench(yes: boolean, snap = false) {
    const returningFocus = lab && !yes && $('benchbar').contains(document.activeElement)
    const enteringFocus = yes && $('dock').contains(document.activeElement)
    closeMenus()
    lab = yes
    motion = tags = false
    if (lab) {
      if (engine.on) engine.ignition()
      opened.fill(false)
    }
    goal = lab ? 1 : 0
    if (snap || reduced) split = goal
    rig.reset(lab, snap || reduced)
    sync()
    if (returningFocus) $('lab').focus({ preventScroll: true })
    if (enteringFocus) slider.focus({ preventScroll: true })
  }
  function tagNames() {
    if (!lab) bench(true)
    tags = !tags
    sync()
  }
  function setColor(value: Paint) {
    finish = value
    sync()
  }
  function toggle(i: number) {
    if (lab) return
    opened[i] = !opened[i]
    spin(false)
    sync()
  }
  function ignite() {
    if (lab) return
    engine.ignition()
    if (engine.on && !reduced) kick = 1
    sync()
  }
  function gas(go: boolean) {
    engine.throttle(go)
    dirty()
  }
  function hideUI(yes: boolean) {
    clearHint()
    clean = yes
    closeMenus()
    document.body.classList.toggle('clean', yes)
    if (yes) say('Press H or Esc to restore controls')
    else $('note').style.opacity = '0'
    dirty()
  }
  function reset() {
    if (engine.on) engine.ignition()
    engine.mode = 0
    engine.pop = 0
    engine.rpm = 0
    lights = true
    finish = 'black'
    kick = 0
    opened.fill(false)
    hinges.fill(0)
    bench(false, true)
    u.silver.value = 0
    u.lights.value = 1
    hideUI(false)
  }
  function introduction(play: boolean) {
    if (play) {
      reset()
      entry = performance.now()
      pu.progress.value = 0
    } else {
      entry = 0
      pu.progress.value = 1
    }
    $('skip').hidden = !play
    document.body.classList.toggle('intro', play)
    dirty()
  }
  document.querySelector('.skip')!.addEventListener('click', () => {
    if (entry) introduction(false)
    if (clean) hideUI(false)
    if (lab) bench(false)
  })
  function wallpaper() {
    closeMenus()
    const ratio = innerWidth / innerHeight
    const w = ratio >= 1 ? 3840 : Math.round(3840 * ratio),
      h = ratio >= 1 ? Math.round(3840 / ratio) : 3840
    try {
      size(w, h, 1)
      u.pixel.value = w / innerWidth
      rig.resize()
      render()
      const output = document.createElement('canvas')
      output.width = w
      output.height = h
      const ctx = output.getContext('2d')!
      ctx.drawImage(canvas, 0, 0)
      if (!tags || !lab) ctx.drawImage(print.ctx.canvas, 0, 0, w, h)
      output.toBlob((b) => {
        if (!b) {
          say('Could not save this image')
          return
        }
        const l = document.createElement('a'),
          url = URL.createObjectURL(b)
        l.href = url
        const color = paints[finish].toLowerCase().replaceAll(' ', '-')
        l.download = `${modelName}-${color}${lab ? '-exploded' : ''}-${Date.now()}.png`
        l.click()
        setTimeout(() => URL.revokeObjectURL(url), 4000)
        say('Saved ' + w + ' × ' + h)
      })
    } finally {
      resize()
      render()
    }
  }
  function pressKey(action: string, call: () => void) {
    $(action).addEventListener('click', () => {
      if (action !== 'more') closeMenus()
      call()
      dirty()
    })
  }
  function toggleLights() {
    if (lab) return
    lights = !lights
    spin(false)
    sync()
  }
  pressKey('start', ignite)
  pressKey('mode', () => {
    engine.mode = (engine.mode + 1) % 3
    sync()
  })
  for (const id of Object.keys(paints) as Paint[]) pressKey(id, () => setColor(id))
  pressKey('audio', () => {
    engine.muted = !engine.muted
    if (engine.on && !engine.muted) void engine.start()
    sync()
  })
  pressKey('lab', () => bench(true))
  pressKey('leave', () => bench(false))
  pressKey('motion', () => {
    motion = !motion
    if (motion && goal < 0.32) goal = 1
    sync()
  })
  slider.oninput = () => {
    split = goal = slider.valueAsNumber
    dirty()
  }
  pressKey('annotate', tagNames)
  pressKey('rotate', () => spin(!rig.spin))
  pressKey('more', () => {
    const state = $('menu').hidden
    closeMenus()
    $('menu').hidden = !state
    $('more').setAttribute('aria-expanded', String(state))
  })
  pressKey('help', () => dialog.showModal())
  pressKey('hide', () => hideUI(true))
  pressKey('replay', () => introduction(true))
  pressKey('skip', () => introduction(false))
  pressKey('export', wallpaper)
  pressKey('reset', reset)
  pressKey('full', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      say('Use the full-screen shortcut in your browser.')
    }
  })
  document.addEventListener('fullscreenchange', () => {
    changeIcon('full', document.fullscreenElement ? 'minimize' : 'maximize')
    tip('full', document.fullscreenElement ? 'Exit full screen' : 'Full screen')
    resize()
  })
  $('pedal').onpointerdown = (e) => {
    $('pedal').setPointerCapture(e.pointerId)
    gas(true)
  }
  window.addEventListener('pointerup', () => gas(false))
  window.addEventListener('pointercancel', () => gas(false))
  window.addEventListener('blur', () => gas(false))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      gas(false)
      void engine.ctx?.suspend()
    } else {
      void engine.ctx?.resume()
      dirty()
    }
  })
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || dialog.open) return
    const k = e.key.toLowerCase()
    if (entry) {
      if (['escape', ' ', 'enter'].includes(k)) {
        e.preventDefault()
        introduction(false)
      }
      return
    }
    if (e.target === slider && ['arrowleft', 'arrowright'].includes(k)) return
    if (k === ' ' && lab && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault()
      if (!e.repeat) $('motion').click()
      return
    }
    if (k === ' ' && engine.on) {
      e.preventDefault()
      if (!e.repeat) gas(true)
      return
    }
    if (e.repeat) return
    if (k === 'escape') {
      if (clean) hideUI(false)
      else if (!$('menu').hidden) closeMenus()
      else if (lab) bench(false)
      return
    }
    if (k === 'h') hideUI(!clean)
    if (k === '?') {
      closeMenus()
      dialog.showModal()
    }
    if (k === 'a') spin(!rig.spin)
    if (k === 'e') ignite()
    if (k === 'r') $('reset').click()
    if (k === 'i') introduction(true)
    if (k === 'x') bench(!lab)
    if (k === 't') tagNames()
    if (k === 'arrowleft' || k === 'arrowright') {
      e.preventDefault()
      spin(false)
      rig.angle += ((k === 'arrowleft' ? -1 : 1) * Math.PI) / 8
    }
    if (!lab) {
      if (k === 'l') toggleLights()
      if ('123'.includes(k)) toggle(Number(k) - 1)
    }
  })
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') gas(false)
  })
  const ray = new T.Raycaster()
  // Test the closest visible mesh, so an occluded door or light cannot
  // be triggered through another panel. All fittings inherit the panel action.
  function hitAt(x: number, y: number) {
    if (lab || entry || split > 0.001) return
    ray.setFromCamera(new T.Vector2((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight), cam)
    const hit = ray.intersectObject(car, true)[0]?.object
    for (let node = hit; node; node = node.parent!) {
      const name = node.name
      const i = name === 'doorL' ? 0 : name === 'doorR' ? 1 : name === 'bonnet' ? 2 : -1
      if (i >= 0)
        return {
          label: (opened[i] ? 'Close ' : 'Open ') + ['left door', 'right door', 'hood'][i],
          run: () => toggle(i),
        }
      if (name === 'head1' || name === 'head-1' || name.startsWith('taillight'))
        return { label: lights ? 'Turn lights off' : 'Turn lights on', run: toggleLights }
      if ((name === 'engine' || name === 'bay') && opened[2])
        return { label: engine.on ? 'Stop engine' : 'Start engine', run: ignite }
    }
  }
  function hover(e: PointerEvent) {
    clearHint()
    if (lab || entry || rig.spin || e.pointerType === 'touch') return
    const { clientX: x, clientY: y } = e
    hoverTimer = window.setTimeout(() => {
      const action = hitAt(x, y)
      if (!action) return
      canvas.classList.add('interactive')
      if (clean) return
      partHint.textContent = action.label
      partHint.hidden = false
      partHint.style.left = Math.min(innerWidth - partHint.offsetWidth - 8, x + 15) + 'px'
      partHint.style.top = Math.max(8, y - 34) + 'px'
    }, 115)
  }
  canvas.onpointerleave = clearHint
  let drag: { x: number; y: number; travel: number; shift: boolean } | undefined
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onpointerdown = (e) => {
    if (entry) {
      introduction(false)
      return
    }
    closeMenus()
    spin(false)
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, travel: 0, shift: e.button === 2 || e.shiftKey }
  }
  canvas.onpointermove = (e) => {
    if (!drag) return hover(e)
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    drag.travel += Math.hypot(dx, dy)
    drag.x = e.clientX
    drag.y = e.clientY
    rig.orbit(dx, dy, drag.shift)
    dirty()
  }
  let lastBlank: { x: number; y: number; time: number } | undefined
  canvas.onpointerup = (e) => {
    if (drag && drag.travel < 5 && !drag.shift) {
      const x = e.clientX,
        y = e.clientY,
        time = performance.now()
      const action = hitAt(x, y)
      if (action) {
        lastBlank = undefined
        action.run()
      } else if (lastBlank && time - lastBlank.time < 320 && Math.hypot(lastBlank.x - x, lastBlank.y - y) < 9) {
        rig.reset(lab, reduced)
        if (clean) hideUI(false)
        lastBlank = undefined
      } else lastBlank = { x, y, time }
    } else lastBlank = undefined
    drag = undefined
    dirty()
  }
  canvas.onpointercancel = () => (drag = undefined)
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      clearHint()
      rig.dolly(Math.exp(Math.max(-0.34, Math.min(0.34, e.deltaY * (e.ctrlKey ? 0.011 : 0.0017)))))
      dirty()
    },
    { passive: false },
  )
  const refresh = (now: number) => {
    requestAnimationFrame(refresh)
    const dt = Math.max(0, Math.min(0.065, (now - last) / 1000))
    last = now
    if (document.hidden || document.body.classList.contains('fault')) return
    if (
      !entry &&
      !rig.spin &&
      !engine.on &&
      !engine.rpm &&
      !motion &&
      now > wake &&
      Math.abs(goal - split) < 0.0001
    )
      return
    if (entry) {
      const t = (now - entry) / 6000
      pu.progress.value = Math.max(0, Math.min(1, t * 1.131))
      if (t >= 1) introduction(false)
    }
    engine.update(dt, now)
    const rpm = engine.rpm
    updateDisplay(rpm, engine.label)
    if (rpm) {
      $('rpm').textContent = String(Math.floor(rpm)).padStart(4, '0')
      $('needle').style.transform = 'scaleX(' + rpm / 7300 + ')'
    }
    const step = (from: number, to: number, speed: number) =>
      Math.abs(to - from) < 0.001 ? to : from + Math.sign(to - from) * Math.min(Math.abs(to - from), dt * speed)
    split = step(split, goal, reduced ? 99 : 0.536)
    if (lab && displayed !== split) {
      displayed = split
      slider.value = String(split)
      const pct = Math.round(split * 100) + '%'
      $('pct').textContent = pct
      slider.style.setProperty('--p', pct)
      slider.setAttribute('aria-valuetext', pct)
    }
    for (let i = 0; i < 3; i++) hinges[i] = step(hinges[i], +opened[i], reduced ? 99 : 1.295)
    u.lights.value = step(u.lights.value, lights && !lab ? 1 : 0, reduced ? 99 : 2.7)
    u.silver.value = step(u.silver.value, +(finish === 'silver'), 3.6)
    machine.step(
      dt,
      rpm,
      motion,
      hinges.map((h) => ease(h)),
      split,
    )
    car.position.y = reduced ? 0 : Math.sin(now * 0.065) * 0.0038 * Math.min(1, rpm / 1953)
    const shake = kick * 0.026 * Math.sin(now * 0.083)
    kick = Math.max(0, kick - dt * 1.78)
    floor.visible = split < 0.47
    floor.material.uniforms.fade.value = 1 - ease(split / 0.47)
    rig.update(
      dt,
      split,
      shake,
      entry ? 1 - ease((now - entry - 4360) / 1620) : 0,
      ease(hinges[2]) * (1 - split),
      ease(Math.max(hinges[0], hinges[1])) * (1 - split),
    )
    if (cam.position.y < 0.015) floor.visible = false
    pu.clock.value = now * 0.001
    pu.heat.value = !lab && engine.on && cam.position.x > 2.26 ? 0.18 + rpm / 8600 : 0
    if (pu.heat.value > 0)
      for (const [i, s] of [-1, 1].entries()) {
        const p = new T.Vector3(2.343, 0.24, 0.736 * s).project(cam)
        pu.jets.value[i].set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5)
      }
    render()
    print.frame(now, engine, lab && tags && !clean)
  }
  sync()
  rig.reset(false, true)
  rig.update(0, 0, 0, 0, 0, 0)
  render()
  $('load').hidden = true
  document.body.classList.remove('loading')
  introduction(!reduced)
  canvas.dataset.ready = 'true'
  requestAnimationFrame(refresh)
}
main().catch((e) => {
  console.error(e)
  fallback('The car could not load. Check your connection and WebGL 2 support, then reload.')
})
