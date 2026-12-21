import { helsinginAika, paivaysTeksti } from '../lib/aika.ts'
import { Pistoke } from './Pistoke.tsx'

type Props = {
  nyt: Date
}

export function Ylapalkki({ nyt }: Props) {
  const aika = helsinginAika(nyt)
  return (
    <header className="ylapalkki">
      <h1 className="nimi">
        <Pistoke taso="halpaa" className="logo" />
        TöpseliSähkö
      </h1>
      {/* CSS näyttää leveällä näytöllä pitkän ja kapealla lyhyen muodon. */}
      <p className="paivays">
        <span className="paivays-pitka">{paivaysTeksti(aika, false)}</span>
        <span className="paivays-lyhyt">{paivaysTeksti(aika, true)}</span>
      </p>
    </header>
  )
}
