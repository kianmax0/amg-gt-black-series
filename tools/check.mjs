import { chromium } from 'playwright-core'
import { homedir, tmpdir } from 'node:os'
import { existsSync, readdirSync, mkdtempSync, readFileSync, mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { once } from 'node:events'
const output = process.env.OUT || mkdtempSync(tmpdir() + '/amg-gt-black-series-')
mkdirSync(output, { recursive: true })
const cache = homedir() + '/Library/Caches/ms-playwright'
const exe =
  process.env.CHROME ||
  (existsSync(cache)
    ? readdirSync(cache)
        .filter((i) => /chromium-\d+/.test(i))
        .sort()
        .reverse()
        .map(
          (d) =>
            cache +
            '/' +
            d +
            '/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
        )
        .find((i) => existsSync(i))
    : undefined)
const srv = spawn(process.execPath, ['tools/server.mjs', '--no-open'], {
  env: { ...process.env, AMG_GT_BLACK_SERIES_PORT: '0' },
})
let browser
try {
  const stdout = String((await once(srv.stdout, 'data'))[0])
  const url = stdout.match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  console.log(url, output)
  browser = await chromium.launch({
    executablePath: exe,
    headless: true,
    args: [
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
  const bad = []
  page.on('console', (m) => {
    if (m.type() === 'error') bad.push(m.text().slice(0, 450))
  })
  page.on('pageerror', (e) => bad.push(e.message))
  page.on('requestfailed', (r) => bad.push('Failed: ' + r.url()))
  page.on('request', (r) => {
    if (!r.url().startsWith(url) && !r.url().startsWith('data:') && !r.url().startsWith('blob:'))
      bad.push(r.url())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) bad.push(r.status() + ' ' + r.url())
  })
  await page.addInitScript(() => {
    // Test-only probe on the app's final audio bus.
    const original = DynamicsCompressorNode.prototype.connect
    DynamicsCompressorNode.prototype.connect = function (...args) {
      const tap = this.context.createAnalyser()
      original.call(this, tap)
      window.peak = () => {
        const b = new Float32Array(tap.fftSize)
        tap.getFloatTimeDomainData(b)
        return Math.max(...b.map(Math.abs))
      }
      return original.apply(this, args)
    }
  })
  const wait = (n) => page.waitForTimeout(n),
    key = (k) => page.keyboard.press(k)
  const click = (id) => page.locator(id).click({ timeout: 5000 })
  const state = async (id, b = true) =>
    assert.equal(await page.locator('#' + id).getAttribute('aria-pressed'), String(b), id)
  const shot = async (name, d = 350) => {
    await page.mouse.move(3, 3)
    await wait(d)
    await page.screenshot({ path: resolve(output, name + '.png') })
  }
  const exportShot = async (name) => {
    const [file] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), click('#export')])
    assert(file.suggestedFilename().startsWith(`amg-gt-black-series-${name}-`))
    const path = resolve(output, name + '.png')
    await file.saveAs(path)
    const png = readFileSync(path)
    assert.equal(png.readUInt32BE(16), 3840)
    assert.equal(png.readUInt32BE(20), 2400)
    assert(png.length > 100000)
  }
  await page.goto(url)
  await page.waitForSelector('canvas[data-ready]', { timeout: 20000 })
  await page.waitForFunction(() => !document.body.classList.contains('intro'), null, { timeout: 9500 })
  assert.deepEqual(bad, [])
  assert.equal(await page.title(), 'AMG GT Black Series')
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en')
  await state('black')
  const controls = async (container) =>
    page.locator(container + ' button:visible').evaluateAll((list) => list.map((e) => e.id))
  const carState = async (msg) => assert((await page.getAttribute('#scene', 'aria-label')).includes(msg), msg)
  const noOverlay = async () => {
    const empty = await page.evaluate(() => {
      const c = document.querySelector('#effects')
      const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      return !new Uint32Array(data.buffer).some((x) => x !== 0)
    })
    assert(empty, 'Unexpected screen-space streak or border')
  }
  const brightness = async () =>
    page.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = innerWidth
      c.height = innerHeight
      const ctx = c.getContext('2d')
      ctx.drawImage(document.querySelector('#scene'), 0, 0, innerWidth, innerHeight)
      const image = ctx.getImageData(537, 502, 118, 83).data
      let sum = 0
      for (let i = 0; i < image.length; i += 4) sum += image[i] + image[i + 1] + image[i + 2]
      return sum
    })
  const rotateTo = async (angle) => {
    await key('r')
    await wait(180)
    const dx = (-(angle + 0.966) * 900) / 4.25
    const x = dx > 0 ? 391 : 1130
    await page.mouse.move(x, 408)
    await page.mouse.down()
    await page.mouse.move(x + dx, 408, { steps: 3 })
    await page.mouse.up()
    await wait(80)
    await noOverlay()
    await wait(1000)
  }
  assert.deepEqual(await controls('#dock'), ['start', 'lab', 'rotate'])
  assert.equal(await page.locator('#parts,#camera,#angles,[data-part]').count(), 0)
  await carState('Lights on')
  await shot('home')
  await exportShot('obsidian')
  const bright = await brightness()
  await noOverlay()
  await page.mouse.move(584, 538)
  await page.waitForSelector('#partHint', { timeout: 3000 })
  assert.equal(await page.textContent('#partHint'), 'Turn lights off')
  await page.mouse.click(584, 538)
  await shot('lights-off', 620)
  await carState('Lights off')
  const dark = await brightness()
  assert(bright > dark * 1.05, 'The lamp surface must brighten on screen')
  await click('#start')
  await state('start')
  await carState('Lights off')
  await click('#start')
  await carState('Lights off')
  await page.mouse.click(584, 538)
  await carState('Lights on')
  await click('#more')
  assert.deepEqual(await controls('#menu'), ['hide', 'replay', 'reset', 'help'])
  await click('#replay')
  await wait(460)
  await click('#skip')
  await wait(550)
  await carState('Lights on')
  await page.mouse.click(993, 476)
  await carState('Left door open')
  await wait(100)
  await noOverlay()
  await shot('door', 800)
  await key('r')
  await wait(350)
  await page.mouse.click(457, 446)
  await carState('Hood open')
  await shot('hood', 1200)
  await page.mouse.click(611, 539)
  await state('start')
  await key('e')
  await rotateTo(-Math.PI)
  await shot('right-side', 70)
  await page.mouse.click(643, 516)
  await carState('Right door open')
  await rotateTo(Math.PI / 2)
  await shot('rear', 60)
  await page.mouse.click(493, 531)
  await carState('Lights off')
  await key('l')
  await carState('Lights on')
  await rotateTo(-Math.PI / 2)
  await shot('front', 80)
  console.log('Direct part clicks, light switching, lamp brightness and fast orbits passed.', bright, dark)
  await key('r')
  await key('1')
  await key('2')
  await key('3')
  await key('e')
  await wait(1200)
  await carState('Left door open')
  await carState('Right door open')
  await carState('Hood open')
  await state('start')
  await carState('Lights on')
  await click('#mode')
  await click('#mode')
  assert.equal(await page.textContent('#mode'), 'Race')
  await page.keyboard.down('Space')
  await wait(150)
  await noOverlay()
  await wait(950)
  const rpm = Number(await page.textContent('#rpm'))
  const amp = await page.evaluate(() => window.peak())
  assert(rpm >= 4800 && amp > 0.001, 'hot audio graph')
  await shot('ignition', 130)
  await page.keyboard.up('Space')
  await wait(850)
  assert(Number(await page.textContent('#rpm')) < rpm)
  assert(
    await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .some((e) => e.name.endsWith('/v8.wav') && e.decodedBodySize > 10000),
    ),
  )
  await click('#audio')
  await wait(400)
  assert((await page.evaluate(() => window.peak())) < 0.001)
  console.log('Click picking, ignition, sample, throttle, RPM, mute passed.', rpm, amp)
  await key('e')
  await key('r')
  assert.deepEqual(await page.locator('#colors button').evaluateAll((nodes) => nodes.map((node) => node.id)), [
    'black',
    'silver',
  ])
  await state('black')
  await click('#silver')
  await state('silver')
  await state('black', false)
  await wait(100)
  await noOverlay()
  await wait(550)
  await exportShot('silver')
  await shot('silver-car')
  await key('a')
  await state('rotate')
  await wait(300)
  await key('a')
  await page.mouse.move(255, 385)
  await page.mouse.down()
  await page.mouse.move(510, 300, { steps: 10 })
  await page.mouse.up()
  await page.mouse.wheel(0, -90)
  await key('h')
  assert(await page.locator('#interface').isHidden())
  await key('Escape')
  await click('#more')
  await click('#help')
  assert(await page.locator('dialog').isVisible())
  await key('Escape')
  await click('#full')
  await wait(300)
  if (await page.evaluate(() => !!document.fullscreenElement)) await click('#full')
  await key('r')
  await click('#lab')
  await page.waitForFunction(() => document.querySelector('#pct').textContent === '100%', null, {
    timeout: 8000,
  })
  assert.deepEqual(await controls('#benchbar'), ['leave', 'motion', 'annotate'])
  assert.deepEqual(await controls('#dock'), [])
  assert.equal(await page.locator('#interface nav:visible').count(), 0)
  await shot('exploded')
  await click('#annotate')
  await shot('labels')
  assert(await page.getByText('Forged wheel', { exact: true }).isVisible())
  assert(await page.getByText('Biturbo V8', { exact: true }).isVisible())
  await page.locator('#amount').fill('0.456')
  await wait(160)
  assert.equal(await page.textContent('#pct'), '46%')
  await click('#motion')
  await state('motion')
  await shot('motion')
  await click('#motion')
  await state('motion', false)
  await click('#leave')
  await page.waitForSelector('#dock:visible')
  await carState('Lights on')
  await key('x')
  await key('Escape')
  await key('r')
  await wait(700)
  console.log('Whole-car disassembly, slider, labels, motion and reassembly passed.')
  for (const [width, height] of [
    [1512, 982],
    [1280, 720],
    [1024, 768],
    [820, 1180],
    [768, 1024],
    [390, 844],
    [320, 660],
  ]) {
    await page.setViewportSize({ width, height })
    await shot('screen' + width)
    const missed = await page.evaluate(() =>
      [...document.querySelectorAll('button')]
        .filter((el) => {
          const b = el.getBoundingClientRect()
          return (
            b.width && b.height && (b.left < 0 || b.right > innerWidth || b.bottom > innerHeight || b.top < 0)
          )
        })
        .map((el) => el.id),
    )
    assert.deepEqual(missed, [])
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(url + '?view=13')
  await page.waitForSelector('canvas[data-ready]')
  await carState('Hood closed')
  await carState('Lights on')
  assert.deepEqual(await controls('#dock'), ['start', 'lab', 'rotate'])
  assert.deepEqual(bad, [])
  console.log(
    'Seven viewport sizes and two 3840 × 2400 exports passed. No external requests or browser errors.',
  )
} finally {
  await browser?.close()
  srv.kill()
}
