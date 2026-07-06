# Pool Tracker

A personal pool water-chemistry tracker. Log test-strip readings, see trends over time, and get dosing recommendations calculated for your pool's volume.

Built as a learning project: **Vite + React + localStorage**, deployable to **GitHub Pages**. No backend required to start; the data layer is isolated so it can be swapped for Supabase later without touching the UI.

---

## What it does

- **Log tests** — record Free Chlorine, pH, Total Alkalinity, Cyanuric Acid (CYA), Calcium Hardness, and Total Chlorine from each strip.
- **See trends** — a chart per parameter shows whether a reading is drifting toward trouble (e.g. chlorine trending to zero).
- **Get dosing** — the calculator takes a current reading + target + your pool volume and returns how much of each chemical to add, in both pounds/ounces and cups.
- **Stay in range** — each parameter has an ideal band; readings out of range are flagged.

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server (opens http://localhost:5173)
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

Requires **Node.js 18+**. Check with `node -v`.

---

## Deploying to GitHub Pages

1. Create a new repo on GitHub (e.g. `pool-tracker`).
2. In `vite.config.js`, set `base` to your repo name: `base: '/pool-tracker/'`.
3. Push this code to the repo.
4. Run `npm run build` — output lands in `dist/`.
5. Either:
   - **Manual:** push the `dist/` folder to a `gh-pages` branch, or
   - **Automated:** use the included `.github/workflows/deploy.yml` (see `docs/DEPLOYMENT.md`).
6. In repo Settings → Pages, set source to the `gh-pages` branch.

Full walkthrough in `docs/DEPLOYMENT.md`.

---

## Project structure

```
pool-tracker/
├── index.html              # Vite entry point
├── vite.config.js          # Build config (set `base` for GitHub Pages)
├── package.json
├── src/
│   ├── main.jsx            # React root
│   ├── App.jsx             # Top-level layout + tab routing
│   ├── components/
│   │   ├── TestLogForm.jsx     # Enter a new strip reading
│   │   ├── TestHistory.jsx     # Table of past tests
│   │   ├── TrendChart.jsx      # Per-parameter trend line
│   │   ├── DosingCalculator.jsx# Current → target → dose
│   │   ├── StatusCard.jsx      # One parameter's current value + range flag
│   │   └── Dashboard.jsx       # Grid of StatusCards
│   ├── hooks/
│   │   └── useLocalStorage.js  # Persist state to localStorage
│   ├── lib/
│   │   ├── chemistry.js        # Dose math + range logic (pure functions)
│   │   └── storage.js          # Data layer (swap here for Supabase later)
│   └── data/
│       └── parameters.js       # Target ranges + dose rates per chemical
└── docs/
    ├── SCOPE.md            # Full feature scope + roadmap
    ├── DEPLOYMENT.md       # GitHub Pages steps
    └── LEARNING.md         # React concepts this repo teaches, in order
```

---

## Learning path

This repo is deliberately structured to teach React fundamentals in a sensible order. See `docs/LEARNING.md` for a guided tour, but the short version:

1. **`lib/chemistry.js`** — pure JavaScript functions, no React. Start here; it's just math and it's fully testable.
2. **`data/parameters.js`** — a config object. See how data drives the UI.
3. **`hooks/useLocalStorage.js`** — your first custom hook. State that persists.
4. **`components/DosingCalculator.jsx`** — controlled inputs + live-calculated output. The core React loop.
5. **`components/`** (rest) — composition, props, lists, conditional rendering.
6. **`App.jsx`** — how it all wires together.

---

## Disclaimer

Dose calculations are estimates based on standard industry rates and your entered pool volume. Always verify against the product label before adding chemicals, and confirm critical readings with a drop-based test kit (e.g. Taylor K-2006) for anything beyond routine maintenance.
