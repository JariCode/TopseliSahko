import type { Jakso, Siirto, Tunti } from '../types.ts'
import { loppuTunti, tuntiNumero } from './aika.ts'
import { hintaTaso } from './taso.ts'

// Yksi desimaali ja pilkku: 10.25 -> "10,3", -0.5 -> "−0,5".
const hinta = new Intl.NumberFormat('fi-FI', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function hintaTeksti(arvo: number): string {
  return hinta.format(arvo)
}

// "klo 22–24", yhden tunnin jaksolle "klo 23–24"
export function jaksoTeksti(jakso: Jakso): string {
  return `klo ${tuntiNumero(jakso.ensimmainen.start)}–${loppuTunti(jakso.viimeinen.start)}`
}

// "klo 15–16: 12,2 senttiä, kohtuullista"
// Hinta sisältää siirron, mutta taso lasketaan pelkästä sähkön hinnasta.
export function tunninHintaTeksti(tunti: Tunti, siirto: Siirto, paivanKeskihinta: number): string {
  const taso = hintaTaso(tunti.price, paivanKeskihinta)
  const yhteensa = tunti.price + (siirto ?? 0)
  return `klo ${tuntiNumero(tunti.start)}–${loppuTunti(tunti.start)}: ${hintaTeksti(yhteensa)} senttiä, ${taso}`
}
