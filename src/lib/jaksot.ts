import type { Jaksot, Paiva, Tunti } from '../types.ts'
import { TUNTI_MS, tuntiNumero } from './aika.ts'
import { hintaTaso } from './taso.ts'

// Palauttaa kuluvan tunnin indeksin tai -1, jos sitä ei löydy.
export function kuluvanTunninIndeksi(tunnit: Tunti[], nytMs: number): number {
  return tunnit.findIndex((t) => {
    const alku = Date.parse(t.start)
    return alku <= nytMs && nytMs < alku + TUNTI_MS
  })
}

// Halvin ja kallein kahden peräkkäisen tunnin jakso. null, jos tunteja on alle 2.
export function etsiJaksot(tunnit: Tunti[]): Jaksot | null {
  if (tunnit.length < 2) return null
  const pari = (i: number): number => tunnit[i].price + tunnit[i + 1].price

  let halvin = 0
  let kallein = 0
  for (let i = 1; i < tunnit.length - 1; i++) {
    if (pari(i) < pari(halvin)) halvin = i
    if (pari(i) > pari(kallein)) kallein = i
  }
  return {
    halvin: { ensimmainen: tunnit[halvin], toinen: tunnit[halvin + 1] },
    kallein: { ensimmainen: tunnit[kallein], toinen: tunnit[kallein + 1] },
  }
}

// Laatikoiden sisältö: mistä päivästä jaksot lasketaan.
// Tämän päivän näkymässä huomiseen siirrytään, kun tunteja on jäljellä alle 3.
export function laatikoidenJaksot(
  valinta: Paiva,
  tanaan: Tunti[],
  kuluva: number,
  huomenna: Tunti[] | undefined, // `| undefined`: huomisen hintoja ei ehkä vielä ole
): { paiva: Paiva; jaksot: Jaksot } | null {
  if (valinta === 'today') {
    const jaljella = tanaan.slice(Math.max(kuluva, 0))
    const jaksot = jaljella.length >= 3 ? etsiJaksot(jaljella) : null
    if (jaksot) return { paiva: 'today', jaksot }
  }
  const jaksot = huomenna ? etsiJaksot(huomenna) : null
  return jaksot ? { paiva: 'tomorrow', jaksot } : null
}

// Vihjerivi isoon paneeliin. null = ei vihjettä.
export function vihjeTeksti(tunnit: Tunti[], kuluva: number, paivanKeskihinta: number): string | null {
  if (kuluva < 0) return null
  if (hintaTaso(tunnit[kuluva].price, paivanKeskihinta) === 'halpaa') return 'Hyvä hetki pyykille'
  const seuraava = tunnit
    .slice(kuluva + 1)
    .find((t) => hintaTaso(t.price, paivanKeskihinta) === 'halpaa')
  return seuraava ? `Halpaa klo ${tuntiNumero(seuraava.start)} alkaen` : null
}
