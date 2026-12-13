# Build contract

Goal: Galieee's personal blog, a Jekyll site for GitHub Pages. The home page is a 3D bookshelf modeled on the layout of `../Ref 1.jpg`: a row of book spines, the selected post pulled forward as a cover, big condensed-serif titles sliding in a strip above it, and bracketed monospace labels. `../Ref 2.jpg` and `../Ref 3.jpg` are secondary mood references. This is an original design. It uses no Stripe Press name, logo, monogram, or cover art. The spine mark is a small "G" monogram.

Voice for all UI text: warm and plain. Owner name: "Galieee". No real names, school, location, or email anywhere.

## Runtime constraint

GitHub Pages runs Jekyll 3.10 with Liquid 4. Use only what that version supports. Do not use Jekyll 4 features. Allowed plugins: jekyll-feed, jekyll-seo-tag. Build every internal URL with `| relative_url`. No build step, npm, or bundler: plain CSS and vanilla JS, served as-is.

## Data shapes (already written, do not change their shape)

- `_config.yml`: `title`, `description`, `author.name`, `socials` (list of `{label, url}`; render only the entries whose `url` is non-empty), `shelf_min_volumes`.
- `_data/topics.yml`: map of topic key to `{label, cloth, ink}`. A post's colors come only from `site.data.topics[post.topic]`. Never branch on a topic name in a template, CSS, or JS.
- `_data/hobbies.yml`: list of `{key, label, verb, now, items: [{title, year, note, url}]}`.
- Post front matter: `title` (required), `topic` (required, a key of topics.yml), `subtitle` (optional, printed on the cover), `date` from the filename.

## Shared tokens (defined in base.css by worker C; workers A and B only read them)

```
--paper  --paper-2  --ink  --ink-soft  --rule
--font-display: "Instrument Serif", serif;   /* condensed titles */
--font-mono: "IBM Plex Mono", monospace;     /* bracketed labels, nav */
--font-body: "Newsreader", Georgia, serif;   /* reading text */
--measure: 66ch;
```
Dark mode: `html[data-theme="dark"]` redefines the color tokens. Light is warm off-white paper like Ref 1, and dark is a warm charcoal.

## Layout slots (worker C implements, A and B use)

`_layouts/default.html` loads the Google Fonts, `assets/css/base.css`, and `assets/js/theme.js` (in the head, so the page doesn't flash the wrong theme). It also loads each `page.styles` entry as `assets/css/<name>.css` and each `page.scripts` entry as `assets/js/<name>.js` (deferred). It includes `_includes/header.html` and `_includes/footer.html`, and puts `{{ content }}` in `<main>`. A page with `bare_footer: true` gets no site footer, which the shelf uses because it draws its own bottom bar.

Header (worker C): the wordmark "GALIEEE" in letterspaced mono at the left, a full-width hairline rule, and below it the bracketed nav `[ SHELF ] [ ABOUT ] [ PROJECTS ] [ NOW ]`, with a sun/moon theme toggle button at the far right (an accessible button with an aria-label).

## File ownership (one owner per file)

| Worker | Files |
|---|---|
| A: shelf | `index.html`, `assets/css/shelf.css`, `assets/js/shelf.js` |
| B: reading + pages | `_layouts/post.html`, `_layouts/page.html`, `about.md`, `projects.md`, `now.md`, `assets/css/pages.css`, `_posts/2026-12-13-welcome.md`, `404.md` |
| C: chrome + infra | `_layouts/default.html`, `_includes/header.html`, `_includes/footer.html`, `assets/css/base.css`, `assets/js/theme.js`, `README.md`, `.gitignore` |

Lead-owned and read-only for workers: `_config.yml`, `_data/*`, `Gemfile`, `CONTRACT.md`.
