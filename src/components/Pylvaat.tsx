import { useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { pylvaidenKellonajat } from '../lib/aika.ts'
import { tunninHintaTeksti } from '../lib/muotoilu.ts'
import { TASOT, hintaTaso, keskihinta } from '../lib/taso.ts'
import type { Siirto, Tunti } from '../types.ts'
import { Akseli } from './Akseli.tsx'

type Props = {
  otsikko: string
  tunnit: Tunti[]
  kuluva: number // kuluvan tunnin indeksi, -1 jos ei näytetä (huominen)
  siirto: Siirto
}

export function Pylvaat({ otsikko, tunnit, kuluva, siirto }: Props) {
  const otsikkoId = useId()
  const paivanKeskihinta = keskihinta(tunnit)
  // Pylvään korkeus lasketaan hinnasta sähkö + siirto, väri pelkästä sähköstä.
  const yhteensa = (t: Tunti): number => t.price + (siirto ?? 0)
  // Vähintään 1, ettei jaeta nollalla, jos kaikki hinnat ovat nollassa tai alle.
  const korkein = Math.max(1, ...tunnit.map(yhteensa))
  const kellonajat = pylvaidenKellonajat(tunnit.map((t) => t.start))

  // Käyttäjän painama tunti (start-aika). null = ei painettu, käytetään oletusta.
  const [painettu, setPainettu] = useState<string | null>(null)
  // Oletus on kuluva tunti, joten valinta seuraa kelloa, kunnes käyttäjä painaa jotain.
  const valittuIndeksi = painettu !== null
    ? tunnit.findIndex((t) => t.start === painettu)
    : kuluva
  const valittu = valittuIndeksi >= 0 ? tunnit[valittuIndeksi] : undefined

  // Taulukko button-elementtejä nuolinäppäimillä siirtymistä varten.
  const napit = useRef<(HTMLButtonElement | null)[]>([])

  const valitse = (i: number) => setPainettu(tunnit[i].start)

  // Nuolinäppäimet siirtävät valintaa, joten koko kaavio on yksi Tab-pysäkki.
  const nappain = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const viimeinen = tunnit.length - 1
    const siirrot: Record<string, number> = {
      ArrowLeft: Math.max(i - 1, 0),
      ArrowRight: Math.min(i + 1, viimeinen),
      Home: 0,
      End: viimeinen,
    }
    const uusi = siirrot[e.key]
    if (uusi === undefined) return
    e.preventDefault()
    valitse(uusi)
    napit.current[uusi]?.focus()
  }

  // Tab-pysäkki on valitussa pylväässä tai, jos valintaa ei ole, ensimmäisessä.
  const tabPysakki = Math.max(valittuIndeksi, 0)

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

      {/* Kiinteän korkuinen rivi, jottei sivu hypi tekstin vaihtuessa. */}
      <p className="valittu-hinta" aria-live="polite">
        {valittu
          ? tunninHintaTeksti(valittu, siirto, paivanKeskihinta)
          : 'Paina pylvästä, niin näet hinnan'}
      </p>

      <ol className="pylvaat" aria-label="Tuntihinnat. Valitse tunti nuolinäppäimillä.">
        {tunnit.map((t, i) => {
          const taso = hintaTaso(t.price, paivanKeskihinta)
          const onNyt = i === kuluva
          // Negatiivinen summa näytetään matalana tynkänä, ettei pylväs mene rikki.
          const korkeus = Math.max(3, (Math.max(yhteensa(t), 0) / korkein) * 100)
          const luokat = ['pylvas', `taso-${taso}`, i < kuluva ? 'mennyt' : '', onNyt ? 'nyt' : '']
          return (
            <li key={t.start} className={luokat.filter(Boolean).join(' ')}>
              <button
                type="button"
                className="pylvas-nappi"
                aria-pressed={i === valittuIndeksi}
                tabIndex={i === tabPysakki ? 0 : -1}
                ref={(el) => {
                  napit.current[i] = el
                }}
                onClick={() => valitse(i)}
                onKeyDown={(e) => nappain(e, i)}
              >
                <span className="sr-only">
                  {tunninHintaTeksti(t, siirto, paivanKeskihinta)}
                  {onNyt ? ', nyt' : ''}
                </span>
                <span className="pylvas-ala" aria-hidden="true">
                  <span className="pylvas-palkki" style={{ height: `${korkeus}%` }} />
                  {onNyt && (
                    <span className="nyt-merkki" style={{ bottom: `calc(${korkeus}% + 6px)` }}>
                      Nyt
                    </span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      {/* Kellonajat samoissa sarakkeissa kuin pylväät. */}
      <div className="kellonajat" aria-hidden="true">
        {kellonajat.map((tunti, i) => (
          <span key={tunnit[i].start}>{tunti !== null && <span>{tunti}</span>}</span>
        ))}
      </div>
      <Akseli />
    </section>
  )
}
