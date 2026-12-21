// Service worker: sovellus aukeaa myös ilman nettiä.
// Verkko ensin, muisti varalla, joten päivitykset näkyvät heti.
const MUISTI = 'topselisahko-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const muisti = await caches.open(MUISTI)
      const sivu = await fetch('/', { cache: 'no-store' })
      if (!sivu.ok) throw new Error('Etusivua ei saatu')
      const html = await sivu.clone().text()
      // Viten tiedostonimet vaihtuvat joka buildissa, joten ne luetaan etusivulta.
      const tiedostot = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((osuma) => osuma[1])
      await muisti.put('/', sivu)
      await muisti.addAll([...new Set(tiedostot), '/favicon.svg'])
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const nimet = await caches.keys()
      await Promise.all(nimet.filter((nimi) => nimi !== MUISTI).map((nimi) => caches.delete(nimi)))
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  // Hintapalvelun hakuihin ei kosketa: hinnat tallentaa sovellus itse.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  event.respondWith(
    (async () => {
      const avain = request.mode === 'navigate' ? '/' : request
      const muisti = await caches.open(MUISTI)
      try {
        const vastaus = await fetch(request)
        if (vastaus.ok) await muisti.put(avain, vastaus.clone())
        return vastaus
      } catch {
        return (await muisti.match(avain)) ?? Response.error()
      }
    })(),
  )
})
