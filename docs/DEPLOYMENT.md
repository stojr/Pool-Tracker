# DEPLOYMENT.md — GitHub Pages

Two ways to deploy: automated (GitHub Actions, recommended) or manual (`gh-pages` package). Pick one.

---

## Prerequisite: set the base path

Vite needs to know the sub-path your app lives under on GitHub Pages. In `vite.config.js`:

```js
export default defineConfig({
  plugins: [react()],
  base: '/pool-tracker/',   // <-- must match your repo name exactly
})
```

If your repo is named something else, change this to `/<repo-name>/`. Getting this wrong is the #1 cause of a blank white page after deploy (assets 404).

---

## Option A — Automated (GitHub Actions)

A workflow file is included at `.github/workflows/deploy.yml`. It builds and publishes on every push to `main`.

1. Push this repo to GitHub with a `main` branch.
2. In the repo: **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Push any commit to `main`. The Action builds `dist/` and deploys it.
4. Your site appears at `https://<username>.github.io/pool-tracker/`.

Check the **Actions** tab to watch the build and catch errors.

---

## Option B — Manual (gh-pages package)

1. Install the helper:
   ```bash
   npm install --save-dev gh-pages
   ```
2. Add scripts to `package.json`:
   ```json
   "scripts": {
     "deploy": "npm run build && gh-pages -d dist"
   }
   ```
3. Deploy:
   ```bash
   npm run deploy
   ```
   This builds and pushes `dist/` to a `gh-pages` branch.
4. In the repo: **Settings → Pages → Source → `gh-pages` branch → `/ (root)`**.

---

## Verifying

- Site URL: `https://<username>.github.io/pool-tracker/`
- Blank page? → check `base` in `vite.config.js` matches the repo name.
- 404 on assets? → same fix.
- Data not saving? → localStorage is per-origin; it works on the deployed site but is separate from your localhost data. That's expected.

---

## Note on localStorage + Pages

Your deployed app stores data in the browser it's opened in. Data does **not** sync between your phone and laptop. That's the v1 tradeoff — when you want cross-device sync, that's the trigger to do the Supabase migration (only `src/lib/storage.js` changes).
