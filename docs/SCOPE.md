# SCOPE.md — Pool Tracker

Full feature scope and roadmap. This is the "what we're building and why" document.

---

## Problem statement

Managing pool chemistry is a recurring, multi-variable balancing act. Test strips give readings; turning those readings into the right dose of the right chemical requires math against pool volume, and it's easy to lose track of trends (e.g. chlorine slowly trending toward zero, which is where algae blooms start). This app captures each test, surfaces trends, and does the dose math automatically.

## Users

Primary: one household, one pool (~25,000 gal, vinyl liner). Single-user, no auth needed. Designed so a second pool or a shared/vacation caretaker could be added later.

---

## v1 — Full scaffold (this repo)

Everything below is scaffolded in the starter repo. Some pieces are functional; some are stubbed with clear TODOs so there's real work left to learn from.

### 1. Test logging
- Form to enter a strip reading: FC, pH, TA, CYA, CH, Total Chlorine, plus date/time and optional notes.
- Saves to localStorage via the storage seam.
- **Status:** functional.

### 2. Test history
- Reverse-chronological table of past tests.
- Each row shows values with in-range / out-of-range coloring.
- Delete a row.
- **Status:** functional.

### 3. Trend charts
- One line chart per parameter over time (Recharts).
- Ideal-range band shaded on the chart.
- **Status:** functional for FC and pH; other parameters are a copy-paste extension exercise (TODO markers in code).

### 4. Dosing calculator
- Inputs: parameter, current reading, target, pool volume (defaults to 25,000).
- Output: amount to add in lbs/oz **and** cups, plus which chemical.
- Handles "raise" chemicals; flags when a reading is already in range.
- **Status:** functional for the core "raise" cases; "lower" cases (e.g. reduce pH with acid) are stubbed as a learning TODO.

### 5. Dashboard
- Grid of status cards, one per parameter, showing latest reading + range flag.
- Pulls the most recent test.
- **Status:** functional.

### 6. Persistence
- `useLocalStorage` hook + `storage.js` seam.
- **Status:** functional.

---

## v2 — Quality-of-life

- **CSV export / import** — get data out (and back in). Natural fit given the owner's analytics background; could feed a Power BI report.
- **Vacation projection** — given current FC, CYA, and a burn-rate estimate, project how many days until FC hits zero. Directly answers "will the pool bloom while I'm in Orlando for 16 days?"
- **Dose history / audit log** — record what was actually added, not just what was measured, to correlate dose → next reading.
- **Reminder nudges** — "last test was 5 days ago."

## v3 — Backend + scale

- **Supabase migration** — replace the internals of `storage.js`; add real persistence across devices. Mirrors the EPIC Database architecture the owner already knows.
- **Multi-pool support** — pool selector; volume + liner type per pool.
- **Strip photo attach** — store the strip image with the reading (Supabase storage).
- **Shared caretaker view** — a read-only + "log a dose" link for a neighbor during vacations.

---

## Explicit non-goals (v1)

- No user accounts / auth.
- No server or API calls.
- No native mobile app (responsive web only).
- Not a substitute for a proper drop-test kit on critical readings — the app says so in the UI.

---

## Data model (v1, localStorage)

```js
// One test record
{
  id: string,            // uuid or timestamp
  date: string,          // ISO datetime
  readings: {
    freeChlorine: number|null,
    pH: number|null,
    totalAlkalinity: number|null,
    cyanuricAcid: number|null,
    calciumHardness: number|null,
    totalChlorine: number|null
  },
  notes: string
}

// App settings
{
  poolVolumeGallons: number   // default 25000
}
```

Stored under two localStorage keys: `pool-tracker:tests` (array) and `pool-tracker:settings` (object).

---

## Success criteria for v1

- Can log a test in under 30 seconds on a phone.
- Dashboard tells me at a glance what's out of range.
- Calculator gives a dose I can act on without doing math.
- Data survives a browser refresh.
- Deploys to GitHub Pages from a `git push`.
