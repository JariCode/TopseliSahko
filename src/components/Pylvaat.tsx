import { useId } from 'react'
import { tuntiNumero } from '../lib/aika.ts'
import { hintaTeksti } from '../lib/muotoilu.ts'
import { TASOT, hintaTaso, keskihinta } from '../lib/taso.ts'
import type { Tunti } from '../types.ts'
import { Akseli } from './Akseli.tsx'

type Props = {
  otsikko: string
  tunnit: Tunti[]
  kuluva: number // kuluvan tunnin indeksi, -1 jos ei näytetä (huominen)
}

export function Pylvaat({ otsikko, tunnit, kuluva }: Props) {
  const otsikkoId = useId()
  const paivanKeskihinta = keskihinta(tunnit)
  // Vähintään 1, ettei jaeta nollalla, jos kaikki hinnat ovat nollassa tai alle.
  const korkein = Math.max(1, ...tunnit.map((t) => t.price))

  return (
    <section className="kaavio" aria-labelledby={otsikkoId}>
      <div className="kaavio-otsikkorivi">
        <h2 id={otsikkoId}>{otsikko}</h2>
        <ul className="selite" aria-label="Värien selitys">
          {TASOT.map((taso) => (
            <li key={taso} className={`taso-${taso}`}>
              {taso}
            </li>
          ))}
        </ul>
      </div>
      <ol className="pylvaat">
        {tunnit.map((t, i) => {
          const taso = hintaTaso(t.price, paivanKeskihinta)
          const onNyt = i === kuluva
          // Negatiivinen hinta näytetään matalana tynkänä, ettei pylväs mene rikki.
          const korkeus = Math.max(3, (Math.max(t.price, 0) / korkein) * 100)
          const luokat = ['pylvas', `taso-${taso}`, i < kuluva ? 'mennyt' : '', onNyt ? 'nyt' : '']
          return (
            <li key={t.start} className={luokat.filter(Boolean).join(' ')}>
              <span className="sr-only">
                {`klo ${tuntiNumero(t.start)}: ${hintaTeksti(t.price)} senttiä, ${taso}${onNyt ? ', nyt' : ''}`}
              </span>
              <span className="pylvas-palkki" style={{ height: `${korkeus}%` }} aria-hidden="true" />
              {onNyt && (
                <span className="nyt-merkki" style={{ bottom: `calc(${korkeus}% + 6px)` }} aria-hidden="true">
                  Nyt
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <Akseli />
    </section>
  )
}
