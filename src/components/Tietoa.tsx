import { useEffect, useId, useRef } from 'react'

type Props = {
  onSulje: () => void
}

// Tietoa ja tietosuoja -ikkuna. Näytetään vain, kun se on auki (App päättää).
export function Tietoa({ onSulje }: Props) {
  const dialogi = useRef<HTMLDialogElement>(null)
  const otsikko = useRef<HTMLHeadingElement>(null)
  const otsikkoId = useId()

  useEffect(() => {
    const d = dialogi.current
    if (d && !d.open) d.showModal()
    // Kohdistus otsikkoon: muuten selain kohdistaa ensimmäiseen linkkiin, ja
    // ruudunlukija aloittaa lukemisen ikkunan alusta.
    otsikko.current?.focus()
    return () => d?.close()
  }, [])

  return (
    <dialog
      ref={dialogi}
      className="dialogi tietoa"
      aria-labelledby={otsikkoId}
      onCancel={(e) => {
        e.preventDefault() // Esc toimii kuten Sulje
        onSulje()
      }}
    >
      <h2 id={otsikkoId} ref={otsikko} tabIndex={-1}>
        Tietoa ja tietosuoja
      </h2>
      <p>TöpseliSähkö on ilmainen harrasteprojekti. Se ei liity mihinkään sähköyhtiöön.</p>
      <p>
        Hinnat tulevat palvelusta{' '}
        <a href="https://xn--shknhintanyt-gcb8w.org" target="_blank" rel="noopener noreferrer">
          sähkönhintanyt.org
        </a>
        . Ne ovat suuntaa antavia ja sisältävät arvonlisäveron.
      </p>
      <p>
        Siirtomaksu ja hinnat tallentuvat vain tämän laitteen selaimeen. Ne poistuvat, kun
        tyhjennät selaimen tiedot.
      </p>
      <p>Sovelluksessa ei ole kirjautumista, mainoksia eikä seurantaa.</p>
      <p>
        Kun hinnat haetaan, hintapalvelu saa laitteesi IP-osoitteen ja voi käsitellä sitä myös
        EU:n ulkopuolella.
      </p>
      <p>
        Kysyttävää? Ota yhteyttä:{' '}
        <a href="https://jaricode.fi" target="_blank" rel="noopener noreferrer">
          jaricode.fi
        </a>
      </p>
      <div className="dialogi-painikkeet">
        <button type="button" className="painike ensisijainen" onClick={onSulje}>
          Sulje
        </button>
      </div>
    </dialog>
  )
}
