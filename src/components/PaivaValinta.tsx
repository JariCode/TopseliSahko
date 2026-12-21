import type { Paiva } from '../types.ts'

type Props = {
  valinta: Paiva
  // Funktion tyyppi: ottaa Paivan eikä palauta mitään (void).
  onValitse: (paiva: Paiva) => void
}

const VAIHTOEHDOT: { paiva: Paiva; nimi: string }[] = [
  { paiva: 'today', nimi: 'Tänään' },
  { paiva: 'tomorrow', nimi: 'Huomenna' },
]

export function PaivaValinta({ valinta, onValitse }: Props) {
  return (
    <div className="valinta" role="group" aria-label="Näytettävä päivä">
      {VAIHTOEHDOT.map((v) => (
        <button
          key={v.paiva}
          type="button"
          aria-pressed={valinta === v.paiva}
          onClick={() => onValitse(v.paiva)}
        >
          {v.nimi}
        </button>
      ))}
    </div>
  )
}
