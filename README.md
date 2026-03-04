# Bossuyt Technieker mockup

Mobiele React + Tailwind prototype voor field service management (HVAC/koeling/grootkeuken) in Vlaanderen.

## Stack
- React
- Tailwind CSS
- Leaflet.js
- Mock data (klanten, toestellen, interventies, KPI)

## Starten
1. `npm install`
2. `npm run dev:local` (aanbevolen)
3. Bij "poort in gebruik" of terugkerende opstartfout: `npm run dev:reset`

Gebruik voor lokale tests bij voorkeur `npm run dev:local`.
Die start altijd op `http://127.0.0.1:5173` en faalt meteen als die poort al bezet is.

## 404 troubleshooting
- Krijg je 404 op `localhost:5173`, controleer eerst of Vite effectief op die poort draait.
- Gebruik `npm run dev:local` om argumentfouten te vermijden en een vaste URL te hebben.
- Bij poortconflict: stop de bestaande listener op 5173 en start opnieuw.
- Zie je `Error: Port 5173 is already in use`, dan draait de server meestal al: open `http://127.0.0.1:5173/` in plaats van nog eens te starten.

## Kernfunctionaliteit
- 5-tab navigatie: Vandaag, Week, Kaart, Werkbonnen, KPI
- Hamburger menu: Klanten, Toestellen, Onderdelen, Instellingen, Dispatcher view
- Interventie detail met volledige werkbon-flow
- Statussync over planning, kaart en werkbonnen
- Drag-and-drop herordening in dagplanning en kaart
- Online/offline indicator in header
