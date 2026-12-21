import type { Taso } from '../types.ts'

// Record<Taso, string>: olio, jossa on avain jokaiselle tasolle.
// TypeScript huomauttaa, jos jokin taso puuttuu.
const SUU: Record<Taso, string> = {
  halpaa: 'M44 72Q60 87 76 72',
  kohtuullista: 'M44 75H76',
  kallista: 'M44 78Q60 63 76 78',
}

type Props = {
  taso: Taso
  className?: string // `?` = vapaaehtoinen props
}

// Töpselihahmo. Värit tulevat CSS:stä tason luokan kautta (--hahmo ja --reuna).
export function Pistoke({ taso, className = '' }: Props) {
  return (
    <svg
      viewBox="10 0 100 134"
      className={`pistoke taso-${taso} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="37" y="4" width="11" height="34" rx="4" fill="#8A8F8A" />
      <rect x="72" y="4" width="11" height="34" rx="4" fill="#8A8F8A" />
      <path className="pistoke-viiva" d="M60 98V127" strokeWidth="9" strokeLinecap="round" />
      <path
        className="pistoke-runko"
        d="M21 34H99V61a39 39 0 0 1-78 0Z"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle className="pistoke-silma" cx="45" cy="54" r="5.5" />
      <circle className="pistoke-silma" cx="75" cy="54" r="5.5" />
      <path className="pistoke-viiva" d={SUU[taso]} fill="none" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
