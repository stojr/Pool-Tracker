# EXERCISE_VACATION.md — Your first feature: Vacation Projection

**Goal:** add a "Vacation" tab that answers *"will my chlorine survive N days away?"* — using your real burn rate.

The hard part (the math) is already done and tested in `chemistry.js`. Your job is the fun part: wire tested logic into a UI. This is the most common real-world React task — connecting working functions to a screen.

**Difficulty:** beginner-friendly. Touches 2 files. ~30–45 min.

---

## What already exists (don't rebuild these)

In `src/lib/chemistry.js`:

- **`estimateBurnRate(earlier, later)`** — give it two dated FC readings, get ppm-lost-per-day.
- **`projectChlorine(currentFC, cya, burnRate)`** — returns `{ daysToZero, effectiveBurn, message }`, with a CYA-protection adjustment built in.

Both are pure and tested. You just call them.

---

## Step 1 — Create the component

Create `src/components/VacationPlanner.jsx`. Start with this skeleton and fill the TODOs:

```jsx
import { useState } from 'react';
import { estimateBurnRate, projectChlorine } from '../lib/chemistry';

export default function VacationPlanner({ tests }) {
  const [tripDays, setTripDays] = useState(16); // Orlando default

  // Need at least 2 tests to estimate a burn rate.
  if (!tests || tests.length < 2) {
    return (
      <div className="card">
        <h2>Vacation Planner</h2>
        <p className="muted">Log at least two tests so I can estimate a burn rate.</p>
      </div>
    );
  }

  // Sorted newest-first coming in; grab the two most recent WITH an FC value.
  const withFC = tests.filter((t) => t.readings?.freeChlorine != null);
  const latest = withFC[0];
  const previous = withFC[1];

  // TODO 1: call estimateBurnRate. It wants { date, fc } shape — map from the
  // test objects (readings.freeChlorine -> fc). Remember: earlier first.
  const burnRate = estimateBurnRate(
    { date: previous.date, fc: previous.readings.freeChlorine },
    { date: latest.date, fc: latest.readings.freeChlorine }
  );

  // TODO 2: call projectChlorine with latest FC, latest CYA, and burnRate.
  const projection = projectChlorine(
    latest.readings.freeChlorine,
    latest.readings.cyanuricAcid ?? 0,
    burnRate
  );

  // TODO 3: compute the verdict — is daysToZero >= tripDays?
  const covered =
    projection.daysToZero != null && projection.daysToZero >= tripDays;

  return (
    <div className="card">
      <h2>Vacation Planner</h2>

      <div className="field">
        <label htmlFor="tripDays">Days away</label>
        <input
          id="tripDays"
          type="number"
          value={tripDays}
          onChange={(e) => setTripDays(Number(e.target.value))}
        />
      </div>

      <p className="muted">{projection.message}</p>

      {/* TODO 4: show a clear verdict block. Green if covered, red if not. */}
      <div className={`result result-${covered ? 'raise' : 'none'}`}>
        <p className="result-msg">
          {covered
            ? `Likely covered for ${tripDays} days.`
            : `NOT covered — FC runs out before ${tripDays} days. Set up a tab feeder or caretaker.`}
        </p>
      </div>

      <p className="disclaimer">
        Rough heuristic based on your two most recent FC readings and a simple
        CYA adjustment. Weather, bather load, and rain all shift real burn rate.
        Treat as a planning signal, not a guarantee.
      </p>
    </div>
  );
}
```

---

## Step 2 — Wire it into the app

In `src/App.jsx`:

1. **Import it** at the top with the other component imports:
   ```jsx
   import VacationPlanner from './components/VacationPlanner';
   ```

2. **Add a tab** to the `TABS` array:
   ```jsx
   const TABS = ['Dashboard', 'Log', 'History', 'Trends', 'Calculator', 'Vacation', 'Settings'];
   ```

3. **Render it** alongside the other tab conditionals in `<main>`:
   ```jsx
   {activeTab === 'Vacation' && <VacationPlanner tests={sortedTests} />}
   ```

---

## Step 3 — Test it

```bash
npm run dev
```
- Log two tests a day or two apart with different FC values (or back-enter real ones from your strip history).
- Open the Vacation tab. Set days to 16.
- You should see a verdict. With your real burn rate, expect **"NOT covered"** — which is exactly why the tab feeder matters.

---

## Step 4 — Ship it

```bash
git add .
git commit -m "Add vacation projection tab"
git push
```
Watch the Actions tab deploy it. Open the live URL, check the new tab.

---

## Stretch goals (optional)

1. **Show the numbers:** display the estimated burn rate and effective burn (after CYA) so you can see the working, not just the verdict.
2. **Recommend a target FC:** given trip length, back-solve the starting FC needed to survive (rearrange the math — a nice `chemistry.js` addition).
3. **Write a unit test:** `chemistry.js` is pure, so try Vitest. Add `npm i -D vitest`, write `chemistry.test.js`, assert `projectChlorine(3, 40, 1.5).daysToZero` is what you expect. Your first automated test.

---

## Why this exercise matters

You just did the core professional React loop: **tested logic in a lib, thin UI on top, state for user input, conditional rendering for the result.** Every feature you build from here follows this shape. And you shipped something that answers a real question you have this month.
