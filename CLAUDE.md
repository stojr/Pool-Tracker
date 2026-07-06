# CLAUDE.md — Pool Tracker

Project context for Claude Code (and future you). Read this first when picking the project back up.

## What this is

A personal pool water-chemistry tracker: log test-strip readings, chart trends, calculate chemical doses. Built as a **learning project** for React + Vite + GitHub + Claude Code workflows. The owner is an analytics/BI leader (strong on data modeling and Power BI, newer to React/JS) extending into front-end development.

## Stack

- **Vite + React** (JSX, function components, hooks — no class components)
- **localStorage** for persistence (v1). Data access is isolated in `src/lib/storage.js` so it can be swapped for **Supabase** later without touching components.
- **Recharts** for trend charts (already a familiar library from prior projects).
- **Plain CSS** in `src/index.css` with CSS variables — no Tailwind, to keep the learning surface small.
- Deploys to **GitHub Pages** via `gh-pages` branch or the workflow in `.github/workflows/deploy.yml`.

## Architecture principles (keep these intact)

1. **Pure logic lives in `src/lib/chemistry.js`** — no React imports. All dose math and range checks are pure functions that take numbers and return numbers/objects. This makes them testable and keeps components dumb. When adding a new chemical or formula, put the math here.
2. **Config-driven UI** — target ranges, ideal bands, and dose rates live in `src/data/parameters.js` as data, not hardcoded in components. To add a parameter, edit that file; the UI adapts.
3. **The storage layer is a seam.** `src/lib/storage.js` exposes `getTests() / saveTest() / deleteTest()`. Today they read/write localStorage. The Supabase migration replaces the *insides* of these functions only.
4. **Components stay presentational where possible.** State lives high (in `App.jsx` or a hook); components receive props and raise events.

## Key files

| File | Role |
|------|------|
| `src/lib/chemistry.js` | Dose math + range logic. Pure functions. The heart of the app. |
| `src/data/parameters.js` | Per-chemical config: label, unit, ideal range, dose rate, chemical used to correct it. |
| `src/hooks/useLocalStorage.js` | Custom hook: state synced to localStorage. |
| `src/lib/storage.js` | Data-access seam (localStorage now, Supabase later). |
| `src/components/DosingCalculator.jsx` | Current reading + target + volume → dose in lbs/oz and cups. |
| `src/App.jsx` | Layout, tab state, wires data + components. |

## Domain knowledge (the chemistry)

Pool volume for this owner: **~25,000 gallons** (default in the app; user-editable).

Ideal ranges:
- Free Chlorine (FC): **1–4 ppm**
- pH: **7.4–7.6**
- Total Alkalinity (TA): **80–120 ppm**
- Cyanuric Acid (CYA / stabilizer): **30–50 ppm**
- Calcium Hardness (CH): **200–400 ppm**
- Total Chlorine: should equal FC (a gap = chloramines)

Standard dose rates (per 10,000 gallons) — see `parameters.js` for the machine-readable version:
- **Chlor Brite (cal-hypo, ~65% avail):** ~11 oz raises FC ~6.8 ppm (shock); ~3 oz for routine.
- **Baking soda / Alkalinity Up:** ~1.5 lbs raises TA ~10 ppm.
- **Stabilizer (CYA):** ~13 oz (~0.8 lb) raises CYA ~5 ppm.
- **Soda ash:** small doses raise pH; easy to overshoot.
- **Calcium hardness increaser:** ~1.25 lbs raises CH ~10 ppm.

Cup conversions (approximate, vary by product density):
- Stabilizer ≈ 0.8 lb/cup
- Chlor Brite (cal-hypo) ≈ 8 oz/cup
- Soda ash ≈ 0.5 lb/cup
- Baking soda ≈ 0.5 lb/cup

**Important:** dose math is an estimate. The app always shows a "verify against label" note. Never remove that.

**Calibration note:** dose rates in `parameters.js` were sanity-checked against
this pool's real results. Two things to know: (1) raising **calcium hardness**
from near-zero genuinely needs large amounts — ~78 lb to reach 250 ppm in 25k
gal — so the calculator's big number there is correct, not a bug. Add in stages.
(2) Alkalinity runs slightly high vs. observed (calculator ~9 lb vs. ~7 lb used);
erring high is safe since you retest and re-dose. Don't "fix" these to look
smaller without real data.

## Conventions

- Function components + hooks only.
- One component per file, named same as the file.
- Keep `chemistry.js` free of React and of `parameters.js` imports where practical — pass config in as arguments so functions stay pure and testable.
- Comments explain *why*, not *what*, and lean teaching-oriented (this is a learning repo).

## Roadmap (see docs/SCOPE.md for detail)

- **v1 (this scaffold):** log tests, history table, trend charts, dosing calculator, dashboard with range flags, localStorage.
- **v2:** CSV export/import, "vacation mode" projection (will FC hit zero before I'm back?), reminders.
  - NOTE: the projection MATH already exists in `chemistry.js` as
    `estimateBurnRate()` and `projectChlorine()` (both tested). The UI is the
    open piece — see `docs/EXERCISE_VACATION.md`, which walks through building
    the `VacationPlanner` component. This is the owner's designated first
    hands-on feature; if asked to help, guide rather than fully write it.
- **v3:** Supabase backend, multi-pool support, photo attach of the strip.

## Guardrails

- This app gives dosing *estimates* for a personal pool. Keep the label-verification disclaimer visible in the calculator UI.
- Do not add auth, analytics, or external calls in v1 — it's a static localStorage app.
