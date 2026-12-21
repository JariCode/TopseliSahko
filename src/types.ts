// Yksi tunti hintatiedoissa.
// `type` antaa nimen olion muodolle: start on merkkijono, price numero.
export type Tunti = {
  start: string // aikaleima, esim. "2026-12-21T00:00:00+02:00"
  price: number // snt/kWh, sisältää alv:n
}

// Union-tyyppi: Paiva voi olla vain jompikumpi näistä kahdesta merkkijonosta.
export type Paiva = 'today' | 'tomorrow'
