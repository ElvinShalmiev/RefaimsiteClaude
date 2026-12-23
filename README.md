# Refaim / רפאים

Website of the Israeli psychedelic rock band Refaim: https://elvinshalmiev.github.io/RefaimsiteClaude/

Plain HTML, CSS and JavaScript. No build step and no dependencies. GitHub Pages serves the `main` branch.

| File | Contents |
|---|---|
| `index.html` | page structure and text, with Hebrew in `data-he` attributes |
| `home.css` | design |
| `app.js` | behaviour: opening, wheel, players, gallery and dialogs |
| `band.js` | releases, tracks, videos, shows, press and links |
| `photo-*.jpg` | gallery and page photographs |
| `film-*.webp` | video stills |
| `wheel-*.webp` | wheel artwork from the Olam Ha Tal cover |
| `REFAIM-EPK-Clean-Online.pdf`, `REFAIM-EPK-HE.pdf` | press kits |

Releases, tracks, videos, photographs, press and shows are edited only in `band.js`; a pair of texts there is English, then Hebrew. Add a show to `shows`. After changing a CSS or JS file, change its `?v=` value in `index.html` to the first 12 characters of `sha256sum <file>`. The Hebrew page is `?lang=he`.

Players load from YouTube and Bandcamp only after a click. The booking form opens the visitor's own email app; the site stores nothing.

Preview locally with `python3 -m http.server 8000`.

Browser tests are in `tests/` and run on GitHub after every push. Locally: `cd tests && npm ci && npx playwright install chromium && npx playwright test`.

Music, photographs, logos and artwork belong to Refaim.
