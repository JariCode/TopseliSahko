import type { Siirto } from '../types.ts'

export const SIIRTO_MIN = 0
export const SIIRTO_MAX = 50

export function onSallittuSiirto(arvo: unknown): arvo is number {
  return typeof arvo === 'number' && Number.isFinite(arvo) && arvo >= SIIRTO_MIN && arvo <= SIIRTO_MAX
}

// Tulos on joko onnistunut arvo tai virheteksti. `ok`-kenttä erottaa vaihtoehdot,
// joten TypeScript tietää, onko käytössä `arvo` vai `virhe`.
export type SiirtoTulos = { ok: true; arvo: Siirto } | { ok: false; virhe: string }

// Tulkitsee käyttäjän kirjoittaman tekstin. Hyväksyy pilkun ja pisteen.
export function tulkitseSiirto(teksti: string): SiirtoTulos {
  const siisti = teksti.trim().replace(/\s/g, '')
  if (siisti === '') return { ok: true, arvo: null }

  if (!/^(\d+([.,]\d*)?|[.,]\d+)$/.test(siisti)) {
    return { ok: false, virhe: 'Kirjoita pelkkä luku, esimerkiksi 6,0.' }
  }
  const arvo = Number(siisti.replace(',', '.'))
  if (!onSallittuSiirto(arvo)) {
    return { ok: false, virhe: `Luvun pitää olla ${SIIRTO_MIN}–${SIIRTO_MAX}.` }
  }
  return { ok: true, arvo }
}
