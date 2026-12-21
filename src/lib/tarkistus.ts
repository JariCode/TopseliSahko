import type { PaivanHinnat, Tunti } from '../types.ts'

// Tyyppivahti (type guard): paluutyyppi `arvo is ...` kertoo TypeScriptille,
// että kun funktio palauttaa true, arvo on tätä tyyppiä.
export function onOlio(arvo: unknown): arvo is Record<string, unknown> {
  return typeof arvo === 'object' && arvo !== null && !Array.isArray(arvo)
}

// Päivämäärä muodossa "2026-12-21".
export function onPvm(arvo: unknown): arvo is string {
  return typeof arvo === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(arvo)
}

export function onTunti(arvo: unknown): arvo is Tunti {
  return (
    onOlio(arvo) &&
    typeof arvo.start === 'string' &&
    !Number.isNaN(Date.parse(arvo.start)) &&
    typeof arvo.price === 'number' &&
    Number.isFinite(arvo.price)
  )
}

// Tarkistaa localStoragesta luetun päivän hinnat.
export function onPaivanHinnat(arvo: unknown): arvo is PaivanHinnat {
  if (!onOlio(arvo) || !onPvm(arvo.pvm)) return false
  // Tallennetaan arvo ensin unknown-tyyppiseen muuttujaan, jotta tyyppi pysyy tarkkana.
  const tunnit: unknown = arvo.tunnit
  return Array.isArray(tunnit) && tunnit.length > 0 && tunnit.every(onTunti)
}
