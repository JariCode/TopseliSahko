import { useEffect, useState } from 'react'
import { haeHinnat } from '../api/hinnat.ts'
import type { Paiva, Tunti } from '../types.ts'

// Komponentin propsien tyyppi: mitä vanhempi antaa tälle komponentille.
type Props = {
  paiva: Paiva
}

// Haun tila "discriminated union" -tyyppinä: `tila`-kenttä kertoo,
// mitkä muut kentät ovat olemassa. Esim. `tunnit` on vain kun tila on 'ok'.
type Tila =
  | { tila: 'haetaan' }
  | { tila: 'ok'; tunnit: Tunti[] }
  | { tila: 'virhe'; viesti: string }

const OTSIKOT: Record<Paiva, string> = {
  today: 'Tänään',
  tomorrow: 'Huomenna',
}

// Kellonaika aina Suomen ajassa riippumatta selaimen asetuksista.
const kello = new Intl.DateTimeFormat('fi-FI', {
  timeZone: 'Europe/Helsinki',
  hour: '2-digit',
  minute: '2-digit',
})

// Yksi desimaali ja pilkku (fi-FI käyttää pilkkua desimaalierottimena).
const hinta = new Intl.NumberFormat('fi-FI', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

// Propsit puretaan suoraan parametrissa; `: Props` antaa niille tyypin.
export function Hinnat({ paiva }: Props) {
  // useState<Tila> kertoo, minkä tyyppistä tilaa tässä säilytetään.
  const [tila, setTila] = useState<Tila>({ tila: 'haetaan' })

  useEffect(() => {
    // Estää vanhan haun tuloksen päivittämästä tilaa, jos komponentti poistuu.
    let peruttu = false

    haeHinnat(paiva)
      .then((tunnit) => {
        if (!peruttu) setTila({ tila: 'ok', tunnit })
      })
      .catch((virhe: unknown) => {
        // catch saa tyypin unknown, joten tarkistetaan onko se Error.
        const viesti = virhe instanceof Error ? virhe.message : String(virhe)
        if (!peruttu) setTila({ tila: 'virhe', viesti })
      })

    return () => {
      peruttu = true
    }
  }, [paiva])

  return (
    <section>
      <h2>{OTSIKOT[paiva]}</h2>
      {tila.tila === 'haetaan' && <p>Haetaan...</p>}
      {tila.tila === 'virhe' && <p>EI TOIMI: {tila.viesti}</p>}
      {/* Tässä TypeScript tietää, että tila.tunnit on olemassa. */}
      {tila.tila === 'ok' && (
        <>
          <p>TOIMII: {tila.tunnit.length} tuntia</p>
          {tila.tunnit.length === 0 && paiva === 'tomorrow' ? (
            <p>Huomisen hinnat tulevat noin klo 14.15</p>
          ) : (
            <ul>
              {tila.tunnit.map((t) => (
                <li key={t.start}>
                  {kello.format(new Date(t.start))}: {hinta.format(t.price)} snt/kWh
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
