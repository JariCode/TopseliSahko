import { useState } from 'react'
import { Asetukset } from './components/Asetukset.tsx'
import { JaksoLaatikot } from './components/JaksoLaatikot.tsx'
import { NytPaneeli } from './components/NytPaneeli.tsx'
import { PaivaValinta } from './components/PaivaValinta.tsx'
import { Pylvaat } from './components/Pylvaat.tsx'
import { Tietoa } from './components/Tietoa.tsx'
import { TilaViesti } from './components/TilaViesti.tsx'
import { Ylapalkki } from './components/Ylapalkki.tsx'
import { useHinnat } from './hooks/useHinnat.ts'
import { useNyt } from './hooks/useNyt.ts'
import { kuluvanTunninIndeksi, laatikoidenSisalto, vihjeTeksti } from './lib/jaksot.ts'
import { lueSiirto, tallennaSiirto } from './lib/tallennus.ts'
import { hintaTaso, keskihinta } from './lib/taso.ts'
import type { Paiva, Siirto } from './types.ts'

function App() {
  const nyt = useNyt()
  const { tanaan, huomenna, tila, yritaUudelleen } = useHinnat(nyt)

  // Siirto | undefined: undefined = asetusta ei ole vielä koskaan annettu.
  const [siirto, setSiirto] = useState<Siirto | undefined>(() => lueSiirto())
  // Ikkuna avautuu itse, jos asetusta ei löydy muistista.
  const [asetuksetAuki, setAsetuksetAuki] = useState(siirto === undefined)
  const [tietoaAuki, setTietoaAuki] = useState(false)
  const [valinta, setValinta] = useState<Paiva>('today')

  const tallenna = (arvo: Siirto) => {
    tallennaSiirto(arvo)
    setSiirto(arvo)
    setAsetuksetAuki(false)
  }

  const kuluva = tanaan ? kuluvanTunninIndeksi(tanaan, nyt.getTime()) : -1

  // Etusivun sisältö piirretään vain, kun tämän päivän hinnat ja kuluva tunti löytyvät.
  let sisalto = null
  if (tanaan && kuluva >= 0) {
    const tanaanKeskihinta = keskihinta(tanaan)
    const sahko = tanaan[kuluva].price
    const laatikot = laatikoidenSisalto(valinta, tanaan, kuluva, huomenna)
    const kaavionTunnit = valinta === 'today' ? tanaan : huomenna

    sisalto = (
      <>
        <NytPaneeli
          sahko={sahko}
          taso={hintaTaso(sahko, tanaanKeskihinta)}
          siirto={siirto ?? null}
          vihje={vihjeTeksti(tanaan, kuluva, tanaanKeskihinta)}
        />
        <div className="oikea">
          {laatikot && <JaksoLaatikot sisalto={laatikot} />}
          {kaavionTunnit ? (
            <Pylvaat
              // key: päivän vaihtuessa kaavio aloitetaan alusta, jolloin pylväsvalinta nollautuu.
              key={valinta}
              otsikko={valinta === 'today' ? 'Tänään tunneittain' : 'Huomenna tunneittain'}
              tunnit={kaavionTunnit}
              kuluva={valinta === 'today' ? kuluva : -1}
              siirto={siirto ?? null}
            />
          ) : (
            <p className="huomenna-puuttuu">Huomisen hinnat tulevat noin klo 14.15</p>
          )}
        </div>
      </>
    )
  } else {
    // Hinnat on, mutta kuluvaa tuntia ei löydy: näytetään virhe.
    sisalto = <TilaViesti tila={tila === 'haetaan' ? 'haetaan' : 'virhe'} onYrita={yritaUudelleen} />
  }

  return (
    <div className="sovellus">
      <Ylapalkki nyt={nyt} />
      <main className="sisalto">
        {sisalto}
        <div className="ohjaimet">
          {tanaan && kuluva >= 0 && <PaivaValinta valinta={valinta} onValitse={setValinta} />}
          <button type="button" className="linkkipainike" onClick={() => setAsetuksetAuki(true)}>
            Asetukset
          </button>
        </div>
        <div className="tietoa-paikka">
          <button type="button" className="linkkipainike" onClick={() => setTietoaAuki(true)}>
            Tietoa ja tietosuoja
          </button>
        </div>
      </main>
      {asetuksetAuki && (
        <Asetukset siirto={siirto} onTallenna={tallenna} onSulje={() => setAsetuksetAuki(false)} />
      )}
      {tietoaAuki && <Tietoa onSulje={() => setTietoaAuki(false)} />}
    </div>
  )
}

export default App
