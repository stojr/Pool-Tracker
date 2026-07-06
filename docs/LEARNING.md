# LEARNING.md — A guided tour

This repo is built to teach React fundamentals in a sensible order, using a project you actually care about. Work through the files in this sequence. Each stage builds on the last.

Your background: strong on data modeling, BI, and logic (Power BI, PMOs). Newer to JavaScript and React. So this guide leans on analogies to things you know (measures, calculated columns, data sources) where they help.

---

## Stage 0 — Get it running

```bash
node -v          # need 18+
npm install
npm run dev      # open the localhost URL it prints
```

Change some text in `src/App.jsx`, save, watch it hot-reload in the browser. That instant feedback loop is the whole point of Vite.

---

## Stage 1 — Pure logic (no React yet)

**File: `src/lib/chemistry.js`**

This is just JavaScript functions — math in, math out. No UI. If you know DAX measures, think of these as measures: a function takes inputs and returns a value, deterministically.

Read `calculateDose()` and `checkRange()`. Notice:
- They take arguments and `return` a result. No side effects.
- They don't know anything about the screen. That's deliberate — pure logic is easy to reason about and test.

**Exercise:** open the browser console on the running app and (once exposed) call a dose calc with different numbers. Confirm the math matches the label rates.

---

## Stage 2 — Config as data

**File: `src/data/parameters.js`**

An object describing each chemical parameter: its label, unit, ideal range, and dose rate. This is your "dimension table." The UI reads from it instead of hardcoding.

**Why it matters:** to add a new parameter, you edit *data*, not *components*. This is the same instinct as parameterizing a report instead of hardcoding filters.

**Exercise:** change the ideal range for pH and watch the dashboard flags update. One edit, UI-wide effect.

---

## Stage 3 — State that persists

**File: `src/hooks/useLocalStorage.js`**

Your first **custom hook**. `useState` gives a component memory that resets on refresh; this wraps it so the value also writes to localStorage and survives reloads.

Concepts introduced:
- `useState` — a component's local memory.
- `useEffect` — "run this code after render, when these values change." Here: write to localStorage when the value changes.
- Returning `[value, setValue]` — the same shape `useState` returns, so it's a drop-in.

**Exercise:** log a test, refresh the page, confirm it's still there. Then open DevTools → Application → Local Storage to see the raw JSON.

---

## Stage 4 — The core React loop

**File: `src/components/DosingCalculator.jsx`**

This is the beating heart of React: **controlled inputs → state → derived output**.

- Each input's value comes *from* state and updates state `onChange`. The input doesn't own its value; state does. (This trips up everyone at first — sit with it.)
- The dose result is *derived* from state by calling `chemistry.js`. You don't store the answer; you recompute it from inputs on every render. Cheap and always correct.

Analogy: the inputs are slicers, state is the current filter context, and the output is a measure that recalculates whenever the filter changes.

**Exercise:** add a "lower pH" case (currently stubbed). You'll touch `chemistry.js` (the math) and this component (the UI) — and see why keeping them separate pays off.

---

## Stage 5 — Composition, props, lists

**Files: `src/components/StatusCard.jsx`, `Dashboard.jsx`, `TestHistory.jsx`**

- `StatusCard` is a small, dumb component: give it props, it renders. Reusable.
- `Dashboard` maps over parameters and renders a `StatusCard` for each. This is `.map()` → JSX, the single most common React pattern.
- `TestHistory` maps over saved tests into table rows.

Concepts: props (inputs to a component), keys (why React needs `key=` on lists), conditional rendering (`{condition && <X/>}`).

**Exercise:** add a column to the history table. Notice you only change one file.

---

## Stage 6 — Wiring it together

**File: `src/App.jsx`**

Where state lives high and flows down. `App` owns the tests array and pool volume, passes them to children, and receives events back up (add test, delete test). This "lift state up" pattern is how data-heavy React apps stay sane.

**Exercise:** trace one test from the form submit → `App` state → localStorage → dashboard re-render. Once you can narrate that loop, you understand React.

---

## Stage 7 — Ship it

**File: `docs/DEPLOYMENT.md`**

Push to GitHub, enable Pages, share the URL. Now it's a real thing on the internet that you built.

---

## Where to go next

- **v2 features** in `docs/SCOPE.md` — CSV export is a great next build (plays to your analytics strengths).
- **Supabase migration** — when you're ready, only `src/lib/storage.js` changes. That's the payoff of the storage seam.
- **Tests** — `chemistry.js` is pure, so it's the perfect place to try Vitest and write your first unit tests.

Take it one stage at a time. The goal isn't to finish fast; it's to understand each layer before the next.
