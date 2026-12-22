# Deployment Guide

## Option A — Native Google Site (Required Academic Submission)
Follow [`google-sites-package/ASSEMBLY_GUIDE.md`](google-sites-package/ASSEMBLY_GUIDE.md) to create the native 9-page Google Site, paste the academic outlines, embed the standalone `.html` widgets via **Insert → Embed → Embed code**, publish publicly, and verify in an Incognito browser.

## Option B — Deploying the Full React Web App (Optional Companion Link)
Because this app is 100% static (no backend, no API keys), it deploys free on any static host:

### Build output
```bash
npm run build
# Static files generated in dist/
```

### Netlify / Vercel / GitHub Pages
- **Netlify:** Drag and drop the `dist/` folder at Netlify Drop, or connect the Git repo with build command `npm run build` and publish directory `dist`.
- **Vercel:** Import repo, framework preset `Vite`, output directory `dist`.
- **Local preview:** `npm run preview` (serves `dist/` locally).

## Privacy Reminder
No server collects or receives any entered data. All calculations execute client-side in the visitor's browser.
