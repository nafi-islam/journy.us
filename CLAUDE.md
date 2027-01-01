# CLAUDE.md

context for anyone (human or ai) working on journy. read this first. it is meant to be enough
for a brand new contributor who has never seen the game, svelte or skeleton.

---

## what journy is

[journy.us](https://www.journy.us/) is a daily us geography game inspired by
[travle](https://travle.earth/usa). each day you get a start state and a target state and
you name the states in between to connect them, in as few guesses as possible.

- the map is a **graph**: the lower 48 states are nodes, shared land borders are edges.
- a **breadth-first search (bfs)** finds the shortest route(s). the shortest route sets the
  par ("optimal") and you get **optimal + 3** guesses.
- three modes: the **daily challenge** (same puzzle for everyone, stats + streaks + emoji
  share), the **twist** (a harder second daily that opens after the first) and **practice** (unlimited random puzzles with the full map visible, for learning).
- the feel is **wordle-esque**: one daily, simple input, shareable 🟩🟧🟥 result, vintage
  road-trip look, lowercase voice ("your journy today is...").

open source: <https://github.com/nafi-islam/journy.us>. contributions welcome via pull request.

## commands

```sh
npm install        # install dependencies
npm run dev        # dev server at http://localhost:5173
npm run build      # production build
npm run preview    # serve the production build
npm run check      # svelte-check (types)
npm run lint       # prettier + eslint
npm run format     # prettier --write
npm run test:unit  # vitest (engine / logic tests)
npm run test:e2e   # playwright (browser flows in chrome, webkit and firefox)
npm run test:e2e -- --project=chrome daily   # one browser, one file
npm test           # unit tests, then e2e
npm run puzzles -- --from 2026-11-01 --days 30   # preview upcoming dailies
npm run map        # rebuild src/lib/map/mapData.ts (only if the projection / data changes)
```

dev tip: after editing `vite.config.ts`, restart the dev server. v1's setup could show a postcss
"unknown word" error after vite restarted itself; v2 has no postcss config, but a restart is
still the first thing to try if hot reload misbehaves.

## testing

- **unit tests (vitest)** live next to the code as `src/**/*.test.ts`. they cover the graph,
  bfs, scoring, win / lose rules, the daily generator and saved data. run `npm run test:unit`.
- **browser tests (playwright)** live in `tests/e2e/`. they build the app, serve it with
  `vite preview` on port 4173 and run in your installed google chrome, webkit (safari's engine)
  and firefox. one-time setup: `npx playwright install webkit firefox`.
  - the clock starts on **2027-01-23** (challenge #657), whose daily is utah → tennessee
    (optimal 3: wyoming, nebraska, missouri). see `tests/e2e/helpers.ts`.
  - tests find elements by accessible names and `data-testid`s (`guess-chip`, `main-button`,
    `map`, `dialog-backdrop`, `stat-*`, `game-mode-switch`, `color-mode-switch`). skeleton 5
    keeps closed dialogs in the page (hidden), so assert inside `openDialog(page)`.
  - `unhappy.spec.ts` holds the things that go wrong (bad input, blocked or damaged storage, no
    clipboard, offline, midnight). every new feature adds its own happy and unhappy paths.
  - safari and firefox don't let a page read the clipboard: use `captureClipboard(page)` and
    `readCopied(page)`.
  - `daily.spec.ts` pins the exact v1 localStorage shapes. don't loosen it.
  - `layout.spec.ts` opens every screen on 320px and 375px phones and fails if any text is cut
    off or the page scrolls sideways. add new screens / dialogs to it.
  - `closeModal(page)` waits for a dialog to be open, then for it to finish fading out. a
    result dialog opens ~500ms after the last guess, so never press escape blindly.
- **known bugs** are written as the correct behavior and marked as expected failures
  (`it.fails` in vitest, `test.fail` in playwright). when you fix one, remove the marker so it
  becomes a normal test. there are none right now.
- **deploy gate**: `vercel.json` runs `npm run test:unit && npm run build`, so a failing unit
  test blocks a vercel deploy (there is no github actions ci).

## tech stack (v2)

- **sveltekit 3 + svelte 5** (runes) — ui framework. a `.svelte` file holds markup, a
  `<script lang="ts">` block (typescript) and optionally a `<style>` block. state uses runes
  (`$state`, `$derived`, `$props`). sveltekit config lives in `vite.config.ts` (there is no
  `svelte.config.js` in sveltekit 3).
- **skeleton 5** (`@skeletonlabs/skeleton` + `@skeletonlabs/skeleton-svelte`, vintage theme) on
  **tailwind css 4** — components (Dialog, Toast, Combobox, Switch, Accordion) and styling.
  tailwind 4 is configured in css (`src/app.css`), not a `tailwind.config` file.
- **vite 8**, **typescript 6**, **vitest 4** (unit), **playwright** (browser), **eslint 10**,
  **prettier** (with the svelte + tailwind plugins).
- **the map is pre-built**: `scripts/build-map.ts` projects `us-atlas` (albers usa, same as v1)
  with d3-geo once, makes the lines look hand-drawn, and writes svg paths to `src/lib/map/mapData.ts`. d3 is a dev tool only.
- **canvas-confetti**, **tabler icons** (`@tabler/icons-svelte-runes`), self-hosted fonts via
  **fontsource** (gloria hallelujah for the logo and headings, patrick hand for the game text).
- **vercel analytics + speed insights** via vercel's plain script snippet in `src/app.html`.
- **vercel** hosts the site. every page is **prerendered** (`src/routes/+layout.ts`), so it is
  served as static files from the cdn; the game runs in the browser.
- no backend, no database. all player data lives in the browser's `localStorage`.

imports inside `src` use the `#lib` alias (node subpath imports, declared in `package.json`)
**with the file extension**, e.g. `import { game } from '#lib/game.svelte.ts'`. the engine's
own files import each other with relative paths.

## project structure

```
src/
  app.html              html shell: pre-paint light / dark script, analytics snippet
  app.css               tailwind + skeleton imports, the journy theme tweaks, small animations
  routes/
    +layout.ts          prerender = true (static site)
    +layout.svelte      header (stats / settings / help buttons), lazy modals, toasts, footer
    +page.svelte        Prompt → Map → GuessInput → Guesses, starts the game on mount
  lib/
    engine/             the game logic, plain typescript (no svelte). each file has a .test.ts
      statesGraph.ts      adjacency list of the 48 states
      search.ts           bfs: findShortestPath, findAllShortestPaths, findGuessedRoute...
      rules.ts            win / lose rules (evaluateGame), guess guide (getGuessScore)
      hints.ts            the two shapes of a hint, one helps (spec f3)
      share.ts            the share text
      game.ts             guess input checks (formatStateName, checkGuess)
      practice.ts         random practice puzzles, whole map or one region
      regions.ts          the four census regions: their map and puzzles (spec f4)
      daily.ts            today's daily (seeded generator)
      twist.ts            the twist daily: detours and scenic routes, its picker and rules (spec f5)
      dates.ts            date keys, day math, challenge numbers
      stats.ts            played / win % / streaks / distribution (computeStats)
      storage.ts          localStorage (journyStats, journyDailyStats, version)
    game.svelte.ts      the ui's game state (runes): puzzle, guesses, mode, open dialog.
                        calls the engine; replaces v1's stores + Prompt/GameStatus logic
    map/mapData.ts      generated hand-drawn svg paths + centers for every state (npm run map)
    map/routes.ts       turns a route into a smooth line for the map
    facts/stateFacts.ts two checked facts per state, each with its official source
    map/view.ts         which part of the map is shown (zooms in on a region)
    facts/pickFact.ts   which fact a day (same for everyone) or a practice game shows
    theme.ts            light / dark mode (keeps skeleton v2's localStorage keys)
    toaster.ts          app-wide toasts
    confetti.ts         the win confetti
    components/
      Prompt.svelte         "your journy today is... to go from x to y"
      Map.svelte            the notebook map, fog of war and the end-of-game route drawing
      GuessInput.svelte     autocomplete (Combobox) + guess / practice / play again button
      Hints.svelte          the 💡 button: one hint a day, unlimited in practice
      RegionPicker.svelte   practice on all states or one region
      ChoiceRow.svelte      a row of choices (skeleton SegmentedControl): game mode, region
      Guesses.svelte        guess chips with 🟩🟧🟥
      Modal.svelte          shared dialog frame (skeleton Dialog)
      Modals.svelte         all modals, loaded lazily after the first paint
      DailyChallengeModal.svelte  stats, today's result, share
      StatsOverview.svelte  played, win rate, streaks, distribution (daily and twist)
      Postcard.svelte       the end-of-game postcard: greeting, routes and a state fact
      DailyPostcard.svelte  the daily's postcard, share and a way to the stats
      TwistPostcard / TwistStatsModal  the twist's result and its own stats
      PracticeModal.svelte  the practice postcard, play again
      ShareButton.svelte    copies the daily result as text
      About.svelte          how to play + questions below the game (the text search engines read)
      HelpModal / SettingsModal / Footer
static/                 icons, link-preview.png (shared links), robots.txt, sitemap.xml
specs/                  what we're building next (v3) and how v2 was built
scripts/
  puzzles.ts            prints upcoming daily puzzles (npm run puzzles)
  build-map.ts          builds src/lib/map/mapData.ts (npm run map)
tests/e2e/              playwright browser tests (helpers.ts + *.spec.ts)
playwright.config.ts    e2e config (builds, previews on :4173, three browsers)
vercel.json             deploy gate: unit tests run before the build
```

## how the game works

### graph

`src/lib/engine/statesGraph.ts`. 48 states (no alaska, hawaii or dc). an edge means the two states
share a **land boundary line**:

- water-only boundaries do not count (michigan–minnesota, michigan–illinois,
  new york–rhode island).
- **four corners**: states meeting at a single point do not count. v1 had arizona ↔ colorado
  but not utah ↔ new mexico; v2 removed arizona ↔ colorado so the rule is consistent (105
  borders).
- every engine function takes an optional `graph` argument, so a puzzle can be played on a
  different map (v3's regions and detours use this). `game.graph` holds the current one.

every edge must be listed in both directions. the graph must stay connected (tests check both).

### bfs (`engine/search.ts`)

- `findShortestPath(start, target, graph?)` — first shortest path found (order follows the
  adjacency list). used for the win check and the "shortest route" text.
- `findAllShortestPaths(start, target, graph?)` — every shortest path. used for scoring.
- `getRandomStatePair()` (`engine/practice.ts`) — practice puzzle with 2–5 states in between.
- `getRegionStatePair(region)` — a puzzle inside one region (2–4 in between), on the region's own map
  (`game.graph`). every pair is played once per visit before one comes back.

### rules (`evaluateGame` in `engine/rules.ts`)

optimal = states between start and target on a shortest path. budget = optimal + 3.
guesses can be in any order; they only need to connect start to target.

1. **win**: guesses connect start → target using exactly `optimal` guesses
2. **sub-win**: guesses connect start → target within the budget
3. **lose**: budget used without connecting (`>=`, so extra guesses can never reopen a game)
4. otherwise **playing**

`checkGuess` (`engine/game.ts`) refuses a guess when the game is over, the name isn't a state,
it was already guessed, or it's the start / target. `game.svelte.ts` exposes `evaluateGame`'s
result as `game.status` (a `$derived` rune) for the svelte components.

### guess guide (scoring)

- 🟩 on any shortest path
- 🟧 borders a state on any shortest path (start and target included)
- 🟥 otherwise

### daily puzzle (`engine/daily.ts`)

challenge #1 is **2025-04-07**. every daily has 3–5 states in between.

- the puzzle is computed from the player's **local** date in the browser. no download, and it never
  runs out.
- days before **2026-11-01** (challenge #574) came from v1's puzzle file, on a map where
  arizona–colorado was a border. the generator gives different puzzles for those days. the file
  was removed after the switch; a future archive can get it back from the `v2.0.1` tag
  (`static/validChallenges.json`).

how the generator picks a puzzle (deterministic: same date → same puzzle, forever):

1. **pool**: every pair of states (each pair once) with 3–5 states between them on the current
   graph — 465 pairs, built in ~5 ms.
2. **day index** = days since 2025-04-07. **cycle** = day index ÷ 465. each cycle shuffles the
   whole pool with a seeded random generator (fnv-1a hash of `salt:cycle:n` → mulberry32 →
   fisher-yates), and each day takes the next pair. every pair is used once per cycle
   (~15 months), so no repeats — including reversed pairs.
3. **cycle boundary**: the first 60 days of a cycle are swapped (with days from the middle of
   the list) if their pair appeared in the last 60 days of the previous cycle, so a pair
   never comes back within 60 days.
4. a seeded coin flip per day picks which state is the start.

never change `DAILY_SALT`, the pool rules or the shuffle after release: that would change
every player's daily. `daily.test.ts` pins a few dates to catch accidents. preview upcoming
puzzles with `npm run puzzles -- --from YYYY-MM-DD --days N`.

### the twist (`engine/twist.ts`)

a second daily that opens once the main one is finished (won or lost). it takes turns between two rules:

- **detour** (637 puzzles): one state is closed. it's on every shortest route, so there is always a longer way
  around. it's the normal game on a graph without that state.
- **scenic route** (3,370): the guesses also have to connect a given stop that is 1–2 states out of the way. par is
  the fewest states that connect all three (`countToConnect` in `search.ts`).

`getTwist(date)` goes through every day since the start and takes the next one from a seeded shuffle that keeps
pairs 60 days apart, the closed state or stop 7 days apart, and never uses that day's daily. twist #1 is
**2027-01-01**. never change `TWIST_SALT`, the lists or the picking after release; `twist.test.ts` pins two years.

`game.mode` is `'daily' | 'twist' | 'practice'`. the twist has its own storage keys and never touches the daily's stats.

### share text

```
journy #553 3/6
🟩🟩🟩
https://www.journy.us/
```

the twist says which one it is: `journy detour #12 4/7` or `journy scenic #13 5/7`.
a loss shows an X instead of the guess count (`journy #553 X/6`).
with a hint, the first line ends with a 💡 (`journy #553 3/6 💡`).

### the hint (`engine/hints.ts`)

"a fork in the road": one 💡 tap sketches two unnamed states on the map. one helps, the other is a tempting
neighbor that doesn't. one per daily, unlimited in practice (one at a time). it never costs a guess or changes
the rules or stats.

- it works next to the latest guess that is on a shortest way to finish, counting named states as free: towards
  the target first, then back towards the start.
- the decoy is the neighbor with the fewest states to go (a tie goes to the closest on the map). it never scores 🟩.
- a shape goes away once it's named, or when neither helps any more.

### localStorage contract (do not break)

players' stats live here. **rule: keep v1's keys and shapes and only ever add optional
fields.** then returning players need no migration and a rollback to v1 still reads
everything (verified by running v1 against v2-written storage). all access goes through
`engine/storage.ts`, which never throws on bad data.

| key                                               | shape                                                                                                                                         |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `journyStats`                                     | `{ [date]: { won, guessCount, shortestPathLength, isDaily: true, hintsUsed? } }` — one entry per finished daily                               |
| `journyDailyStats`                                | `{ [date]: { guessedStates: string[], guessCount, won, resultSeen?, hintsUsed?, hintStates? } }` — today's daily (older dates pruned on load) |
| `journyTwistStats`, `journyTwistProgress`         | the same shapes as the two above, for the twist (v3)                                                                                          |
| `journySettings`                                  | `{ practiceRegion? }` — the region picked for practice (v3)                                                                                   |
| `journyStorageVersion`                            | `2` — added in v2 for future migrations                                                                                                       |
| `modeCurrent`, `modeUserPrefers`, `modeOsPrefers` | skeleton v2 light / dark preference (json booleans, `true` = light)                                                                           |

`resultSeen` (v2) = the result modal was shown, so it isn't replayed on reload. `hintsUsed` and `hintStates` (v3, the
shapes still on the map) are only saved once a hint is used.

stats (`engine/stats.ts`): played = entries, win % = wins / played (0 for new players),
streak = daily wins on consecutive calendar days (a loss or a skipped day resets it; the
current streak is alive while the last win is today or yesterday), distribution = wins by
guess count (1–8).

---

## v3 (built on `release/journy-v3`)

v3 is spec driven: read [`specs/v3/prd.md`](specs/v3/prd.md) first, then the spec of the feature
you're working on. [`specs/v3/README.md`](specs/v3/README.md) explains the process. no feature code
starts until its spec is approved by the owner. each spec has its own branch
(`feature/journy-v3.1` = f1, `v3.2` = f2...) and is merged into `release/journy-v3` once the owner has
checked it. every spec is in, and v3.0.0 goes to
`main` on **2027-01-01**. later work (the seo p1 pages, the archive) follows the same steps.

## v2 history and decisions

how v2 was built and every bug fixed on the way: [`specs/v2-history.md`](specs/v2-history.md).

### decisions (and why)

| decision                                                   | why                                                                                                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| four corners: neither diagonal is an edge                  | an edge = a shared land boundary line; a point isn't a line. matches how water boundaries are already excluded                                   |
| keep skeleton (v2 → v5)                                    | owner preference; skeleton 5 supports svelte 5 + tailwind 4, has every component journy uses and still ships the vintage theme                   |
| prerender the site (static)                                | v1 runs a serverless function on every visit to render html that has no puzzle in it. static is faster, free and has no node runtime to maintain |
| daily derived from the date                                | never expires, one copy of the graph / bfs, no public answer-key file, enables a future archive                                                  |
| local-midnight rollover                                    | v1 rolled at utc midnight (evening in the us). applies from 2026-11-01                                                                           |
| storage: keep v1 keys and shapes, only add optional fields | no migration step for returning players, and rollback to v1 keeps working (safer than a new key + import, which was the first plan)              |
| one opt-in hint per daily, 💡 marker in share              | keeps the default daily pure and shares honest. two or more hints covered most of a route, and stepped or wordy hints felt clunky                |
| regions = u.s. census bureau regions                       | official, covers all 48 states exactly once                                                                                                      |
| twist = its own daily                                      | experts get a challenge without changing the main daily                                                                                          |

### future notes

- **"play past journys" archive**: planned as a feature extension for the **04.07
  anniversary** (journy's daily launched 2025-04-07). possible once the daily is derived from
  the date.
- global leaderboard / api and a share image are future discussions.

---

## conventions

these follow the history of the repo. please keep them.

### git

- commit message: one line, `type: lowercase summary`, no body. types used in this repo:
  `feat`, `fix`, `chore`, `nitpick` (tiny polish), `build`, `test`, `docs`; combined types are
  fine (`feat/chore: ...`). examples from history:
  `feat: add confetti animation when user wins`, `fix: win conditions + isValidAltPath fix`,
  `nitpick: remove unused imports, console logs, bad comments`.
- commit often, but only at working stopping points (tests and build pass) so any hash is safe
  to revert to.
- larger work happens on a branch and merges through a pull request with a summary body
  (features added, developer breakdown, main files worked in) like PR #1.

### versioning

- journy uses **semantic versioning** (`major.minor.patch`). `version` in `package.json` is the
  single source of truth; the header chip shows it (`v2.0.0`).
- **major**: a big release or a change players must adapt to (v2 = the refactor). **minor**: a
  new feature (e.g. hints, practice regions). **patch**: bug fixes only.
- on release: bump `version` in `package.json` and the two root `version` fields in
  `package-lock.json` (top level and `packages[""]`; don't regenerate the lock with
  `npm install --package-lock-only`, it once wrote an inconsistent lock that broke `npm ci`),
  add a line to `patchNotes` in `HelpModal.svelte`, and tag the merge commit (`git tag v2.1.0`).
  history: v1.0.0 (2025-03-03), v1.1.0 daily challenge (2025-04-07), v2.0.0 refactor
  (2026-10-16), v2.0.1 iphone status bar + settings fixes (2026-10-16),
  v2.0.2 storage + share fixes and search basics (2026-12-26),
  v2.0.3 dependency security updates (2026-12-26),
  v3.0.0 notebook map, postcards, hint, regions and the twist (2027-01-01).

### code

- keep it simple and readable for someone new to the game and to svelte. prefer small pure
  functions over clever abstractions.
- port existing logic instead of rewriting it; keep function names when moving code.
- comments: a header above each function in the existing style, e.g.
  `// Function to find all shortest paths using BFS`; short lowercase inline comments;
  `<!-- Section -->` markers in svelte markup.
- formatting: prettier (tabs, single quotes, 100 cols — see `.prettierrc`). run `npm run format`.
- use skeleton components as they are; don't customize their built-in behavior (avoid bloat).
  e.g. the guess input keeps skeleton 5's combobox keyboard pattern: arrow keys move through the
  suggestions, enter picks one, tab leaves the field. (v1's skeleton 2 autocomplete rendered the
  suggestions as buttons, so tab walked through them; that changed in skeleton, on purpose.)
- colors: use skeleton's theme colors (`primary`, `secondary`, `tertiary`, `surface`). light /
  dark pairs like `bg-surface-100-900` only exist when the two shades **add up to 1000**; any
  other pair (e.g. `fill-surface-300-600`) silently generates nothing. for other combinations
  use an explicit `dark:` variant (`fill-surface-300 dark:fill-surface-400`).
  `src/lib/components/colorPairs.test.ts` fails the build on a bad pair.
- the map's colors are the `--map-*` pens and papers in `app.css` (light and dark). keep every line at
  3:1 contrast or better against `--map-paper`; `theme.spec.ts` checks it.
- the end-of-game drawing lives in `Map.svelte`. `planReveal` in `map/routes.ts` decides how long each
  part takes; the map and `game.svelte.ts` (when the result opens) both follow it.
- state facts: open the source, find the sentence, then write the fact. official sources only, nothing
  that changes over time (populations, prices, records that can be broken).
- the map draws two layers: every state's fill first, then every border on top (so shared
  borders are never half covered). keep that order when changing `Map.svelte`.

### debugging

- use `console.log` / `console.group` while working; remove them (or leave them commented out)
  before committing, as in `chore: missing function headers and print clean ups`.
- to see any day's daily puzzle (and its answer): `npm run puzzles -- --from YYYY-MM-DD --days 1`.
- svelte 5 devtools: `$inspect(value)` logs a rune whenever it changes (remove before committing).
- reset your local game state with `localStorage.clear()` in the browser console.
