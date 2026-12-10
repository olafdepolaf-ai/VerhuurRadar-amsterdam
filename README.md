# VerhuurBuur Amsterdam

[English](#english) · [Nederlands](#nederlands)

## English

VerhuurBuur means roughly “Rental Neighbour”: *verhuur* is Dutch for rental and *buur* means neighbour. It is an experiment in making public data useful for residents. Short-term rentals through platforms such as Airbnb raise concerns about nuisance and the possible effect on neighbourhood liveability. The app lets you explore where Amsterdam has granted holiday rental permits near an address or your location. A permit does **not** show whether a home was actually rented out or whether nuisance occurred.

**[Open the app in English](https://verhuur-radar-amsterdam.vercel.app/?lang=en)** · [Open in Dutch](https://verhuur-radar-amsterdam.vercel.app/?lang=nl)

### What it does

- Search by address, postcode or current location.
- Explore active and historical permits from 2021 onwards on a map.
- Open the official Dutch publication for each permit.
- Move the map and search the new area.
- See monthly permit counts and background information about the data.

### Run locally

Node.js 18+ is required.

```bash
npm install
npm run dev
```

Add your Firebase configuration to a local `.env` if you use Firebase features. The map uses OpenStreetMap tiles by default, subject to the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). To use the CARTO Voyager basemap, add `VITE_CARTO_BASEMAP_API_KEY` to your local `.env` and hosting environment, then restart the development server or rebuild the deployed app.

### Technology and data

React · TypeScript · Vite · Tailwind CSS · Leaflet · Firebase · Vercel.

Permit data comes from [repository.overheid.nl](https://repository.overheid.nl/sru); address search uses [PDOK Locatieserver](https://api.pdok.nl). The monthly chart stores historical counts through May 2026 in `data/trendData.ts` and retrieves later months from the SRU source. Retrieved counts are cached in the browser for 24 hours. An unsuccessful request is not shown as a zero count.

The visual design was inspired by [NYC Transit Time Cartogram](https://castrio.me/nyc/) by Anthony Castrio and [NYCtransittime.com](https://nyctransittime.com).

MIT licensed; see [LICENSE](./LICENSE). Built by [Olaf Lemmers](https://www.linkedin.com/in/olaflemmers/).

## Nederlands

**[Open de app in het Nederlands](https://verhuur-radar-amsterdam.vercel.app/?lang=nl)** · [Bekijk de Engelse versie](https://verhuur-radar-amsterdam.vercel.app/?lang=en)

VerhuurBuur is een experiment om openbare overheidsdata bruikbaar te maken voor bewoners. Tijdelijke verhuur via platforms zoals Airbnb roept vragen op over overlast en de mogelijke invloed op de leefbaarheid van buurten. Zoek op adres of locatie en bekijk waar Amsterdam vakantieverhuurvergunningen heeft verleend. Een vergunning bewijst **niet** dat een woning daadwerkelijk is verhuurd of dat er overlast was.

### Wat het doet

- Zoek op adres of gebruik je GPS-locatie
- Zie actieve en historische vergunningen (2021–heden) op een interactieve kaart
- Klik door naar de officiële vergunningspagina per adres
- Verplaats de kaart en zoek in een nieuw gebied met één klik

### Lokaal draaien

Node.js 18+ vereist.

```bash
npm install
# Maak .env aan met je Firebase-configuratie
npm run dev
```

De kaart gebruikt standaard OpenStreetMap-tegels volgens hun [gebruiksvoorwaarden voor kaarttegels](https://operations.osmfoundation.org/policies/tiles/). Wil je de CARTO Voyager-kaart gebruiken, voeg dan `VITE_CARTO_BASEMAP_API_KEY` toe aan je lokale `.env` en aan de omgevingsvariabelen van je hosting. Vraag daarvoor een [CARTO Basemaps-key](https://carto.com/basemaps/apikey/) aan. Herstart de ontwikkelserver na het aanpassen van `.env` en bouw de website opnieuw na een wijziging in de hostingomgeving.

### Tech

React · TypeScript · Vite · Tailwind CSS · Leaflet · Firebase · Vercel

### Data

Vergunningsdata via [repository.overheid.nl](https://repository.overheid.nl/sru).
Adreszoekfunctie via [PDOK Locatieserver](https://api.pdok.nl).

De staafgrafiek gebruikt vaste maandtotalen tot en met mei 2026 uit `data/trendData.ts`. Bij het openen van de homepage haalt de app vanaf die laatste opgeslagen maand alle maandtotalen tot en met de huidige maand op via de SRU-bron. De laatste opgeslagen maand wordt opnieuw opgehaald omdat de telling nog onvolledig kan zijn. Opgehaalde maandtotalen worden 24 uur in de browser bewaard; een mislukte aanvraag verschijnt niet als nul in de grafiek.

### Inspiratie

Visueel geïnspireerd op:
- [NYC Transit Time Cartogram](https://castrio.me/nyc/) door Anthony Castrio
- [NYCtransittime.com](https://nyctransittime.com)

### License

MIT — zie [LICENSE](./LICENSE) voor de volledige tekst.

---

Gemaakt door [Olaf Lemmers](https://www.linkedin.com/in/olaflemmers/)
