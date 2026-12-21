import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { hintaTeksti } from '../lib/muotoilu.ts'
import { tulkitseSiirto } from '../lib/siirto.ts'
import type { Siirto } from '../types.ts'

type Props = {
  siirto: Siirto | undefined // undefined = ensimmäinen käynnistys
  onTallenna: (siirto: Siirto) => void
  onSulje: () => void
}

// Asetusikkuna. Näytetään vain, kun se on auki (App päättää).
export function Asetukset({ siirto, onTallenna, onSulje }: Props) {
  const ensimmainen = siirto === undefined
  // useRef<HTMLDialogElement>: viittaus DOM-elementtiin, aluksi null.
  const dialogi = useRef<HTMLDialogElement>(null)
  const [teksti, setTeksti] = useState(siirto == null ? '' : hintaTeksti(siirto))
  const [virhe, setVirhe] = useState<string | null>(null)
  const otsikkoId = useId()
  const kenttaId = useId()
  const virheId = useId()
  const ohjeId = useId()

  // Avataan modaalina, jolloin taustaa ei voi käyttää ja Esc toimii.
  useEffect(() => {
    const d = dialogi.current
    if (d && !d.open) d.showModal()
    return () => d?.close()
  }, [])

  // Ensimmäisellä kerralla ohitus tallennetaan, ettei samaa kysytä uudelleen.
  const peruuta = () => (ensimmainen ? onTallenna(null) : onSulje())

  // FormEvent<HTMLFormElement>: lomakkeen lähetystapahtuman tyyppi.
  const laheta = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const tulos = tulkitseSiirto(teksti)
    // tulos.ok erottaa vaihtoehdot: true-haarassa on arvo, false-haarassa virhe.
    if (tulos.ok) onTallenna(tulos.arvo)
    else setVirhe(tulos.virhe)
  }

  return (
    <dialog
      ref={dialogi}
      className="asetukset"
      aria-labelledby={otsikkoId}
      onCancel={(e) => {
        e.preventDefault() // Esc toimii kuten Peruuta/Ohita
        peruuta()
      }}
    >
      <form onSubmit={laheta} noValidate>
        <h2 id={otsikkoId}>Asetukset</h2>
        <label htmlFor={kenttaId} className="kentta-nimi">
          Siirtomaksu<span className="sr-only">, senttiä kilowattitunnilta</span>
        </label>
        <div className="kentta-rivi">
          <input
            id={kenttaId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={teksti}
            onChange={(e) => {
              setTeksti(e.target.value)
              setVirhe(null)
            }}
            aria-invalid={virhe !== null}
            aria-describedby={virhe ? `${virheId} ${ohjeId}` : ohjeId}
          />
          <span className="yksikko" aria-hidden="true">
            senttiä / kWh
          </span>
        </div>
        {virhe && (
          <p id={virheId} className="kentta-virhe" role="alert">
            {virhe}
          </p>
        )}
        <p id={ohjeId} className="ohje">
          Luku löytyy siirtolaskusta. Jos kenttä on tyhjä, näytetään pelkkä sähkön hinta.
        </p>
        <div className="dialogi-painikkeet">
          <button type="submit" className="painike ensisijainen">
            Tallenna
          </button>
          <button type="button" className="painike toissijainen" onClick={peruuta}>
            {ensimmainen ? 'Ohita' : 'Peruuta'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
