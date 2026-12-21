import { jaksoTeksti } from '../lib/muotoilu.ts'
import type { Jakso, Jaksot, Taso } from '../types.ts'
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
  jaksot: Jaksot
  huomenna: boolean // true = jaksot ovat huomiselta
}

export function JaksoLaatikot({ jaksot, huomenna }: Props) {
  const paate = huomenna ? 'huomenna' : 'vielä tänään'
  return (
    <div className="laatikot">
      <Laatikko taso="halpaa" otsikko={`Halvinta ${paate}`} jakso={jaksot.halvin} />
      <Laatikko taso="kallista" otsikko={`Kalleinta ${paate}`} jakso={jaksot.kallein} />
    </div>
  )
}
