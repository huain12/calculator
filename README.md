# Ultimate Calculator Pro

150+ free online calculators for everyday life — math, finance, health, age & date,
education, business, construction, unit conversion, automotive and more.

**Live site:** https://huain12.github.io/calculator/

## Tech

Pure HTML5, CSS3 and vanilla JavaScript. No frameworks, no backend, no build step
required to serve — the generated static files in this repository are the site.
Favorites, history and theme preferences are stored in the browser's local storage.

## Structure

- `index.html` — homepage with search, categories and all 150 calculators
- `<calculator-slug>/index.html` — one SEO page per calculator (150)
- `category/<slug>/index.html` — 13 category pages
- `about/`, `contact/`, `privacy-policy/`, `terms/`, `disclaimer/`, `cookie-policy/`
- `assets/css/style.css`, `assets/js/` — design system, calculator engine, definitions
- `sitemap.xml`, `robots.txt`, `404.html`, `favicon.svg`, `manifest.json`

## Deployment

GitHub Pages: Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
All paths are relative, so the site works under the `/calculator/` project subpath.

## Notes

- Ad placeholders are clean `<div class="ad-slot">` containers, ready for the
  owner's official ad code. They never overlap calculator controls.
- Results are estimates for general information — see the Disclaimer page.
