// Kuvakkeet piirretään viivoina tekstin värillä (currentColor).
const KUVAKKEET = {
  yo: <path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5Z" />,
  aamu: <path d="M3 20h18M7 17a5 5 0 0 1 10 0M12 3v6M9 6l3-3 3 3" />,
  paiva: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  ilta: <path d="M3 20h18M7 17a5 5 0 0 1 10 0M12 3v6M9 6l3 3 3-3" />,
}

// `keyof typeof KUVAKKEET` = KUVAKKEET-olion avaimet tyyppinä: 'yo' | 'aamu' | ...
const OSAT: { kuvake: keyof typeof KUVAKKEET; nimi: string }[] = [
  { kuvake: 'yo', nimi: 'Yö' },
  { kuvake: 'aamu', nimi: 'Aamu' },
  { kuvake: 'paiva', nimi: 'Päivä' },
  { kuvake: 'ilta', nimi: 'Ilta' },
]

// Vuorokauden osat pylväiden alla. Ruudunlukija saa ajat pylväistä, joten tämä piilotetaan siltä.
export function Akseli() {
  return (
    <div className="akseli" aria-hidden="true">
      {OSAT.map((osa) => (
        <span key={osa.kuvake}>
          <svg viewBox="0 0 24 24" className="akseli-kuvake">
            {KUVAKKEET[osa.kuvake]}
          </svg>
          {osa.nimi}
        </span>
      ))}
    </div>
  )
}
