// `import type` tuo vain tyypit; ne katoavat käännöksessä JavaScriptistä.
import type { Paiva, Tunti } from '../types.ts'

const OSOITE = 'https://api.xn--shknhintanyt-gcb8w.org/v1/prices'

// Tyyppivahti (type guard): paluutyyppi `arvo is Record<...>` kertoo
// TypeScriptille, että true-tuloksen jälkeen arvo on olio.
function onOlio(arvo: unknown): arvo is Record<string, unknown> {
  return typeof arvo === 'object' && arvo !== null
}

// Tarkistaa, että yksi taulukon alkio on muodoltaan Tunti.
function onTunti(arvo: unknown): arvo is Tunti {
  return (
    onOlio(arvo) &&
    typeof arvo.start === 'string' &&
    typeof arvo.price === 'number' &&
    Number.isFinite(arvo.price)
  )
}

// `async`-funktio palauttaa aina Promisen. Promise<Tunti[]> tarkoittaa,
// että lopulta saadaan taulukko Tunti-olioita.
export async function haeHinnat(paiva: Paiva): Promise<Tunti[]> {
  const url = `${OSOITE}?zone=FI&day=${paiva}`
  const vastaus = await fetch(url)

  if (!vastaus.ok) {
    throw new Error(`HTTP ${vastaus.status}`)
  }

  // JSON:n sisältöä ei tunneta etukäteen, joten se on `unknown`.
  // Toisin kuin `any`, `unknown` pakottaa tarkistamaan muodon ennen käyttöä.
  const data: unknown = await vastaus.json()

  if (!onOlio(data) || !Array.isArray(data.hours)) {
    throw new Error('Vastauksesta puuttuu hours-taulukko')
  }

  // Array.isArray antaa tyypin unknown[], joten jokainen alkio tarkistetaan.
  const tunnit: unknown[] = data.hours
  if (!tunnit.every(onTunti)) {
    throw new Error('Vastauksessa on virheellinen tunti')
  }

  // every(onTunti) kavensi tyypin: tässä tunnit on jo Tunti[].
  return tunnit
}
