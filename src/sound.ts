// A loop of real exhaust pulses under a synthesized firing order. Spawn the audio graph only on a user gesture.
const modes = ['Comfort', 'Sport', 'Race'] as const
export class Exhaust {
  ctx?: AudioContext
  master?: GainNode
  loop?: AudioBufferSourceNode
  note?: OscillatorNode
  low?: OscillatorNode
  filter?: BiquadFilterNode
  synth?: GainNode
  hiss?: GainNode
  sample?: GainNode
  mode = 0
  muted = false
  on = false
  rev = false
  rpm = 0
  started = 0
  pop = 0
  get label() {
    return modes[this.mode]
  }
  get peak() {
    return [5100, 6350, 7100][this.mode]
  }
  async start() {
    const c = (this.ctx ??= new AudioContext())
    if (c.state === 'suspended') await c.resume()
    if (!this.master) {
      const master = (this.master = c.createGain())
      master.gain.value = 0
      const lim = c.createDynamicsCompressor()
      lim.threshold.value = -12
      lim.knee.value = 6
      lim.ratio.value = 6
      master.connect(lim)
      lim.connect(c.destination)
      const body = (this.filter = c.createBiquadFilter())
      body.type = 'lowpass'
      body.Q.value = 1.7
      const synth = (this.synth = c.createGain())
      synth.gain.value = 0.16
      synth.connect(body)
      body.connect(master)
      const note = (this.note = c.createOscillator())
      const timbre = c.createPeriodicWave(
        new Float32Array(15),
        new Float32Array([0, 0.28, 0.56, 0.17, 1, 0.07, 0.29, 0.12, 0.46, 0.13, 0.11, 0.07, 0.22, 0.03, 0.1]),
      )
      note.setPeriodicWave(timbre)
      note.connect(synth)
      note.start()
      const low = (this.low = c.createOscillator())
      const sub = c.createGain()
      sub.gain.value = 0.105
      low.type = 'sine'
      low.connect(sub)
      sub.connect(master)
      low.start()
      const air = (this.hiss = c.createGain())
      air.gain.value = 0
      air.connect(body)
      const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const white = c.createBufferSource()
      white.buffer = buffer
      white.loop = true
      white.connect(air)
      white.start()
      const sample = (this.sample = c.createGain())
      sample.gain.value = 0.69
      sample.connect(master)
      try {
        const b = await c.decodeAudioData(await (await fetch('./v8.wav')).arrayBuffer())
        const sound = (this.loop = c.createBufferSource())
        sound.buffer = b
        sound.loop = true
        sound.connect(sample)
        sound.start()
      } catch (error) {
        console.warn('V8 sample unavailable. Playing the synthesized engine.', error)
      }
    }
  }
  ignition() {
    this.on = !this.on
    this.rev = false
    if (this.on) {
      this.started = performance.now()
      void this.start().catch(() => (this.muted = true))
    }
  }
  crack() {
    const c = this.ctx
    this.pop = 1
    if (!c || !this.master) return
    const hit = c.createOscillator(),
      pulse = c.createGain(),
      t = c.currentTime
    hit.frequency.setValueAtTime(178, t)
    hit.frequency.exponentialRampToValueAtTime(37, t + 0.095)
    pulse.gain.setValueAtTime(0.37, t)
    pulse.gain.exponentialRampToValueAtTime(0.001, t + 0.122)
    hit.connect(pulse)
    pulse.connect(this.master)
    hit.start(t)
    hit.stop(t + 0.14)
  }
  throttle(yes: boolean) {
    if (!yes && this.rev && this.rpm > 2800 && this.on) this.crack()
    this.rev = yes && this.on
  }
  update(dt: number, t: number) {
    const since = (t - this.started) / 1000,
      mode = this.mode
    const idle = 830 + mode * 46 + 22 * Math.sin(t * 0.0121) + 17 * Math.cos(t * 0.019)
    const rpm = this.on
      ? this.rev
        ? this.peak + 42 * Math.sin(t * 0.071)
        : idle + 940 * Math.exp(-(((since - 0.26) / 0.29) ** 2))
      : 0
    this.rpm +=
      (rpm - this.rpm) *
      (1 - Math.exp(-dt * (this.rev ? 2.15 + mode * 0.46 : since < 0.38 ? 9 : this.on ? 2.44 : 6)))
    if (!this.on && this.rpm < 5) this.rpm = 0
    this.pop = Math.max(0, this.pop - dt * 4.8)
    const c = this.ctx
    if (!c || !this.master) return
    const set = (p: AudioParam, n: number) => p.setTargetAtTime(n, c.currentTime, 0.034)
    const r = this.rpm / 7000
    set(this.master.gain, this.on && !this.muted ? 0.53 : 0)
    set(this.note!.frequency, Math.max(9, this.rpm / 60))
    set(this.low!.frequency, Math.max(19, this.rpm / 30))
    set(this.filter!.frequency, 222 + mode * 131 + 2394 * r + 2600 * this.pop)
    set(this.synth!.gain, 0.134 + 0.295 * r + 0.035 * mode)
    set(this.hiss!.gain, 0.046 + 0.13 * r + 0.022 * mode + this.pop * 0.64)
    set(this.sample!.gain, 0.71 - 0.25 * r)
    if (this.loop) set(this.loop.playbackRate, 0.79 + 1.93 * r + 0.022 * mode)
  }
}
