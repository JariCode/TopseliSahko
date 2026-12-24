import { jaksoTeksti } from '../lib/muotoilu.ts'
import type { Jakso, LaatikkoSisalto, Taso } from '../types.ts'
import { Pistoke } from './Pistoke.tsx'

type LaatikkoProps = {
  taso: Taso
  otsikko: string // esim. "Halvinta vielä"
  lisa: string // esim. "tänään"
  jakso: Jakso
}

function Laatikko({ taso, otsikko, lisa, jakso }: LaatikkoProps) {
  return (
    <section className={`laatikko taso-${taso}`}>
      <Pistoke taso={taso} className="laatikko-pistoke" />
      <div>
        <h2 className="laatikko-otsikko">
          {otsikko} {lisa}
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

  // Kaikki tunnit ovat halpoja: yksi vihreä laatikko, jotta mitään ei väitetä kalleimmaksi.
  if (sisalto.tyyppi === 'halpaa') {
    return (
      <section className="laatikko laatikko-yksin taso-halpaa">
        <Pistoke taso="halpaa" className="laatikko-pistoke" />
        <div>
          <h2 className="laatikko-otsikko">{sisalto.huomenna ? 'Huomenna' : 'Tänään'}</h2>
          <p className="laatikko-aika">
            {sisalto.huomenna ? 'Halpaa koko päivän' : 'Halpaa koko loppupäivän'}
          </p>
        </div>
      </section>
    )
  }

  // Tänään: "Halvinta vielä tänään", koska mukana ovat vain jäljellä olevat tunnit. Huomenna: "Halvinta huomenna".
  const viela = sisalto.huomenna ? '' : ' vielä'
  const lisa = sisalto.huomenna ? 'huomenna' : 'tänään'
  return (
    <div className="laatikot">
      <Laatikko
        taso={sisalto.jaksot.halvin.taso}
        otsikko={`Halvinta${viela}`}
        lisa={lisa}
        jakso={sisalto.jaksot.halvin}
      />
      <Laatikko
        taso={sisalto.jaksot.kallein.taso}
        otsikko={`Kalleinta${viela}`}
        lisa={lisa}
        jakso={sisalto.jaksot.kallein}
      />
    </div>
  )
}
