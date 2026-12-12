# VerhuurBuur Amsterdam

**[Nederlandstalige README: klik hier](#nederlands)**

## English

VerhuurBuur means roughly “Rental Neighbour”: *verhuur* is Dutch for rental and *buur* means neighbour. It is an experiment in making public data useful for residents. Short-term rentals through platforms such as Airbnb raise concerns about nuisance and the possible effect on neighbourhood liveability. The app lets you explore where Amsterdam has granted holiday rental permits near an address or your location. A permit does **not** show whether a home was actually rented out or whether nuisance occurred.

### Why I built it

I kept hearing about holiday rentals in my neighbourhood and wondered where the permits actually were. The notices are public, and you can get email updates, but I missed a clear view of my area. I made a simple map for desktop and mobile to see what I could do with that open data. I might add alerts for new permits nearby later.

**[Open the app in English](https://verhuur-radar-amsterdam.vercel.app/?lang=en)** · [Open in Dutch](https://verhuur-radar-amsterdam.vercel.app/?lang=nl)

### What it does

- Search by address, postcode or current location.
- Explore permit records from the current and previous five years on a map. Marker colours indicate record year, not confirmed permit validity.
- Open the official Dutch publication for each permit.
- Move the map and search the new area.
- See monthly permit counts and background information about the data.
- Compare full calendar years or consecutive 12-month periods ending on the latest snapshot date. Search the table by part of an area name and switch between counts and figures per 1,000 homes.

### Run locally

Node.js 18+ is required.

```bash
npm install
npm run dev
```

The public permit explorer does not need Firebase credentials. The optional alert feature is currently disabled; add Firebase configuration to a local `.env` only when developing it. The map uses OpenStreetMap tiles by default, subject to the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). To use the CARTO Voyager basemap, add `VITE_CARTO_BASEMAP_API_KEY` to your local `.env` and hosting environment, then restart the development server or rebuild the deployed app.

### Technology and data

React · TypeScript · Vite · Tailwind CSS · Leaflet · Vercel. Firebase is present for the disabled alert feature.

An address is resolved with PDOK, converted to Dutch RD coordinates, then used to query official permit publications through the Vercel SRU proxy. Results are grouped by address and shown on a Leaflet map. The browser caches query results to reduce repeat requests.

Permit data comes from [repository.overheid.nl](https://repository.overheid.nl/sru); address search uses [PDOK Locatieserver](https://api.pdok.nl). The monthly chart stores historical counts through May 2026 in `data/trendData.ts` and retrieves later months from the SRU source. Retrieved counts are cached in the browser for 24 hours. An unsuccessful request is not shown as a zero count. The current-year total counts matching publication records; it is not a count of valid permits or rented homes. The year filters and marker colours also describe record years, not live permit status.

The statistics page uses a checked snapshot in `data/permitStatistics.json`. `scripts/build_statistics.py` assigns SRU publication coordinates to the [City of Amsterdam's current area boundaries](https://api.data.amsterdam.nl/v1/docs/datasets/gebieden.html). The per-1,000-homes view uses [BBGA housing-stock figures](https://onderzoek.amsterdam.nl/dataset/basisbestand-gebieden-amsterdam-bbga). Records without a usable location are excluded from area totals and counted in the page note. See [the statistics plan](./docs/statistics-plan.md) for the definition, refresh command and remaining work.

Run `npm run check` to type-check and build the app. A GitHub Actions workflow runs the same check for new commits.

The visual design was inspired by [NYC Transit Time Cartogram](https://castrio.me/nyc/) by Anthony Castrio and [NYCtransittime.com](https://nyctransittime.com).

MIT licensed; see [LICENSE](./LICENSE). Built by [Olaf Lemmers](https://www.linkedin.com/in/olaflemmers/).

## Nederlands

**[Open de app in het Nederlands](https://verhuur-radar-amsterdam.vercel.app/?lang=nl)** · [Bekijk de Engelse versie](https://verhuur-radar-amsterdam.vercel.app/?lang=en)

VerhuurBuur is een experiment om openbare overheidsdata bruikbaar te maken voor bewoners. Tijdelijke verhuur via platforms zoals Airbnb roept vragen op over overlast en de mogelijke invloed op de leefbaarheid van buurten. Zoek op adres of locatie en bekijk waar Amsterdam vakantieverhuurvergunningen heeft verleend. Een vergunning bewijst **niet** dat een woning daadwerkelijk is verhuurd of dat er overlast was.

### Waarom ik dit maakte

Ik hoorde in mijn buurt steeds vaker over vakantieverhuur en vroeg me af waar de vergunningen eigenlijk zitten. De berichten zijn openbaar en je kunt e-mailupdates krijgen, maar ik miste een overzicht van mijn buurt. Daarom maakte ik een simpele kaart voor desktop en mobiel om met die open data te experimenteren. Misschien voeg ik later meldingen voor nieuwe vergunningen in de buurt toe.

### Wat het doet

- Zoek op adres of gebruik je GPS-locatie
- Zie vergunningsregistraties uit het huidige en de vijf voorgaande jaren op een interactieve kaart; kleuren geven registratiejaren aan, geen bevestigde geldigheid
- Klik door naar de officiële vergunningspagina per adres
- Verplaats de kaart en zoek in een nieuw gebied met één klik
- Vergelijk hele kalenderjaren of opeenvolgende periodes van 12 maanden tot en met de laatste gegevensupdate. Zoek op een deel van een buurt-, wijk-, stadsdeel- of stadsnaam en wissel tussen aantallen en cijfers per 1.000 woningen.

### Lokaal draaien

Node.js 18+ vereist.

```bash
npm install
npm run dev
```

De kaart gebruikt standaard OpenStreetMap-tegels volgens hun [gebruiksvoorwaarden voor kaarttegels](https://operations.osmfoundation.org/policies/tiles/). Wil je de CARTO Voyager-kaart gebruiken, voeg dan `VITE_CARTO_BASEMAP_API_KEY` toe aan je lokale `.env` en aan de omgevingsvariabelen van je hosting. Vraag daarvoor een [CARTO Basemaps-key](https://carto.com/basemaps/apikey/) aan. Herstart de ontwikkelserver na het aanpassen van `.env` en bouw de website opnieuw na een wijziging in de hostingomgeving.

### Tech

React · TypeScript · Vite · Tailwind CSS · Leaflet · Vercel. Firebase is aanwezig voor de uitgeschakelde alertfunctie; voor de publieke kaart is geen Firebase-configuratie nodig.

### Data

Vergunningsdata via [repository.overheid.nl](https://repository.overheid.nl/sru).
Adreszoekfunctie via [PDOK Locatieserver](https://api.pdok.nl). Het adres wordt omgezet naar RD-coördinaten; de app bevraagt officiële publicaties via de Vercel SRU-proxy, groepeert registraties per adres en toont ze op een Leaflet-kaart.

De staafgrafiek gebruikt vaste maandtotalen tot en met mei 2026 uit `data/trendData.ts`. Bij het openen van de homepage haalt de app vanaf die laatste opgeslagen maand alle maandtotalen tot en met de huidige maand op via de SRU-bron. De laatste opgeslagen maand wordt opnieuw opgehaald omdat de telling nog onvolledig kan zijn. Opgehaalde maandtotalen worden 24 uur in de browser bewaard; een mislukte aanvraag verschijnt niet als nul in de grafiek. Het jaartotaal telt overeenkomende publicatieregistraties, geen aantoonbaar geldige vergunningen of daadwerkelijk verhuurde woningen. Ook kleuren en filters zeggen alleen iets over het registratiejaar.

De statistiekenpagina gebruikt een gecontroleerde momentopname in `data/permitStatistics.json`. `scripts/build_statistics.py` koppelt coördinaten uit de publicaties aan de [huidige Amsterdamse gebiedsgrenzen](https://api.data.amsterdam.nl/v1/docs/datasets/gebieden.html). De maat per 1.000 woningen gebruikt de [woningvoorraad uit BBGA](https://onderzoek.amsterdam.nl/dataset/basisbestand-gebieden-amsterdam-bbga). Publicaties zonder bruikbare locatie vallen buiten de wijkcijfers en worden op de pagina apart geteld. Definities, verversen en vervolgstappen staan in [het statistiekenplan](./docs/statistics-plan.md).

Controleer de code met `npm run check`; dezelfde typecheck en build draaien bij nieuwe commits via GitHub Actions.

### Inspiratie

Visueel geïnspireerd op:
- [NYC Transit Time Cartogram](https://castrio.me/nyc/) door Anthony Castrio
- [NYCtransittime.com](https://nyctransittime.com)

### License

MIT — zie [LICENSE](./LICENSE) voor de volledige tekst.

---

Gemaakt door [Olaf Lemmers](https://www.linkedin.com/in/olaflemmers/)
