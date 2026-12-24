// Yksi tunti hintatiedoissa.
// `type` antaa nimen olion muodolle: start on merkkijono, price numero.
export type Tunti = {
  start: string // aikaleima UTC-ajassa, esim. "2026-12-21T13:00:00Z"
  price: number // snt/kWh, sisältää alv:n, voi olla negatiivinen
}

// Union-tyyppi: Paiva voi olla vain jompikumpi näistä kahdesta merkkijonosta.
export type Paiva = 'today' | 'tomorrow'

// Hintataso. Samat sanat näytetään myös ruudulla.
export type Taso = 'halpaa' | 'kohtuullista' | 'kallista'

// Yhden päivän hinnat ja päivämäärä muodossa "2026-12-21".
export type PaivanHinnat = {
  pvm: string
  tunnit: Tunti[]
}

// Peräkkäisten tuntien jakso, esim. klo 22–24. Yhden tunnin jaksossa
// ensimmainen ja viimeinen ovat sama tunti, esim. klo 23–24.
export type Jakso = {
  ensimmainen: Tunti
  viimeinen: Tunti
  taso: Taso // sama kuin jakson pylväiden väri
}

export type Jaksot = {
  halvin: Jakso
  kallein: Jakso
}

// Mitä halvin/kallein-laatikoiden paikalla näytetään.
// `tyyppi`-kenttä kertoo vaihtoehdon, ja TypeScript tietää sen perusteella muut kentät.
export type LaatikkoSisalto =
  | { tyyppi: 'jaksot'; huomenna: boolean; jaksot: Jaksot }
  | { tyyppi: 'halpaa'; huomenna: boolean } // kaikki näytettävät tunnit ovat halpoja
  | { tyyppi: 'viimeinen'; huomisenHinnat: boolean }

// Kellonaika osina Suomen ajassa.
export type HelsinginAika = {
  vuosi: number
  kuukausi: number // 1–12
  paiva: number // 1–31
  tunti: number // 0–23
  minuutti: number
  viikonpaiva: number // 0 = sunnuntai, 1 = maanantai ...
}

// Siirtomaksu senttiä/kWh. null = käyttäjä ei halua siirtomaksua mukaan.
export type Siirto = number | null

// Tämän päivän hintojen hakutila.
export type HakuTila = 'haetaan' | 'valmis' | 'virhe'
