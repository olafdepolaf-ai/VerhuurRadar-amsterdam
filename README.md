# VerhuurRadar Amsterdam

Zoek op adres of locatie en zie direct welke vakantieverhuurvergunningen er actief zijn in de buurt. Data komt rechtstreeks uit de open datasets van de overheid.

## Wat het doet

- Zoek op adres of gebruik je GPS-locatie
- Zie actieve en historische vergunningen (2021–heden) op een interactieve kaart
- Klik door naar de officiële vergunningspagina per adres
- Verplaats de kaart en zoek in een nieuw gebied met één klik

## Lokaal draaien

Node.js 18+ vereist.

```bash
npm install
# Maak .env aan met je Firebase-configuratie
npm run dev
```

De kaart gebruikt standaard OpenStreetMap-tegels volgens hun [gebruiksvoorwaarden voor kaarttegels](https://operations.osmfoundation.org/policies/tiles/). Wil je de CARTO Voyager-kaart gebruiken, voeg dan `VITE_CARTO_BASEMAP_API_KEY` toe aan je lokale `.env` en aan de omgevingsvariabelen van je hosting. Vraag daarvoor een [CARTO Basemaps-key](https://carto.com/basemaps/apikey/) aan. Herstart de ontwikkelserver na het aanpassen van `.env` en bouw de website opnieuw na een wijziging in de hostingomgeving.

## Tech

React · TypeScript · Vite · Tailwind CSS · Leaflet · Firebase · Vercel

## Data

Vergunningsdata via [repository.overheid.nl](https://repository.overheid.nl/sru).
Adreszoekfunctie via [PDOK Locatieserver](https://api.pdok.nl).

De staafgrafiek gebruikt vaste maandtotalen tot en met mei 2026 uit `data/trendData.ts`. Bij het openen van de homepage haalt de app vanaf die laatste opgeslagen maand alle maandtotalen tot en met de huidige maand op via de SRU-bron. De laatste opgeslagen maand wordt opnieuw opgehaald omdat de telling nog onvolledig kan zijn. Opgehaalde maandtotalen worden 24 uur in de browser bewaard; een mislukte aanvraag verschijnt niet als nul in de grafiek.

## Inspiratie

Visueel geïnspireerd op:
- [NYC Transit Time Cartogram](https://castrio.me/nyc/) door Anthony Castrio
- [NYCtransittime.com](https://nyctransittime.com)

## License

MIT — zie [LICENSE](./LICENSE) voor de volledige tekst.

---

Gemaakt door [Olaf Lemmers](https://www.linkedin.com/in/olaflemmers/)
