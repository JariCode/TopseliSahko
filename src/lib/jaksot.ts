import type { Jakso, Jaksot, LaatikkoSisalto, Paiva, Tunti } from '../types.ts'
import { TUNTI_MS, tuntiNumero } from './aika.ts'
import { TASOT, hintaTaso, keskihinta } from './taso.ts'

// Palauttaa kuluvan tunnin indeksin tai -1, jos sitä ei löydy.
export function kuluvanTunninIndeksi(tunnit: Tunti[], nytMs: number): number {
  return tunnit.findIndex((t) => {
    const alku = Date.parse(t.start)
    return alku <= nytMs && nytMs < alku + TUNTI_MS
  })
}

// Viereinen tunti kuuluu samaan jaksoon, jos sen hinta poikkeaa jakson hinnasta
// enintään 15 % halvimman ja kalleimman ajan erosta, kuitenkin enintään 1 sentin.
const SALLITTU_OSUUS = 0.15
const SALLITTU_SENTIT = 1

// Halvin ja kallein aika. Lähtökohtana on `pituus` tunnin jakso, joka pitenee,
// jos viereiset tunnit ovat lähes samanhintaisia ja kaaviossa samanvärisiä.
// null, jos tunteja on liian vähän.
export function etsiJaksot(
  tunnit: Tunti[],
  pituus: number,
  paivanKeskihinta: number,
): Jaksot | null {
  if (pituus < 1 || tunnit.length < pituus) return null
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
    const tasot = tunnit.slice(i, i + pituus).map((t) => hintaTaso(t.price, paivanKeskihinta))
    const kuuluu = ({ price }: Tunti): boolean =>
      kelpaa(price) && tasot.includes(hintaTaso(price, paivanKeskihinta))
    // Jos kaikki hinnat ovat samat, jaksoa ei pidennetä.
    if (ylin > alin) {
      while (alku > 0 && kuuluu(tunnit[alku - 1])) alku--
      while (loppu < tunnit.length - 1 && kuuluu(tunnit[loppu + 1])) loppu++
    }
    return { alku, loppu }
  }
  const h = laajenna(halvin, (hinta) => hinta <= alin + sallittu)
  const k = laajenna(kallein, (hinta) => hinta >= ylin - sallittu)

  // Sama tunti ei voi olla sekä halvinta että kalleinta: etsitään silloin yksittäisistä tunneista.
  if (pituus > 1 && ylin > alin && h.alku <= k.loppu && k.alku <= h.loppu) {
    return etsiJaksot(tunnit, 1, paivanKeskihinta)
  }

  // Laatikko on samaa väriä kuin jakson pylväät. Jos pylväät ovat erivärisiä,
  // halvin jakso saa niistä halvimman tason ja kallein kalleimman.
  const jakso = (v: { alku: number; loppu: number }, valitse: (...n: number[]) => number): Jakso => {
    const tasot = tunnit
      .slice(v.alku, v.loppu + 1)
      .map((t) => TASOT.indexOf(hintaTaso(t.price, paivanKeskihinta)))
    return {
      ensimmainen: tunnit[v.alku],
      viimeinen: tunnit[v.loppu],
      taso: TASOT[valitse(...tasot)],
    }
  }
  return { halvin: jakso(h, Math.min), kallein: jakso(k, Math.max) }
}

// Ovatko kaikki annetut tunnit halpoja? Taso lasketaan koko päivän keskihinnasta kuten pylväissä.
function kaikkiHalpoja(tunnit: Tunti[], paiva: Tunti[]): boolean {
  const paivanKeskihinta = keskihinta(paiva)
  return tunnit.every((t) => hintaTaso(t.price, paivanKeskihinta) === 'halpaa')
}

// Laatikoiden sisältö valitulle päivälle.
// Kaikki tunnit halpoja -> yksi "Halpaa koko päivän" -laatikko.
// Tänään: vähintään 3 tuntia jäljellä -> vähintään 2 tunnin jaksot, 2 jäljellä -> yksittäiset tunnit,
// vain kuluva tunti jäljellä -> ilmoitus päivän viimeisestä tunnista.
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
