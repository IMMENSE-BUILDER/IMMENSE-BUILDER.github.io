# IMMENSE-BUILDER.github.io

A compact, architectural GitHub portfolio for **Satyam Kumar (`@IMMENSE-BUILDER`)**, built with React 19, Vite 8, Tailwind CSS v4, and Motion 15. Design inspired by [chanhdai.com](https://chanhdai.com) with original `SK` isometric geometry, branding, and content.

## Global consistency & real-time sync

Everyone viewing the site sees the **same canonical clock, greeting, snapshot, and live GitHub data**:

1. **Global synchronized clock & greeting:** Locked to `Asia/Kolkata` (`IST · UTC+5:30`), ticking in lockstep on the UTC second boundary. The greeting (`Good morning` / `Good afternoon` / `Good evening`) follows Delhi time rather than the viewer's device timezone.
2. **Authoritative server-side sync (`deploy/sync-and-deploy.yml` → `.github/workflows/sync-and-deploy.yml`):**
   - To enable the automated 30-minute server-side GraphQL sync & auto-deploy workflow on GitHub Actions, move `deploy/sync-and-deploy.yml` into `.github/workflows/sync-and-deploy.yml` (via the GitHub web UI or after running `gh auth refresh -h github.com -s workflow`) and switch **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.
   - Runs automatically on every push to `main`, **every 30 minutes (`cron: "*/30 * * * *"`)**, on manual `workflow_dispatch`, and on `repository_dispatch` (`repo-updated`).
   - Executes `scripts/sync-github.mjs` to update `src/data/contributions.json` (GitHub GraphQL with public API fallback) and `src/data/live-snapshot.json` (public profile, repo metadata, stars, forks, live URLs, and top-level directory listings).
   - Commits updated snapshots when changed (`[skip ci]`), rebuilds `dist/`, and deploys directly to GitHub Pages.
   - **Privacy:** Only public repositories are included. Private repositories are never queried for display or exposed.
3. **Instant client-side live sync (`src/lib/use-github-sync.ts`):**
   - Renders instantly from the canonical snapshot, then silently refreshes from public CORS-enabled endpoints (`api.github.com` and `github-contributions-api.jogruber.de`) on load, tab refocus, every 5 minutes, or via the manual **Sync** button / `⌘K` command menu.
   - Newly created public original repositories automatically appear in the **Projects** list with a `synced` badge.

## Optional: Instant rebuild when you push to another repo

By default, changes appear immediately via live browser sync and get baked into the canonical static build within 30 minutes via cron. If you want an immediate GitHub Pages rebuild the second you push to another repository, add a PAT secret (`PORTFOLIO_DISPATCH_TOKEN`) and this workflow to that repo:

```yaml
name: Notify Portfolio
on:
  push:
    branches: ["main"]
jobs:
  dispatch:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -X POST \
            -H "Accept: application/vnd.github+json" \
            -H "Authorization: Bearer ${{ secrets.PORTFOLIO_DISPATCH_TOKEN }}" \
            https://api.github.com/repos/IMMENSE-BUILDER/IMMENSE-BUILDER.github.io/dispatches \
            -d '{"event_type":"repo-updated"}'
```

## Optional: Include private contributions in the GraphQL snapshot

GitHub's default `GITHUB_TOKEN` only counts public contributions in the Actions workflow. If you ever want the exact total including anonymized private contributions, add a repository secret named `GH_SYNC_TOKEN` (a classic PAT with `read:user` scope) under **Settings → Secrets and variables → Actions**.

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # Type-check + production build to ./dist
node scripts/sync-github.mjs
```
