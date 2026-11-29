# Three Crowns — The Broken Heavens

A single-player strategy / collect & build game for the browser: recruit generals from three kingdoms, rebuild the ruined city of Heartstead, and fight the Ashen in Chapter 1. All art and sound are generated in code. See `CLAUDE.md` for the full design.

**Play:** https://remonv9.github.io/Three-Crowns/

## Development

```bash
npm install
npm run dev        # local dev server
npm test           # engine tests
npm run build      # production build in dist/
```

Every push to `main` is tested, built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.

## Publishing on itch.io

Each run of the workflow on `main` also stores a ready-made zip called **three-crowns-itch** (the contents of `dist/`, with `index.html` at the root).

1. On GitHub, open **Actions**, click the latest green **Test and deploy** run and download **three-crowns-itch** under *Artifacts*.
2. On itch.io, create a new project: *Kind of project* → **HTML**, and upload the zip. Tick **This file will be played in the browser**.
3. Embed options: viewport **1280 × 720**, tick **Mobile friendly** (landscape) and **Fullscreen button**.
4. Save and view the page. Progress is stored in the player's browser.
