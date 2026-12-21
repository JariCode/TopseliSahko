import type { PaivanHinnat, Siirto } from '../types.ts'
import { onSallittuSiirto } from './siirto.ts'
import { onOlio, onPaivanHinnat } from './tarkistus.ts'

const SIIRTO_AVAIN = 'topselisahko.siirto'
const HINNAT_AVAIN = 'topselisahko.hinnat'

// Luettu JSON voi olla mitä tahansa, joten paluutyyppi on unknown.
function lue(avain: string): unknown {
  try {
    const teksti = localStorage.getItem(avain)
    return teksti === null ? undefined : JSON.parse(teksti)
  } catch {
    return undefined // muisti estetty tai sisältö ei ole JSONia
  }
}

function kirjoita(avain: string, arvo: unknown): void {
  try {
    localStorage.setItem(avain, JSON.stringify(arvo))
  } catch {
    // Muisti täynnä tai estetty: sovellus toimii silti, tieto vain ei säily.
  }
}

// undefined = asetusta ei ole koskaan tallennettu (kysytään käynnistyksessä).
export function lueSiirto(): Siirto | undefined {
  const data = lue(SIIRTO_AVAIN)
  if (!onOlio(data)) return undefined
  const siirto = data.siirto
  if (siirto === null || onSallittuSiirto(siirto)) return siirto
  return undefined
}

export function tallennaSiirto(siirto: Siirto): void {
  kirjoita(SIIRTO_AVAIN, { siirto })
}

// Palauttaa vain kelvolliset hinnat, joiden päivämäärä on sallittujen joukossa.
export function lueHinnat(sallitutPvm: string[]): PaivanHinnat[] {
  const data = lue(HINNAT_AVAIN)
  if (!Array.isArray(data)) return []
  // filter tyyppivahdilla muuttaa tyypin: tuloksena PaivanHinnat[].
  const lista: unknown[] = data
  return lista.filter(onPaivanHinnat).filter((h) => sallitutPvm.includes(h.pvm))
}

export function tallennaHinnat(hinnat: PaivanHinnat[]): void {
  kirjoita(HINNAT_AVAIN, hinnat)
}
