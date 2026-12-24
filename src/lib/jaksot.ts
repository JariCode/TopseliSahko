import type { Jakso, Jaksot, LaatikkoSisalto, Paiva, Tunti } from '../types.ts'
import { TUNTI_MS, tuntiNumero } from './aika.ts'
import { hintaTaso, keskihinta } from './taso.ts'

// Palauttaa kuluvan tunnin indeksin tai -1, jos sitä ei löydy.
export function kuluvanTunninIndeksi(tunnit: Tunti[], nytMs: number): number {
  return tunnit.findIndex((t) => {
    const alku = Date.parse(t.start)
    return alku <= nytMs && nytMs < alku + TUNTI_MS
  })
}

// Kun kaikki pylväät ovat samanvärisiä, viereinen tunti kuuluu samaan jaksoon, jos hinta poikkeaa
// enintään 15 % halvimman ja kalleimman tunnin erosta, kuitenkin enintään 1 sentin.
const SALLITTU_OSUUS = 0.15
const SALLITTU_SENTIT = 1

// Halvin ja kallein aika. Jaksossa on aina kaavion matalin (tai korkein) pylväs.
// - Erivärisiä pylväitä: jakso on koko samanvärinen alue, esim. vihreät pylväät klo 2–24.
// - Kaikki samanvärisiä: jaksossa ovat lähes samanhintaiset vierekkäiset tunnit.
function etsiJaksot(tunnit: Tunti[], paivanKeskihinta: number): Jaksot {
  const tasot = tunnit.map((t) => hintaTaso(t.price, paivanKeskihinta))
  const hinnat = tunnit.map((t) => t.price)
  const alin = Math.min(...hinnat)
  const ylin = Math.max(...hinnat)
  const erivarisia = tasot.some((taso) => taso !== tasot[0])
  const sallittu = Math.min((ylin - alin) * SALLITTU_OSUUS, SALLITTU_SENTIT)

  const jaksoTunnista = (i: number): Jakso => {
    const kuuluu = (j: number): boolean =>
      erivarisia ? tasot[j] === tasot[i] : Math.abs(hinnat[j] - hinnat[i]) <= sallittu
    let alku = i
    let loppu = i
    while (alku > 0 && kuuluu(alku - 1)) alku--
    while (loppu < tunnit.length - 1 && kuuluu(loppu + 1)) loppu++
    return { ensimmainen: tunnit[alku], viimeinen: tunnit[loppu], taso: tasot[i] }
  }
  return { halvin: jaksoTunnista(hinnat.indexOf(alin)), kallein: jaksoTunnista(hinnat.indexOf(ylin)) }
}

// Ovatko kaikki annetut tunnit halpoja? Taso lasketaan koko päivän keskihinnasta kuten pylväissä.
function kaikkiHalpoja(tunnit: Tunti[], paiva: Tunti[]): boolean {
  const paivanKeskihinta = keskihinta(paiva)
  return tunnit.every((t) => hintaTaso(t.price, paivanKeskihinta) === 'halpaa')
}

// Laatikoiden sisältö valitulle päivälle.
// Kaikki tunnit halpoja -> yksi "Halpaa koko päivän" -laatikko.
// Muuten halvin ja kallein aika. Tänään mukana ovat vain jäljellä olevat tunnit.
// Vain kuluva tunti jäljellä -> ilmoitus päivän viimeisestä tunnista.
export function laatikoidenSisalto(
  valinta: Paiva,
  tanaan: Tunti[],
  kuluva: number,
  huomenna: Tunti[] | undefined, // `| undefined`: huomisen hintoja ei ehkä vielä ole
): LaatikkoSisalto | null {
  if (valinta === 'tomorrow') {
    if (!huomenna || huomenna.length === 0) return null
    if (kaikkiHalpoja(huomenna, huomenna)) return { tyyppi: 'halpaa', huomenna: true }
    return { tyyppi: 'jaksot', huomenna: true, jaksot: etsiJaksot(huomenna, keskihinta(huomenna)) }
  }

  const jaljella = tanaan.slice(Math.max(kuluva, 0)) // kuluva tunti mukana
  if (jaljella.length <= 1) {
    return { tyyppi: 'viimeinen', huomisenHinnat: huomenna !== undefined }
  }
  if (kaikkiHalpoja(jaljella, tanaan)) return { tyyppi: 'halpaa', huomenna: false }
  return { tyyppi: 'jaksot', huomenna: false, jaksot: etsiJaksot(jaljella, keskihinta(tanaan)) }
}

// Vihjerivi isoon paneeliin. null = ei vihjettä.
export function vihjeTeksti(tunnit: Tunti[], kuluva: number, paivanKeskihinta: number): string | null {
  if (kuluva < 0) return null
  if (hintaTaso(tunnit[kuluva].price, paivanKeskihinta) === 'halpaa') return 'Hyvä hetki käyttää sähköä'
  const seuraava = tunnit
    .slice(kuluva + 1)
    .find((t) => hintaTaso(t.price, paivanKeskihinta) === 'halpaa')
  return seuraava ? `Halvempaa klo ${tuntiNumero(seuraava.start)} alkaen` : null
}
