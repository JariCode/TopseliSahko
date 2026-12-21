import type { Jakso } from '../types.ts'
import { loppuTunti, tuntiNumero } from './aika.ts'

// Yksi desimaali ja pilkku: 10.25 -> "10,3", -0.5 -> "−0,5".
const hinta = new Intl.NumberFormat('fi-FI', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function hintaTeksti(arvo: number): string {
  return hinta.format(arvo)
}

// "klo 22–24"
export function jaksoTeksti(jakso: Jakso): string {
  return `klo ${tuntiNumero(jakso.ensimmainen.start)}–${loppuTunti(jakso.toinen.start)}`
}
