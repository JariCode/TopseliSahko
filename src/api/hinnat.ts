// `import type` tuo vain tyypit; ne katoavat käännöksessä JavaScriptistä.
import type { Paiva, PaivanHinnat } from '../types.ts'
import { onOlio, onPvm, onTunti } from '../lib/tarkistus.ts'

const OSOITE = 'https://api.xn--shknhintanyt-gcb8w.org/v1/prices'

// `async`-funktio palauttaa aina Promisen. Promise<PaivanHinnat> tarkoittaa,
// että lopulta saadaan päivämäärä ja sen tunnit. Huomiselle tunnit voi olla tyhjä.
export async function haeHinnat(paiva: Paiva): Promise<PaivanHinnat> {
  const vastaus = await fetch(`${OSOITE}?zone=FI&day=${paiva}`)
  if (!vastaus.ok) {
    throw new Error(`HTTP ${vastaus.status}`)
  }

  // JSON:n sisältöä ei tunneta etukäteen, joten se on `unknown`.
  // Toisin kuin `any`, `unknown` pakottaa tarkistamaan muodon ennen käyttöä.
  const data: unknown = await vastaus.json()

  if (!onOlio(data) || !onPvm(data.date) || !Array.isArray(data.hours)) {
    throw new Error('Vastaus on väärän muotoinen')
  }

  const tunnit: unknown[] = data.hours
  if (!tunnit.every(onTunti)) {
    throw new Error('Vastauksessa on virheellinen tunti')
  }

  // every(onTunti) kavensi tyypin: tässä tunnit on jo Tunti[].
  return { pvm: data.date, tunnit }
}
