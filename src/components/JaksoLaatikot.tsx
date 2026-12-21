import { jaksoTeksti } from '../lib/muotoilu.ts'
import type { Jakso, LaatikkoSisalto, Taso } from '../types.ts'
import { Pistoke } from './Pistoke.tsx'

type LaatikkoProps = {
  taso: Taso
  otsikko: string // näkyy aina, esim. "Halvinta vielä"
  lisa: string // näkyy vain leveällä näytöllä, esim. "tänään"
  jakso: Jakso
}

function Laatikko({ taso, otsikko, lisa, jakso }: LaatikkoProps) {
  return (
    <section className={`laatikko taso-${taso}`}>
      <Pistoke taso={taso} className="laatikko-pistoke" />
      <div>
        <h2 className="laatikko-otsikko">
          {otsikko}
          <span className="vain-levea"> {lisa}</span>
        </h2>
        <p className="laatikko-aika">{jaksoTeksti(jakso)}</p>
      </div>
    </section>
  )
}

type Props = {
  sisalto: LaatikkoSisalto
}

export function JaksoLaatikot({ sisalto }: Props) {
  // Kun tyyppi on 'viimeinen', TypeScript tietää, että käytössä on huomisenHinnat-kenttä.
  if (sisalto.tyyppi === 'viimeinen') {
    return (
      <p className="viimeinen-tunti">
        {sisalto.huomisenHinnat
          ? 'Päivän viimeinen tunti. Katso huomisen hinnat.'
          : 'Päivän viimeinen tunti.'}
      </p>
    )
  }

  // Puhelimessa "Halvinta vielä" / "Halvinta", tietokoneella "Halvinta vielä tänään" / "Halvinta huomenna".
  const viela = sisalto.huomenna ? '' : ' vielä'
  const lisa = sisalto.huomenna ? 'huomenna' : 'tänään'
  return (
    <div className="laatikot">
      <Laatikko
        taso="halpaa"
        otsikko={`Halvinta${viela}`}
        lisa={lisa}
        jakso={sisalto.jaksot.halvin}
      />
      <Laatikko
        taso="kallista"
        otsikko={`Kalleinta${viela}`}
        lisa={lisa}
        jakso={sisalto.jaksot.kallein}
      />
    </div>
  )
}
