import type { ThemeMode } from './chessEngine'

type AudioContextConstructor = typeof AudioContext

const SOUND_ENABLED_STORAGE_KEY = 'sound_enabled'

function readInitialMuted(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false
  }
  try {
    const stored = window.localStorage.getItem(SOUND_ENABLED_STORAGE_KEY)
    if (stored === 'false') {
      return true
    }
    return false
  } catch {
    return false
  }
}

function writeSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return
  }
  try {
    window.localStorage.setItem(SOUND_ENABLED_STORAGE_KEY, String(enabled))
  } catch {
    // Ignore storage restrictions so audio still functions.
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null
  private muted: boolean

  constructor() {
    this.muted = readInitialMuted()
  }

  public isMuted(): boolean {
    return this.muted
  }

  public setMuted(muted: boolean): void {
    this.muted = muted
    writeSoundEnabled(!muted)
  }

  public toggleMuted(): boolean {
    this.muted = !this.muted
    writeSoundEnabled(!this.muted)
    if (!this.muted) {
      this.playTone({ frequency: 540, endFrequency: 660, duration: 0.06, type: 'triangle', gain: 0.06 })
    }
    return this.muted
  }

  public playSelect(): void {
    this.playTone({ frequency: 520, endFrequency: 620, duration: 0.045, type: 'sine', gain: 0.04 })
  }

  public playMove(theme: ThemeMode): void {
    if (theme === 'blocky') {
      // Crisp woody triangle block tap (220Hz -> 110Hz, 60ms linear ramp to zero)
      this.playTone({
        frequency: 220,
        endFrequency: 110,
        duration: 0.06,
        type: 'triangle',
        gain: 0.095,
        linearDecay: true,
      })
    } else {
      // Soft weighted Staunton wood clack
      this.playTone({ frequency: 195, endFrequency: 105, duration: 0.09, type: 'triangle', gain: 0.085 })
      this.playTone({ frequency: 380, endFrequency: 190, duration: 0.045, type: 'sine', gain: 0.04, delay: 0.006 })
    }
  }

  public playCapture(theme: ThemeMode): void {
    if (theme === 'blocky') {
      this.playPawnCapture()
    } else {
      this.playTone({ frequency: 270, endFrequency: 95, duration: 0.1, type: 'triangle', gain: 0.1 })
      this.playTone({ frequency: 140, endFrequency: 70, duration: 0.12, type: 'sine', gain: 0.08, delay: 0.025 })
    }
  }

  /**
   * Short, punchy low-frequency thud layered with a filtered white-noise crunch.
   */
  public playPawnCapture(): void {
    this.playTone({
      frequency: 165,
      endFrequency: 48,
      duration: 0.095,
      type: 'triangle',
      gain: 0.13,
    })
    this.playTone({
      frequency: 120,
      endFrequency: 44,
      duration: 0.085,
      type: 'sine',
      gain: 0.09,
    })
    this.playFilteredNoise({
      duration: 0.055,
      cutoffHz: 700,
      gain: 0.075,
    })
  }

  /**
   * Two-tone retro sine arpeggio: B5 (987.77 Hz) -> E6 (1318.51 Hz).
   */
  public playEmeraldPickup(): void {
    this.playTone({
      frequency: 987.77,
      endFrequency: 987.77,
      duration: 0.065,
      type: 'sine',
      gain: 0.09,
    })
    this.playTone({
      frequency: 1318.51,
      endFrequency: 1318.51,
      duration: 0.095,
      type: 'sine',
      gain: 0.095,
      delay: 0.055,
    })
  }

  /**
   * Cheerful 4-note ascending fanfare: C5 -> E5 -> G5 -> C6 with sustained C6 chord swell.
   */
  public playVictoryFanfare(): void {
    const step = 0.095
    this.playTone({
      frequency: 523.25,
      endFrequency: 523.25,
      duration: 0.11,
      type: 'triangle',
      gain: 0.075,
      delay: 0,
    })
    this.playTone({
      frequency: 659.25,
      endFrequency: 659.25,
      duration: 0.11,
      type: 'triangle',
      gain: 0.075,
      delay: step,
    })
    this.playTone({
      frequency: 783.99,
      endFrequency: 783.99,
      duration: 0.12,
      type: 'triangle',
      gain: 0.08,
      delay: step * 2,
    })

    // Sustained C6 chord swell (240ms) with dual-voice sub-oscillator harmony (C5 + E5)
    const chordDelay = step * 3
    this.playTone({
      frequency: 1046.5,
      endFrequency: 1046.5,
      duration: 0.24,
      type: 'triangle',
      gain: 0.09,
      delay: chordDelay,
      attack: 0.025,
    })
    this.playTone({
      frequency: 523.25,
      endFrequency: 523.25,
      duration: 0.24,
      type: 'sine',
      gain: 0.055,
      delay: chordDelay,
      attack: 0.03,
    })
    this.playTone({
      frequency: 659.25,
      endFrequency: 659.25,
      duration: 0.24,
      type: 'sine',
      gain: 0.045,
      delay: chordDelay,
      attack: 0.03,
    })
  }

  /**
   * Low cautionary sawtooth rumble filtered at 400Hz (120ms exponential decay).
   */
  public playDangerWarning(): void {
    this.playTone({
      frequency: 150,
      endFrequency: 120,
      duration: 0.12,
      type: 'sawtooth',
      gain: 0.075,
      filterCutoffHz: 400,
    })
  }

  public playCheck(): void {
    this.playTone({ frequency: 660, endFrequency: 660, duration: 0.09, type: 'triangle', gain: 0.065 })
    this.playTone({ frequency: 880, endFrequency: 840, duration: 0.14, type: 'triangle', gain: 0.075, delay: 0.08 })
  }

  public playGameOver(isCheckmate: boolean): void {
    if (isCheckmate) {
      this.playVictoryFanfare()
      return
    }
    const notes = [440, 415.3, 392]
    notes.forEach((freq, idx) => {
      this.playTone({
        frequency: freq,
        endFrequency: freq * 0.99,
        duration: 0.22,
        type: 'triangle',
        gain: 0.06,
        delay: idx * 0.1,
      })
    })
  }

  public playUndo(): void {
    // Distinct descending/ascending "Time-Turn" shimmer
    this.playTone({ frequency: 740, endFrequency: 520, duration: 0.08, type: 'sine', gain: 0.05 })
    this.playTone({ frequency: 520, endFrequency: 780, duration: 0.11, type: 'triangle', gain: 0.045, delay: 0.06 })
  }

  public playToggle(enabled: boolean): void {
    this.playTone({
      frequency: enabled ? 420 : 540,
      endFrequency: enabled ? 620 : 380,
      duration: 0.065,
      type: 'triangle',
      gain: 0.05,
    })
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') {
      return null
    }
    const win = window as Window & { webkitAudioContext?: AudioContextConstructor }
    const AudioCtx = window.AudioContext ?? win.webkitAudioContext
    if (!AudioCtx) {
      return null
    }
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore browser autoplay refusal until the next user gesture.
      })
    }
    return this.ctx
  }

  private playTone(options: {
    frequency: number
    endFrequency: number
    duration: number
    type: OscillatorType
    gain: number
    delay?: number
    attack?: number
    linearDecay?: boolean
    filterCutoffHz?: number
  }): void {
    const ctx = this.ensureContext()
    if (!ctx) {
      return
    }
    try {
      const startTime = ctx.currentTime + (options.delay ?? 0)
      const endTime = startTime + options.duration
      const attackTime = Math.min(options.attack ?? 0.008, options.duration * 0.4)
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.type = options.type
      oscillator.frequency.setValueAtTime(options.frequency, startTime)
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, options.endFrequency), endTime)

      if (options.linearDecay) {
        gainNode.gain.setValueAtTime(0.0001, startTime)
        gainNode.gain.linearRampToValueAtTime(options.gain, startTime + attackTime)
        gainNode.gain.linearRampToValueAtTime(0, endTime)
      } else {
        gainNode.gain.setValueAtTime(0.0001, startTime)
        gainNode.gain.linearRampToValueAtTime(options.gain, startTime + attackTime)
        gainNode.gain.exponentialRampToValueAtTime(0.0001, endTime)
      }

      if (options.filterCutoffHz) {
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(options.filterCutoffHz, startTime)
        oscillator.connect(filter)
        filter.connect(gainNode)
      } else {
        oscillator.connect(gainNode)
      }

      gainNode.connect(ctx.destination)

      oscillator.start(startTime)
      oscillator.stop(endTime + 0.015)
    } catch {
      // Audio playback must never break gameplay.
    }
  }

  private playFilteredNoise(options: {
    duration: number
    cutoffHz: number
    gain: number
    delay?: number
  }): void {
    const ctx = this.ensureContext()
    if (!ctx) {
      return
    }
    try {
      const startTime = ctx.currentTime + (options.delay ?? 0)
      const frameCount = Math.max(1, Math.floor(ctx.sampleRate * options.duration))
      const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate)
      const channel = buffer.getChannelData(0)
      for (let i = 0; i < frameCount; i += 1) {
        channel[i] = Math.random() * 2 - 1
      }

      const source = ctx.createBufferSource()
      source.buffer = buffer

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(options.cutoffHz, startTime)

      const gainNode = ctx.createGain()
      gainNode.gain.setValueAtTime(options.gain, startTime)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + options.duration)

      source.connect(filter)
      filter.connect(gainNode)
      gainNode.connect(ctx.destination)

      source.start(startTime)
      source.stop(startTime + options.duration + 0.01)
    } catch {
      // Ignore noise synthesis failures without interrupting gameplay.
    }
  }
}

export const sounds = new SoundEngine()
