# FIFA 2026 World Cup Stadiums

Interaktivni projekt iz kolegija Vizualizacija podataka na temu stadiona Svjetskog prvenstva u nogometu 2026. Aplikacija prikazuje stadione domacine u Kanadi, SAD-u i Meksiku kroz kartu, filtre, KPI kartice i vise grafova izradenih u JavaScriptu uz D3 i Leaflet.

## Tema projekta

Projekt analizira stadione koji ce ugostiti utakmice FIFA World Cup 2026 i omogucuje pregled:

- lokacija stadiona na karti
- broja utakmica po stadionu
- raspodjele stadiona po drzavama
- odnosa kapaciteta i broja utakmica
- raspodjele utakmica po fazama natjecanja
- godine izgradnje stadiona
- domacih klubova koji koriste stadion

## Glavne funkcionalnosti

- interaktivna karta sa stadionima i hover tooltipom
- velicina markera prema kapacitetu stadiona
- boja markera prema drzavi
- hover prikaz slike i osnovnih informacija o stadionu
- desni sidebar s filterima
- filter po drzavama
- filter po kapacitetu
- filter po broju utakmica
- reset filtera
- legenda boja po drzavama
- KPI kartice:
  - ukupno stadiona
  - ukupno utakmica
  - prosjecni kapacitet
- pie chart: broj stadiona po drzavi
- bar chart: broj utakmica po stadionu
- scatter plot: broj utakmica vs kapacitet
- stacked bar chart: broj utakmica po fazama i stadionu
- vertical timeline: godina izgradnje stadiona

## Koristene tehnologije

- `HTML5`
- `CSS3`
- `JavaScript`
- `D3.js`
- `Leaflet`
- `OpenStreetMap`

## Struktura projekta

```text
vp_projekt/
├── assets/
│   ├── icons/
│   └── images/
├── data/
│   └── stadiums.json
├── libs/
│   ├── d3.min.js
│   └── leaflet/
│       ├── leaflet.css
│       └── leaflet.js
├── src/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── charts.js
│       ├── main.js
│       ├── map.js
│       └── utils.js
├── index.html
└── README.md
```

## Podaci

Glavni dataset nalazi se u datoteci `data/stadiums.json`.

Za svaki stadion trenutno su ukljucena polja:

- `id`
- `stadium`
- `fifaVenueName`
- `city`
- `region`
- `country`
- `hostCity`
- `yearBuilt`
- `homeTeams`
- `imagePath`
- `capacity`
- `latitude`
- `longitude`
- `matchCount`
- `totalMatches`
- `stageMatches`

## Pokretanje projekta

Projekt je staticka web aplikacija i treba ga pokrenuti preko lokalnog servera.

Primjer s Pythonom:

```bash
python -m http.server 8001
```

Nakon toga otvoriti:

```text
http://localhost:8001
```

## Vizualizacije u aplikaciji

### 1. Karta stadiona

Prikazuje sve stadione domacine na karti Sjeverne Amerike. Markeri su obojeni po drzavama i skalirani prema kapacitetu stadiona.

### 2. Legend

Legenda objasnjava koje boje predstavljaju Kanadu, SAD i Meksiko.

### 3. Overview

KPI kartice daju sazeti pregled osnovnih pokazatelja nakon primjene filtera.

### 4. Matches by Stadium

Horizontalni bar chart s brojem utakmica po stadionu.

### 5. Stadiums by Country

Pie chart koji prikazuje broj stadiona po drzavama i njihov postotni udio.

### 6. Matches vs Capacity

Scatter plot koji prikazuje odnos kapaciteta stadiona i ukupnog broja utakmica.

### 7. Matches by Stage and Stadium

Stacked bar chart koji prikazuje raspodjelu utakmica po fazama natjecanja za svaki stadion.

### 8. Stadium Timeline by Year Built

Okomita vremenska linija koja prikazuje godinu izgradnje svakog stadiona.