import type { Jakso, Jaksot, LaatikkoSisalto, Paiva, Taso, Tunti } from '../types.ts'
import { TUNTI_MS, tuntiNumero } from './aika.ts'
import { hintaTaso, keskihinta } from './taso.ts'

// Palauttaa kuluvan tunnin indeksin tai -1, jos sitä ei löydy.
export function kuluvanTunninIndeksi(tunnit: Tunti[], nytMs: number): number {
  return tunnit.findIndex((t) => {
    const alku = Date.parse(t.start)
    return alku <= nytMs && nytMs < alku + TUNTI_MS
  })
}

// Laatikon jakso on sama kuin kaavion yhtenäinen samanvärinen alue, jossa on päivän halvin
// (tai kallein) tunti. Esim. vihreät pylväät klo 2–24 -> "Halvinta klo 2–24".
// null, jos tunteja on liian vähän.
export function etsiJaksot(
  tunnit: Tunti[],
  pituus: number,
  paivanKeskihinta: number,
): Jaksot | null {
  if (pituus < 1 || tunnit.length < pituus) return null
  const tasot = tunnit.map((t) => hintaTaso(t.price, paivanKeskihinta))
  const hinnat = tunnit.map((t) => t.price)
  const halvin = hinnat.indexOf(Math.min(...hinnat))
  const kallein = hinnat.indexOf(Math.max(...hinnat))

  // Kaikki pylväät ovat samanvärisiä, joten väri ei erota aikoja: verrataan hintoja.
  if (tasot[halvin] === tasot[kallein]) {
    return etsiJaksotHinnasta(tunnit, pituus, tasot[halvin])
  }

  const samanvarinenAlue = (i: number): Jakso => {
    let alku = i
    let loppu = i
    while (alku > 0 && tasot[alku - 1] === tasot[i]) alku--
    while (loppu < tunnit.length - 1 && tasot[loppu + 1] === tasot[i]) loppu++
    return { ensimmainen: tunnit[alku], viimeinen: tunnit[loppu], taso: tasot[i] }
  }
  return { halvin: samanvarinenAlue(halvin), kallein: samanvarinenAlue(kallein) }
}

// Viereinen tunti kuuluu samaan jaksoon, jos sen hinta poikkeaa jakson hinnasta
// enintään 15 % halvimman ja kalleimman ajan erosta, kuitenkin enintään 1 sentin.
const SALLITTU_OSUUS = 0.15
const SALLITTU_SENTIT = 1

// Samanvärinen päivä: lähtökohtana on halvin ja kallein `pituus` tunnin jakso,
// joka pitenee, jos viereiset tunnit ovat lähes samanhintaisia.
function etsiJaksotHinnasta(tunnit: Tunti[], pituus: number, taso: Taso): Jaksot {
  const keskihintaAlkaen = (i: number): number =>
    tunnit.slice(i, i + pituus).reduce((s, t) => s + t.price, 0) / pituus

  let halvin = 0
  let kallein = 0
  for (let i = 1; i + pituus <= tunnit.length; i++) {
    if (keskihintaAlkaen(i) < keskihintaAlkaen(halvin)) halvin = i
    if (keskihintaAlkaen(i) > keskihintaAlkaen(kallein)) kallein = i
  }

  const alin = keskihintaAlkaen(halvin)
  const ylin = keskihintaAlkaen(kallein)
  const sallittu = Math.min((ylin - alin) * SALLITTU_OSUUS, SALLITTU_SENTIT)

  // Pidentää jaksoa molempiin suuntiin niin kauan kuin viereinen tunti kelpaa.
  const laajenna = (i: number, kelpaa: (hinta: number) => boolean) => {
    let alku = i
    let loppu = i + pituus - 1
    // Jos kaikki hinnat ovat samat, jaksoa ei pidennetä.
    if (ylin > alin) {
      while (alku > 0 && kelpaa(tunnit[alku - 1].price)) alku--
      while (loppu < tunnit.length - 1 && kelpaa(tunnit[loppu + 1].price)) loppu++
    }
    return { alku, loppu }
  }
  const h = laajenna(halvin, (hinta) => hinta <= alin + sallittu)
  const k = laajenna(kallein, (hinta) => hinta >= ylin - sallittu)

  // Sama tunti ei voi olla sekä halvinta että kalleinta: etsitään silloin yksittäisistä tunneista.
  if (pituus > 1 && h.alku <= k.loppu && k.alku <= h.loppu) {
    return etsiJaksotHinnasta(tunnit, 1, taso)
  }

  const jakso = (v: { alku: number; loppu: number }): Jakso => ({
    ensimmainen: tunnit[v.alku],
    viimeinen: tunnit[v.loppu],
    taso,
  })
  return { halvin: jakso(h), kallein: jakso(k) }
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
    const jaksot = huomenna ? etsiJaksot(huomenna, 2, keskihinta(huomenna)) : null
    if (!huomenna || !jaksot) return null
    if (kaikkiHalpoja(huomenna, huomenna)) return { tyyppi: 'halpaa', huomenna: true }
    return { tyyppi: 'jaksot', huomenna: true, jaksot }
  }

  const jaljella = tanaan.slice(Math.max(kuluva, 0)) // kuluva tunti mukana
  if (jaljella.length <= 1) {
    return { tyyppi: 'viimeinen', huomisenHinnat: huomenna !== undefined }
  }
  if (kaikkiHalpoja(jaljella, tanaan)) return { tyyppi: 'halpaa', huomenna: false }
  const jaksot = etsiJaksot(jaljella, jaljella.length >= 3 ? 2 : 1, keskihinta(tanaan))
  return jaksot ? { tyyppi: 'jaksot', huomenna: false, jaksot } : null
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
