const BIOME_CHORDS: Record<number, number[]> = {
  0: [130.81, 196.0, 246.94],  // Valle Esmeralda
  1: [146.83, 220.0, 277.18],  // Egipto
  2: [174.61, 261.63, 329.63], // Polo Norte
  3: [110.0, 164.81, 246.94],  // Metrópoli Neón
  4: [196.0, 293.66, 369.99],  // Islas del Cielo
  5: [82.41, 123.47, 155.56],  // Volcán Magma
  6: [164.81, 246.94, 329.63], // Atardecer Tropical
  7: [146.83, 220.0, 329.63],  // Templos Sakura
  8: [98.0, 146.83, 220.0],    // Bosque Bioluminiscente
  9: [196.0, 246.94, 293.66],  // Reino de Caramelo
  10: [130.81, 164.81, 246.94],// Ruinas de Atlántida
  11: [130.81, 196.0, 293.66], // Horizonte Infinito
}

class SoundEngine {
  private ctx: AudioContext | null = null
  private windGain: GainNode | null = null
  private windFilter: BiquadFilterNode | null = null
  private padGain: GainNode | null = null
  private padOscs: OscillatorNode[] = []
  private muted: boolean = false

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new AudioCtx()
      this.setupWind()
      this.setupAmbientPad()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
  }

  public unlock() {
    this.init()
  }

  public toggleMute(): boolean {
    this.muted = !this.muted
    if (this.windGain && this.ctx) {
      this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1)
    }
    if (this.padGain && this.ctx) {
      this.padGain.gain.setTargetAtTime(this.muted ? 0 : 0.045, this.ctx.currentTime, 0.2)
    }
    return this.muted
  }

  public isMuted(): boolean {
    return this.muted
  }

  private setupWind() {
    if (!this.ctx) return
    const bufferSize = this.ctx.sampleRate * 2
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = this.ctx.createBufferSource()
    noise.buffer = buffer
    noise.loop = true

    this.windFilter = this.ctx.createBiquadFilter()
    this.windFilter.type = 'bandpass'
    this.windFilter.frequency.value = 300
    this.windFilter.Q.value = 1.5

    this.windGain = this.ctx.createGain()
    this.windGain.gain.value = 0

    noise.connect(this.windFilter)
    this.windFilter.connect(this.windGain)
    this.windGain.connect(this.ctx.destination)
    noise.start()
  }

  private setupAmbientPad() {
    if (!this.ctx) return
    this.padGain = this.ctx.createGain()
    this.padGain.gain.value = 0

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420

    this.padGain.connect(filter)
    filter.connect(this.ctx.destination)

    const freqs = BIOME_CHORDS[0]
    this.padOscs = freqs.map((f) => {
      const osc = this.ctx!.createOscillator()
      osc.type = 'triangle'
      osc.frequency.value = f
      osc.connect(this.padGain!)
      osc.start()
      return osc
    })
  }

  public setBiomeMusic(levelId: number, active: boolean) {
    if (!this.ctx || !this.padGain || this.padOscs.length === 0) return
    const now = this.ctx.currentTime
    const freqs = BIOME_CHORDS[levelId] || BIOME_CHORDS[0]
    freqs.forEach((f, i) => {
      if (this.padOscs[i]) {
        this.padOscs[i].frequency.setTargetAtTime(f, now, 0.4)
      }
    })
    const targetGain = active && !this.muted ? 0.045 : 0
    this.padGain.gain.setTargetAtTime(targetGain, now, 0.3)
  }

  public updateWind(speed: number, isPlaying: boolean) {
    if (!this.ctx || !this.windGain || !this.windFilter) return
    const now = this.ctx.currentTime
    if (!isPlaying || this.muted) {
      this.windGain.gain.setTargetAtTime(0, now, 0.15)
      return
    }
    const norm = Math.min(Math.max((speed - 18) / 60, 0), 1)
    this.windGain.gain.setTargetAtTime(0.015 + norm * 0.09, now, 0.1)
    this.windFilter.frequency.setTargetAtTime(240 + norm * 680, now, 0.1)
  }

  public playCollect(combo = 1) {
    this.init()
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    const pitchBoost = Math.min(combo - 1, 8) * 55
    osc.frequency.setValueAtTime(587.33 + pitchBoost, now)
    osc.frequency.exponentialRampToValueAtTime(880 + pitchBoost, now + 0.12)

    gain.gain.setValueAtTime(0.14, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)

    osc.connect(gain)
    gain.connect(this.ctx.destination)
    osc.start(now)
    osc.stop(now + 0.26)
  }

  public playSecretCrane() {
    this.init()
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]
    notes.forEach((freq, idx) => {
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now + idx * 0.08)
      gain.gain.setValueAtTime(0.16, now + idx * 0.08)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.45)
      osc.connect(gain)
      gain.connect(this.ctx.destination)
      osc.start(now + idx * 0.08)
      osc.stop(now + idx * 0.08 + 0.48)
    })
  }

  public playBoost() {
    this.init()
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.35)

    gain.gain.setValueAtTime(0.18, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38)

    osc.connect(gain)
    gain.connect(this.ctx.destination)
    osc.start(now)
    osc.stop(now + 0.4)
  }

  public playMagnet() {
    this.init()
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(320, now)
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.25)

    gain.gain.setValueAtTime(0.15, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)

    osc.connect(gain)
    gain.connect(this.ctx.destination)
    osc.start(now)
    osc.stop(now + 0.3)
  }

  public playBarrelRoll() {
    this.init()
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(280, now)
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.18)
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.36)

    gain.gain.setValueAtTime(0.12, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38)

    osc.connect(gain)
    gain.connect(this.ctx.destination)
    osc.start(now)
    osc.stop(now + 0.4)
  }

  public playNearMiss() {
    this.init()
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(420, now)
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.14)

    gain.gain.setValueAtTime(0.1, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)

    osc.connect(gain)
    gain.connect(this.ctx.destination)
    osc.start(now)
    osc.stop(now + 0.18)
  }

  public playCrash() {
    this.init()
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(140, now)
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.4)

    gain.gain.setValueAtTime(0.24, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42)

    osc.connect(gain)
    gain.connect(this.ctx.destination)
    osc.start(now)
    osc.stop(now + 0.45)
  }

  public playWin() {
    this.init()
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, idx) => {
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now + idx * 0.1)
      gain.gain.setValueAtTime(0.16, now + idx * 0.1)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.4)
      osc.connect(gain)
      gain.connect(this.ctx.destination)
      osc.start(now + idx * 0.1)
      osc.stop(now + idx * 0.1 + 0.42)
    })
  }
}

export const soundEngine = new SoundEngine()