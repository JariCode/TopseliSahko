import { hintaTeksti } from '../lib/muotoilu.ts'
import type { Siirto, Taso } from '../types.ts'
import { Pistoke } from './Pistoke.tsx'

type Props = {
  sahko: number // kuluvan tunnin sähkön hinta
  taso: Taso
  siirto: Siirto
  vihje: string | null
}

export function NytPaneeli({ sahko, taso, siirto, vihje }: Props) {
  // `siirto ?? 0`: jos siirto on null, käytetään nollaa.
  const yhteensa = sahko + (siirto ?? 0)
  return (
    <section className={`paneeli taso-${taso}`} aria-label="Hinta nyt">
      <Pistoke taso={taso} className="paneeli-pistoke" />
      <div className="paneeli-teksti">
        <h2 className="paneeli-otsikko">Nyt on {taso}</h2>
        <p className="hinta">
          {hintaTeksti(yhteensa)}
          <span className="hinta-yksikko">
            senttiä<span className="sr-only"> kilowattitunnilta</span>
          </span>
        </p>
        {siirto !== null && (
          <p className="erittely">
            sähkö {hintaTeksti(sahko)} + siirto {hintaTeksti(siirto)}
          </p>
        )}
        {vihje && <p className="vihje">{vihje}</p>}
      </div>
    </section>
  )
}
