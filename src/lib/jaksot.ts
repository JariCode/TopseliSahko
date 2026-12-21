import type { Jakso, Jaksot, LaatikkoSisalto, Paiva, Tunti } from '../types.ts'
import { TUNTI_MS, tuntiNumero } from './aika.ts'
import { hintaTaso } from './taso.ts'

// Palauttaa kuluvan tunnin indeksin tai -1, jos sitä ei löydy.
export function kuluvanTunninIndeksi(tunnit: Tunti[], nytMs: number): number {
  return tunnit.findIndex((t) => {
    const alku = Date.parse(t.start)
    return alku <= nytMs && nytMs < alku + TUNTI_MS
  })
}

// Halvin ja kallein `pituus` tunnin jakso. null, jos tunteja on liian vähän.
export function etsiJaksot(tunnit: Tunti[], pituus: number): Jaksot | null {
  if (pituus < 1 || tunnit.length < pituus) return null
  const summa = (i: number): number =>
    tunnit.slice(i, i + pituus).reduce((s, t) => s + t.price, 0)

  let halvin = 0
  let kallein = 0
  for (let i = 1; i + pituus <= tunnit.length; i++) {
    if (summa(i) < summa(halvin)) halvin = i
    if (summa(i) > summa(kallein)) kallein = i
  }
  const jakso = (i: number): Jakso => ({ ensimmainen: tunnit[i], viimeinen: tunnit[i + pituus - 1] })
  return { halvin: jakso(halvin), kallein: jakso(kallein) }
}

// Laatikoiden sisältö valitulle päivälle.
// Tänään: vähintään 3 tuntia jäljellä -> 2 tunnin jaksot, 2 jäljellä -> yksittäiset tunnit,
// vain kuluva tunti jäljellä -> ilmoitus päivän viimeisestä tunnista.
export function laatikoidenSisalto(
  valinta: Paiva,
  tanaan: Tunti[],
  kuluva: number,
  huomenna: Tunti[] | undefined, // `| undefined`: huomisen hintoja ei ehkä vielä ole
): LaatikkoSisalto | null {
  if (valinta === 'tomorrow') {
    const jaksot = huomenna ? etsiJaksot(huomenna, 2) : null
    return jaksot ? { tyyppi: 'jaksot', huomenna: true, jaksot } : null
  }

  const jaljella = tanaan.slice(Math.max(kuluva, 0)) // kuluva tunti mukana
  if (jaljella.length <= 1) {
    return { tyyppi: 'viimeinen', huomisenHinnat: huomenna !== undefined }
  }
  const jaksot = etsiJaksot(jaljella, jaljella.length >= 3 ? 2 : 1)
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
