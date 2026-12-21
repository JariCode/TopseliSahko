import { useCallback, useEffect, useRef, useState } from 'react'
import { haeHinnat } from '../api/hinnat.ts'
import { helsinginAika, pvmAvain, seuraavaPvm } from '../lib/aika.ts'
import { huomennaHaettava } from '../lib/paivitys.ts'
import { lueHinnat, tallennaHinnat } from '../lib/tallennus.ts'
import type { HakuTila, Paiva, PaivanHinnat, Tunti } from '../types.ts'

// Hookin paluuarvon tyyppi. `?` = kenttä voi puuttua (undefined).
type HintaTulos = {
  tanaan?: Tunti[]
  huomenna?: Tunti[]
  tila: HakuTila
  yritaUudelleen: () => void
}

export function useHinnat(nyt: Date): HintaTulos {
  const aika = helsinginAika(nyt)
  const tanaan = pvmAvain(aika)
  const huomenna = seuraavaPvm(tanaan)
  const minuutit = aika.tunti * 60 + aika.minuutti
  const nytMs = nyt.getTime()

  // Alkuarvo luetaan muistista. Vanhat päivät jäävät pois.
  const [hinnat, setHinnat] = useState<PaivanHinnat[]>(() => lueHinnat([tanaan, huomenna]))
  // Päivä, jonka haku epäonnistui. Vaihtuu itsestään keskiyöllä.
  const [virhePvm, setVirhePvm] = useState<string | null>(null)

  // useRef säilyttää arvon renderöintien välillä ilman uutta renderöintiä.
  const tanaanYritetty = useRef<string | null>(null)
  const huomenYritys = useRef<{ pvm: string; ms: number } | null>(null)

  const hae = useCallback(async (paiva: Paiva, pvm: string) => {
    try {
      const tulos = await haeHinnat(paiva)
      if (tulos.tunnit.length > 0) {
        // Korvataan saman päivän vanhat tiedot uusilla.
        setHinnat((ed) => [...ed.filter((h) => h.pvm !== tulos.pvm), tulos])
      }
      if (paiva === 'today' && (tulos.pvm !== pvm || tulos.tunnit.length === 0)) {
        setVirhePvm(pvm)
      }
    } catch {
      if (paiva === 'today') setVirhePvm(pvm)
      // Huomisen virheestä ei kerrota: yritetään myöhemmin uudelleen.
    }
  }, [])

  const tanaanHinnat = hinnat.find((h) => h.pvm === tanaan)?.tunnit
  const huomenHinnat = hinnat.find((h) => h.pvm === huomenna)?.tunnit
  const onTanaan = tanaanHinnat !== undefined
  const onHuomenna = huomenHinnat !== undefined

  // Tarkistetaan joka minuutti, puuttuuko jotain haettavaa.
  useEffect(() => {
    if (!onTanaan && tanaanYritetty.current !== tanaan) {
      tanaanYritetty.current = tanaan
      void hae('today', tanaan)
    }
    const edellinen = huomenYritys.current
    const viimeMs = edellinen && edellinen.pvm === huomenna ? edellinen.ms : null
    if (!onHuomenna && huomennaHaettava(minuutit, viimeMs, nytMs)) {
      huomenYritys.current = { pvm: huomenna, ms: nytMs }
      void hae('tomorrow', huomenna)
    }
  }, [tanaan, huomenna, onTanaan, onHuomenna, minuutit, nytMs, hae])

  // Tallennetaan muistiin vain tämä päivä ja tulevat.
  useEffect(() => {
    tallennaHinnat(hinnat.filter((h) => h.pvm >= tanaan))
  }, [hinnat, tanaan])

  const yritaUudelleen = () => {
    setVirhePvm(null)
    tanaanYritetty.current = tanaan
    void hae('today', tanaan)
  }

  const tila: HakuTila = onTanaan ? 'valmis' : virhePvm === tanaan ? 'virhe' : 'haetaan'
  return { tanaan: tanaanHinnat, huomenna: huomenHinnat, tila, yritaUudelleen }
}
