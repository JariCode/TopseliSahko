import type { HelsinginAika } from '../types.ts'

export const TUNTI_MS = 60 * 60 * 1000

// Muotoilija, joka antaa ajan osat aina Suomen ajassa.
// hourCycle 'h23' varmistaa, että keskiyö on 0 eikä 24.
const osat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Helsinki',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
})

const PITKAT = ['Sunnuntai', 'Maanantai', 'Tiistai', 'Keskiviikko', 'Torstai', 'Perjantai', 'Lauantai']
const LYHYET = ['Su', 'Ma', 'Ti', 'Ke', 'To', 'Pe', 'La']

export function helsinginAika(hetki: Date): HelsinginAika {
  const lista = osat.formatToParts(hetki)
  // Intl.DateTimeFormatPartTypes on valmis union-tyyppi: 'year' | 'month' | ...
  const luku = (tyyppi: Intl.DateTimeFormatPartTypes): number =>
    Number(lista.find((osa) => osa.type === tyyppi)?.value)

  const vuosi = luku('year')
  const kuukausi = luku('month')
  const paiva = luku('day')
  return {
    vuosi,
    kuukausi,
    paiva,
    tunti: luku('hour'),
    minuutti: luku('minute'),
    // Viikonpäivä lasketaan päivämäärästä, joten aikavyöhyke ei sotke sitä.
    viikonpaiva: new Date(Date.UTC(vuosi, kuukausi - 1, paiva)).getUTCDay(),
  }
}

const kaksi = (n: number): string => String(n).padStart(2, '0')

// "2026-12-21"
export function pvmAvain(aika: HelsinginAika): string {
  return `${aika.vuosi}-${kaksi(aika.kuukausi)}-${kaksi(aika.paiva)}`
}

// "2026-12-21" -> "2026-12-22". Date.UTC hoitaa kuun ja vuoden vaihteet.
export function seuraavaPvm(pvm: string): string {
  const [v, k, p] = pvm.split('-').map(Number)
  return new Date(Date.UTC(v, k - 1, p + 1)).toISOString().slice(0, 10)
}

// "Maanantai 21.12. kello 15.10" tai lyhyesti "Ma 21.12. klo 15.10"
export function paivaysTeksti(aika: HelsinginAika, lyhyt: boolean): string {
  const nimi = (lyhyt ? LYHYET : PITKAT)[aika.viikonpaiva]
  const kello = lyhyt ? 'klo' : 'kello'
  return `${nimi} ${aika.paiva}.${aika.kuukausi}. ${kello} ${aika.tunti}.${kaksi(aika.minuutti)}`
}

// Tunnin alkamistunti Suomen ajassa, esim. 22.
export function tuntiNumero(aikaleima: string): number {
  return helsinginAika(new Date(aikaleima)).tunti
}

// Pylväiden alle näytettävät kellonajat 0, 3, 6 ... 21. Muille tunneille null.
// Syksyn kellojen siirrossa sama tunti on kahdesti: luku näytetään vain ensimmäisellä.
export function pylvaidenKellonajat(aikaleimat: string[]): (number | null)[] {
  const naytetyt = new Set<number>()
  return aikaleimat.map((aikaleima) => {
    const tunti = tuntiNumero(aikaleima)
    if (tunti % 3 !== 0 || naytetyt.has(tunti)) return null
    naytetyt.add(tunti)
    return tunti
  })
}

// Tunnin päättymistunti. Keskiyö näytetään 24:nä, esim. "klo 22–24".
export function loppuTunti(aikaleima: string): number {
  const tunti = helsinginAika(new Date(Date.parse(aikaleima) + TUNTI_MS)).tunti
  return tunti === 0 ? 24 : tunti
}
