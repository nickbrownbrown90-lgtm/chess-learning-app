import { Fragment, useEffect, useState } from 'react'
import {
  UI_COPY,
  parseRubyTokens,
  toSpeakableJa,
  type BilingualText,
  type LanguageMode,
} from '../lib/i18n'
import { isSpeechSupported, speakText, stopSpeech } from '../lib/speech'

export function RubyText({ text, className }: { text: string; className?: string }) {
  const tokens = parseRubyTokens(text)
  return (
    <span className={className}>
      {tokens.map((token, idx) =>
        token.type === 'ruby' ? (
          <ruby key={idx}>
            {token.base}
            <rp>(</rp>
            <rt>{token.reading}</rt>
            <rp>)</rp>
          </ruby>
        ) : (
          <Fragment key={idx}>{token.value}</Fragment>
        ),
      )}
    </span>
  )
}

interface BiTextProps {
  text: BilingualText
  lang: LanguageMode
  layout?: 'stack' | 'compact' | 'inline'
  className?: string
  enClassName?: string
  jaClassName?: string
}

export function BiText({
  text,
  lang,
  layout = 'stack',
  className = '',
  enClassName = '',
  jaClassName = '',
}: BiTextProps) {
  if (lang === 'en') {
    return (
      <span lang="en" className={className}>
        {text.en}
      </span>
    )
  }
  if (lang === 'ja') {
    return (
      <span lang="ja" className={`ja-ruby-text ${className}`}>
        <RubyText text={text.ja} />
      </span>
    )
  }

  if (layout === 'inline') {
    return (
      <span className={`inline-flex flex-wrap items-baseline gap-x-1.5 ${className}`}>
        <span lang="en" className={enClassName}>
          {text.en}
        </span>
        <span aria-hidden="true" className="opacity-45">
          /
        </span>
        <span lang="ja" className={`ja-ruby-text ${jaClassName}`}>
          <RubyText text={text.ja} />
        </span>
      </span>
    )
  }

  if (layout === 'compact') {
    return (
      <span className={`inline-flex flex-col items-center leading-tight gap-0.5 ${className}`}>
        <span lang="en" className={`leading-tight ${enClassName}`}>
          {text.en}
        </span>
        <span lang="ja" className={`text-[0.8em] leading-snug opacity-90 ${jaClassName}`}>
          <RubyText text={text.ja} />
        </span>
      </span>
    )
  }

  return (
    <span className={`flex flex-col gap-1 ${className}`}>
      <span lang="en" className={`leading-snug ${enClassName}`}>
        {text.en}
      </span>
      <span lang="ja" className={`ja-ruby-text text-[0.95em] opacity-90 ${jaClassName}`}>
        <RubyText text={text.ja} />
      </span>
    </span>
  )
}

function SpeakerIcon({ playing, className = 'w-4 h-4' }: { playing: boolean; className?: string }) {
  if (playing) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className={className}
        fill="currentColor"
      >
        <rect x="5" y="5" width="10" height="10" rx="2" />
      </svg>
    )
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8v4h3l4 3.5V4.5L6 8H3z" />
      <path d="M13.5 7.5a3.5 3.5 0 0 1 0 5" />
      <path d="M15.8 5.2a6.5 6.5 0 0 1 0 9.6" />
    </svg>
  )
}

interface SpeakButtonProps {
  text: BilingualText
  lang: LanguageMode
  muted: boolean
  compact?: boolean
  className?: string
}

export function SpeakButton({
  text,
  lang,
  muted,
  compact = false,
  className = '',
}: SpeakButtonProps) {
  const [speakingLocale, setSpeakingLocale] = useState<'en' | 'ja' | null>(null)
  const supported = isSpeechSupported()
  const activeLocale = muted ? null : speakingLocale

  useEffect(() => {
    if (muted && speakingLocale !== null) {
      stopSpeech()
    }
  }, [muted, speakingLocale])

  useEffect(() => {
    return () => {
      if (speakingLocale !== null) {
        stopSpeech()
      }
    }
  }, [speakingLocale])

  if (!supported) {
    return null
  }

  const handleSpeak = (target: 'en' | 'ja') => {
    if (muted) {
      return
    }
    if (activeLocale === target) {
      stopSpeech()
      setSpeakingLocale(null)
      return
    }
    const content = target === 'en' ? text.en : toSpeakableJa(text.ja)
    const locale = target === 'en' ? 'en-US' : 'ja-JP'
    speakText(content, locale, {
      onStart: () => setSpeakingLocale(target),
      onEnd: () => setSpeakingLocale(null),
    })
  }

  const sizeClasses = compact ? 'px-2.5 py-1 text-sm' : 'px-3 py-1.5 text-sm sm:text-base'

  if (lang === 'en') {
    const active = activeLocale === 'en'
    return (
      <button
        type="button"
        disabled={muted}
        aria-pressed={active}
        aria-label={muted ? UI_COPY.mutedNotice.en : active ? 'Stop reading English' : 'Read aloud in English'}
        onClick={() => handleSpeak('en')}
        className={`control-btn inline-flex items-center justify-center gap-1.5 font-bold cursor-pointer whitespace-nowrap ${sizeClasses} ${className}`}
      >
        <SpeakerIcon playing={active} className="w-4 h-4 shrink-0" />
        <span>{active ? UI_COPY.stopReading.en : UI_COPY.listen.en}</span>
      </button>
    )
  }

  if (lang === 'ja') {
    const active = activeLocale === 'ja'
    return (
      <button
        type="button"
        disabled={muted}
        aria-pressed={active}
        aria-label={muted ? '音がオフです' : active ? 'よみあげをとめる' : 'にほんごでよむ'}
        onClick={() => handleSpeak('ja')}
        className={`control-btn inline-flex items-center justify-center gap-1.5 font-bold cursor-pointer whitespace-nowrap ${sizeClasses} ${className}`}
      >
        <SpeakerIcon playing={active} className="w-4 h-4 shrink-0" />
        <RubyText text={active ? UI_COPY.stopReading.ja : UI_COPY.listen.ja} />
      </button>
    )
  }

  const activeEn = activeLocale === 'en'
  const activeJa = activeLocale === 'ja'

  return (
    <div className={`inline-flex items-center gap-1.5 flex-wrap ${className}`} role="group" aria-label="Read aloud">
      <button
        type="button"
        disabled={muted}
        aria-pressed={activeEn}
        aria-label={muted ? UI_COPY.mutedNotice.en : activeEn ? 'Stop reading English' : 'Read aloud in English'}
        onClick={() => handleSpeak('en')}
        className={`control-btn inline-flex items-center justify-center gap-1 font-bold cursor-pointer whitespace-nowrap ${sizeClasses}`}
      >
        <SpeakerIcon playing={activeEn} className="w-4 h-4 shrink-0" />
        <span>EN</span>
      </button>
      <button
        type="button"
        disabled={muted}
        aria-pressed={activeJa}
        aria-label={muted ? '音がオフです' : activeJa ? 'よみあげをとめる' : 'にほんごでよむ'}
        onClick={() => handleSpeak('ja')}
        className={`control-btn inline-flex items-center justify-center gap-1 font-bold cursor-pointer whitespace-nowrap ${sizeClasses}`}
      >
        <SpeakerIcon playing={activeJa} className="w-4 h-4 shrink-0" />
        <span>日本語</span>
      </button>
    </div>
  )
}
