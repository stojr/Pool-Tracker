# GITHUB_SETUP.md — Getting this repo onto GitHub

Your first real GitHub push, start to finish. Follow top to bottom. Estimated time: 15–20 min.

You're a data/BI leader newer to Git — so this explains the *why* briefly, not just the commands. Think of Git as version control the way you'd think of a dataset with full change history: every commit is a saved snapshot you can return to.

---

## 0. One-time prerequisites (skip any you've done)

**Install Git:** https://git-scm.com/downloads — then confirm:
```bash
git --version
```

**Install Node.js 18+** (you likely have it): https://nodejs.org — confirm:
```bash
node -v
```

**Tell Git who you are** (once per machine):
```bash
git config --global user.name "Stephen"
git config --global user.email "your-github-email@example.com"
```

**Install GitHub CLI** (optional but makes auth painless): https://cli.github.com
```bash
gh auth login    # follow the browser prompt
```

---

## 1. Verify the app runs locally first

Never push something you haven't run. From the unzipped `pool-tracker` folder:
```bash
npm install
npm run dev      # opens http://localhost:5173
```
Click through the tabs. Log a test. Refresh — it persists. Then stop the server (Ctrl+C).

---

## 2. Create the repo on GitHub

**Option A — GitHub CLI (fastest):**
```bash
cd pool-tracker
git init
git add .
git commit -m "Initial commit: pool tracker v1 scaffold"
gh repo create pool-tracker --public --source=. --remote=origin --push
```
Done — skip to step 4.

**Option B — Web UI:**
1. Go to https://github.com/new
2. Repository name: `pool-tracker`
3. Public. **Do NOT** initialize with README/gitignore (you already have them).
4. Create repository. Copy the URL it shows.

Then from your `pool-tracker` folder:
```bash
git init
git add .
git commit -m "Initial commit: pool tracker v1 scaffold"
git branch -M main
git remote add origin https://github.com/<your-username>/pool-tracker.git
git push -u origin main
```

---

## 3. Confirm the push

Refresh your repo page on GitHub. You should see all files, and the README rendering on the landing page.

---

## 4. Turn on GitHub Pages (make it live)

The repo ships with an auto-deploy workflow (`.github/workflows/deploy.yml`).

1. Repo → **Settings → Pages**
2. **Build and deployment → Source → GitHub Actions**
3. Go to the **Actions** tab — a build should be running (or push any commit to trigger it).
4. When green, your app is live at:
   `https://<your-username>.github.io/pool-tracker/`

**If you see a blank page:** the `base` path in `vite.config.js` must exactly match your repo name. It's preset to `/pool-tracker/` — only change it if you named the repo something else.

---

## 5. The everyday Git loop (memorize this)

Every time you make changes:
```bash
git add .                        # stage all changes
git commit -m "what I changed"   # snapshot with a message
git push                         # send to GitHub (auto-deploys via Actions)
```
That's 90% of Git day-to-day. The other 10% (branches, pull requests) comes later.

---

## 6. Your first real change — the guided exercise

See `docs/EXERCISE_VACATION.md`. You'll wire the (already-built, already-tested) vacation projection math into a new UI tab. It answers your actual question: *will chlorine survive 16 days while I'm in Orlando?* Do it on a branch so you practice the real workflow:

```bash
git checkout -b feature/vacation-projection
# ...make the changes from the exercise doc...
git add .
git commit -m "Add vacation projection tab"
git push -u origin feature/vacation-projection
# then open a Pull Request on GitHub, review your own diff, merge it
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `git push` asks for password and rejects it | GitHub killed password auth. Use `gh auth login`, or create a Personal Access Token and use it as the password. |
| Blank page on GitHub Pages | `base` in `vite.config.js` ≠ repo name. |
| Actions build fails | Open the Actions tab, read the red step. Usually a typo in code — run `npm run build` locally to reproduce. |
| Pushed `node_modules` by accident | It's in `.gitignore`; if it slipped in, run `git rm -r --cached node_modules` then commit. |
