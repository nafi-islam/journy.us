# seo: being found

status: p0 shipped in v2.0.2 (2026-12-26). r4 redrawn in the notebook style for v3. left for
after v3.0.0: the p1 pages · size: s · stage 1

## why

journy had 22 visitors last month. google knows the site, but the page gives it almost nothing to work
with (checked on the live site, 2026-12-26):

- the title is just "journy.us": no "game", "geography" or "us states"
- the page's only text is a loading message and a list of states; the rules are hidden in a dialog
- there is no `robots.txt` or `sitemap.xml` (both 404), no canonical link and no structured data
- shared links show a 160px app icon where a 1200 × 630 picture belongs

## requirements

### p0

- **seo-r1 title and description** say what it is, e.g. "journy: the daily us states map game".
- **seo-r2 a short "how to play" section** below the game, in the prerendered html: what journy is, the
  rules, an example route and a few questions and answers. it doesn't push the game down on a phone.
- **seo-r3** `robots.txt`, `sitemap.xml` and a canonical link to `https://www.journy.us/`.
- **seo-r4 link preview**: one 1200 × 630 picture in the new map style (same as f2-r5).
- **seo-r5** structured data describing a free browser game (`WebApplication` / `VideoGame`), with only
  true facts and no invented ratings.

### p1

- **seo-r6** a `/practice` page and one page per region (with f4), each with its own title and useful text.
- **seo-r7** a page per state (borders, facts from f2). only if the text is worth reading by itself.

## not doing

- keyword stuffing, made-up reviews, bought links or auto-generated filler pages.

## test plan

- the built html contains the title, description, canonical, how-to-play text and valid structured data.
- `robots.txt` and `sitemap.xml` answer 200. lighthouse seo stays 100. the preview picture is 1200 × 630.
