/**
 * Safe Web Speech API wrapper for manual tap-to-hear Read Aloud (EN / JP).
 * Never auto-plays audio; callers always trigger from a user button tap.
 */

let activeSpeechId = 0

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  )
}

export function stopSpeech(): void {
  activeSpeechId += 1
  if (!isSpeechSupported()) {
    return
  }
  try {
    window.speechSynthesis.cancel()
  } catch {
    // Ignore browser speech synthesis cancellation errors.
  }
}

function pickVoice(locale: 'en-US' | 'ja-JP'): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) {
    return null
  }
  try {
    const voices = window.speechSynthesis.getVoices()
    const langPrefix = locale.slice(0, 2).toLowerCase()
    const exact = voices.find((voice) => voice.lang.toLowerCase() === locale.toLowerCase())
    if (exact) {
      return exact
    }
    return voices.find((voice) => voice.lang.toLowerCase().startsWith(langPrefix)) ?? null
  } catch {
    return null
  }
}

export function speakText(
  text: string,
  locale: 'en-US' | 'ja-JP',
  callbacks?: { onStart?: () => void; onEnd?: () => void },
): void {
  if (!isSpeechSupported()) {
    callbacks?.onEnd?.()
    return
  }
  const clean = text.trim()
  if (!clean) {
    callbacks?.onEnd?.()
    return
  }

  stopSpeech()
  const speechId = activeSpeechId

  try {
    const utterance = new SpeechSynthesisUtterance(clean)
    utterance.lang = locale
    utterance.rate = 0.93
    utterance.pitch = 1.02

    const voice = pickVoice(locale)
    if (voice) {
      utterance.voice = voice
    }

    utterance.onstart = () => {
      if (speechId === activeSpeechId) {
        callbacks?.onStart?.()
      }
    }
    utterance.onend = () => {
      if (speechId === activeSpeechId) {
        callbacks?.onEnd?.()
      }
    }
    utterance.onerror = () => {
      if (speechId === activeSpeechId) {
        callbacks?.onEnd?.()
      }
    }

    window.speechSynthesis.speak(utterance)
    callbacks?.onStart?.()
  } catch {
    if (speechId === activeSpeechId) {
      callbacks?.onEnd?.()
    }
  }
}
