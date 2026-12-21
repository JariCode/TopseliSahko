import { useEffect, useState } from 'react'

// Palauttaa nykyhetken. Päivittyy minuutin vaihtuessa ja kun välilehti palaa näkyviin.
export function useNyt(): Date {
  // useState(() => ...) laskee alkuarvon vain kerran.
  const [nyt, setNyt] = useState(() => new Date())

  useEffect(() => {
    // window.setTimeout palauttaa numeron; `number | undefined` = ajastinta ei ehkä ole.
    let ajastin: number | undefined

    const ajasta = () => {
      const seuraavaanMinuuttiin = 60_000 - (Date.now() % 60_000)
      ajastin = window.setTimeout(() => {
        setNyt(new Date())
        ajasta()
      }, seuraavaanMinuuttiin + 50)
    }

    const naytolle = () => {
      if (document.visibilityState !== 'visible') return
      window.clearTimeout(ajastin)
      setNyt(new Date())
      ajasta()
    }

    ajasta()
    document.addEventListener('visibilitychange', naytolle)
    return () => {
      window.clearTimeout(ajastin)
      document.removeEventListener('visibilitychange', naytolle)
    }
  }, [])

  return nyt
}
