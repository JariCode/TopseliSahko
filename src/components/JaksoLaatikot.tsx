import { jaksoTeksti } from '../lib/muotoilu.ts'
import type { Jakso, LaatikkoSisalto, Taso } from '../types.ts'
import { Pistoke } from './Pistoke.tsx'

type LaatikkoProps = {
  taso: Taso
  otsikko: string
  jakso: Jakso
}

function Laatikko({ taso, otsikko, jakso }: LaatikkoProps) {
  return (
    <section className={`laatikko taso-${taso}`}>
      <Pistoke taso={taso} className="laatikko-pistoke" />
      <div>
        <h2 className="laatikko-otsikko">{otsikko}</h2>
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

  const paate = sisalto.huomenna ? 'huomenna' : 'vielä tänään'
  return (
    <div className="laatikot">
      <Laatikko taso="halpaa" otsikko={`Halvinta ${paate}`} jakso={sisalto.jaksot.halvin} />
      <Laatikko taso="kallista" otsikko={`Kalleinta ${paate}`} jakso={sisalto.jaksot.kallein} />
    </div>
  )
}
