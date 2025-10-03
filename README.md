# BigLight Task 2 – Prototype

This is a lightweight prototype that turns **structured input (JSON)** into a modular retail landing page using **Node.js + Handlebars + SCSS**. It mirrors the workflow described in Task 1 (content → templates → HTML).

## Quick start

```bash
npm install
npm run build     # compiles SCSS + HTML to /dist
npm run dev       # serves /dist on http://localhost:8080 and watches files
```

Edit `data/landing-page.json` to add/remove/reorder modules. Re-run `npm run build` to regenerate the page.

## Project structure

```
/modules        # one folder per module (hero, promo-grid, offer-banner, product-grid)
/styles         # SCSS with a small token file
/data           # JSON generated from the structured brief
/scripts        # build.js – compiles templates
/dist           # build output (index.html + styles.css)
```

## How it maps to the brief
- **Account managers** provide content in a structured sheet → exported or transformed to JSON (here we start from JSON directly).
- **Developers** maintain modules as partials. Updating content doesn't require HTML changes.
- **Agility**: last-minute content edits = update JSON and rebuild.

## Notes
- Images are placeholder URLs. Swap with client assets as needed.
- Keep modules small and reusable. To add a new module, create a folder in `/modules/<name>` with a `<name>.hbs` and optional SCSS.
- Disclose where AI helped (e.g., planning the structure).

## AI Use
I used AI to help fix some bugs with the Build.js file and Watch.js File and help with stylings and few template codes

## Next steps (if extended)
Validation for required fields, a small web UI for non-technical input, and CI/CD (GitHub Actions → Vercel/Cloudflare) to publish.
