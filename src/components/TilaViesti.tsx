import type { HakuTila } from '../types.ts'

type Props = {
  // Exclude poistaa unionista arvon: tässä tila on vain 'haetaan' tai 'virhe'.
  tila: Exclude<HakuTila, 'valmis'>
  onYrita: () => void
}

export function TilaViesti({ tila, onYrita }: Props) {
  if (tila === 'haetaan') {
    return (
      <div className="tilaviesti" role="status">
        <p>Haetaan hintoja...</p>
      </div>
    )
  }
  return (
    <div className="tilaviesti">
      <p role="alert">Hintoja ei saatu haettua</p>
      <button type="button" className="painike ensisijainen" onClick={onYrita}>
        Yritä uudelleen
      </button>
    </div>
  )
}
