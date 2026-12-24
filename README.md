# TöpseliSähkö

TöpseliSähkö näyttää yhdellä vilkaisulla, onko pörssisähkö nyt halpaa, kohtuullista vai kallista, ja milloin päivän halvin aika on. Selkeä ulkoasu, iso teksti ja värit kertovat tilanteen ilman taulukoiden tutkimista.

## Ominaisuudet

- Sähkön hinta nyt ja hintataso sanana, värinä ja töpselin ilmeenä
- Päivän jäljellä olevien tuntien halvin ja kallein aika
- Tämän päivän ja huomisen tuntihinnat pylväinä
- Tarkka hinta näkyy, kun pylvästä painaa
- Oman siirtomaksun voi lisätä hintaan
- Toimii tietokoneella ja puhelimessa, ja sen voi asentaa sovellukseksi
- Viimeksi haetut hinnat näkyvät myös ilman nettiyhteyttä

## Miten hintataso lasketaan

Hintaa verrataan saman päivän keskihintaan:

- **halpaa:** vähintään 10 % alle päivän keskihinnan tai alle 5 senttiä
- **kallista:** vähintään 10 % yli päivän keskihinnan ja vähintään 8 senttiä, tai yli 20 senttiä
- **kohtuullista:** muut tunnit

Taso lasketaan pelkästä sähkön hinnasta. Siirtomaksu lisätään näytettävään hintaan, mutta se ei vaikuta tasoon.

## Hinnat

Hinnat tulevat sähkönhintanyt.org-palvelun avoimesta rajapinnasta. Ne ovat Suomen pörssisähkön tuntihintoja, sisältävät arvonlisäveron ja ovat suuntaa antavia. Huomisen hinnat julkaistaan yleensä noin klo 14.15.

## Tietosuoja

- Ei kirjautumista, mainoksia eikä kävijäseurantaa
- Siirtomaksu ja hinnat tallentuvat vain käyttäjän omaan selaimeen
- Tiukat turvaotsikot, kuten CSP ja HSTS

## Tekniikat

- React ja TypeScript
- Vite
- PWA (manifest ja service worker)
- Ei taustapalvelinta eikä tietokantaa

## Käynnistys

```bash
npm install
npm run dev
```

Valmis versio julkaisua varten:

```bash
npm run build
```

Julkaistavat tiedostot syntyvät dist-kansioon.

## Tekijä

JariCode. TöpseliSähkö on ilmainen harrasteprojekti, eikä se liity mihinkään sähköyhtiöön.
