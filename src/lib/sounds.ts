import type { ThemeMode } from './chessEngine'

type AudioContextConstructor = typeof AudioContext

class SoundEngine {
  private ctx: AudioContext | null = null
  private muted = false

  public isMuted(): boolean {
    return this.muted
  }

  public setMuted(muted: boolean): void {
    this.muted = muted
  }

  public toggleMuted(): boolean {
    this.muted = !this.muted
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
      // Crisp wooden voxel block tap
      this.playTone({ frequency: 240, endFrequency: 145, duration: 0.075, type: 'square', gain: 0.045 })
      this.playTone({ frequency: 480, endFrequency: 320, duration: 0.04, type: 'triangle', gain: 0.035, delay: 0.012 })
    } else {
      // Soft weighted Staunton wood clack
      this.playTone({ frequency: 195, endFrequency: 105, duration: 0.09, type: 'triangle', gain: 0.085 })
      this.playTone({ frequency: 380, endFrequency: 190, duration: 0.045, type: 'sine', gain: 0.04, delay: 0.006 })
    }
  }

  public playCapture(theme: ThemeMode): void {
    if (theme === 'blocky') {
      this.playTone({ frequency: 310, endFrequency: 120, duration: 0.085, type: 'sawtooth', gain: 0.05 })
      this.playTone({ frequency: 170, endFrequency: 82, duration: 0.11, type: 'square', gain: 0.045, delay: 0.03 })
    } else {
      this.playTone({ frequency: 270, endFrequency: 95, duration: 0.1, type: 'triangle', gain: 0.1 })
      this.playTone({ frequency: 140, endFrequency: 70, duration: 0.12, type: 'sine', gain: 0.08, delay: 0.025 })
    }
  }

  public playCheck(): void {
    this.playTone({ frequency: 660, endFrequency: 660, duration: 0.09, type: 'triangle', gain: 0.065 })
    this.playTone({ frequency: 880, endFrequency: 840, duration: 0.14, type: 'triangle', gain: 0.075, delay: 0.08 })
  }

  public playGameOver(isCheckmate: boolean): void {
    const notes = isCheckmate ? [523.25, 659.25, 783.99, 1046.5] : [440, 415.3, 392]
    notes.forEach((freq, idx) => {
      this.playTone({
        frequency: freq,
        endFrequency: freq * 0.99,
        duration: 0.22,
        type: 'triangle',
        gain: 0.065,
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
  }): void {
    const ctx = this.ensureContext()
    if (!ctx) {
      return
    }
    try {
      const startTime = ctx.currentTime + (options.delay ?? 0)
      const endTime = startTime + options.duration
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.type = options.type
      oscillator.frequency.setValueAtTime(options.frequency, startTime)
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, options.endFrequency), endTime)

      gainNode.gain.setValueAtTime(0.0001, startTime)
      gainNode.gain.linearRampToValueAtTime(options.gain, startTime + 0.008)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, endTime)

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.start(startTime)
      oscillator.stop(endTime + 0.01)
    } catch {
      // Audio playback must never break gameplay.
    }
  }
}

export const sounds = new SoundEngine()
