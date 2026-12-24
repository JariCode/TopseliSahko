import type { Taso, Tunti } from '../types.ts'

// `readonly Taso[]` = taulukko, jota ei voi muuttaa ja jossa on vain Taso-arvoja.
export const TASOT: readonly Taso[] = ['halpaa', 'kohtuullista', 'kallista']

export function keskihinta(tunnit: Tunti[]): number {
  if (tunnit.length === 0) return 0
  return tunnit.reduce((summa, t) => summa + t.price, 0) / tunnit.length
}

// Alle tämän hintainen tunti ei ole koskaan kallis, vaikka muut tunnit olisivat vielä halvempia.
const KALLIIN_ALARAJA = 8

// Hintataso pelkästä sähkön hinnasta (ilman siirtoa). Säännöt tässä järjestyksessä.
export function hintaTaso(hinta: number, paivanKeskihinta: number): Taso {
  if (hinta < 5) return 'halpaa'
  if (hinta > 20) return 'kallista'
  if (hinta <= paivanKeskihinta * 0.9) return 'halpaa'
  if (hinta >= KALLIIN_ALARAJA && hinta >= paivanKeskihinta * 1.1) return 'kallista'
  return 'kohtuullista'
}
