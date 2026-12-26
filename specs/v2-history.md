# v2 refactor (released: v2.0.0 on 2026-10-16)

goal: a **refactor and sophisticated redesign, not a rewrite**. keep journy's soul (daily,
wordle-esque, vintage road-trip look, lowercase voice, fog-of-war daily map, emoji share,
confetti). **keep v1's code and logic wherever possible.**

### mandatory track (ships as v2.0)

- **m0 — safety net**: vitest unit tests + playwright browser tests that pin v1 behavior,
  including known bugs as expected failures. no github actions: vercel's build runs the unit
  tests first, so a failing test blocks a deploy.
- **m1 — engine in typescript** ✅: game logic ported from `utils.ts` into
  `src/lib/engine/` (plain `.ts`, no svelte); ui stays svelte. finished games refuse
  guesses, calendar-day streaks, additive storage, four corners fixed (legacy days keep the
  v1 graph). bugs 1, 2, 3, 9 and 10 fixed.
- **m2 — daily from the date** ✅: seeded shuffle over every valid pair, so puzzles never run
  out. `SWITCH_DATE` keeps v1 puzzles until the cutover; after it, local-midnight rollover.
  the json + generator folder get deleted once the switch date has passed.
- **m3 — platform upgrade + ui uplift** ✅: sveltekit 3, svelte 5 (runes), tailwind 4,
  **skeleton 5** (kept on purpose, vintage preset + journy tweaks), prerendered static site,
  map pre-built into svg (11 kb gzipped), lazy-loaded modals, labelled buttons. lighthouse
  (local): performance 94, accessibility 100, seo 100 (live v1: 84 / 89 / 90).
- **m4 — release**: preview deploy, real-device testing, v1 save import check, switch date.

> since then: the v1 puzzle file, its generator and `engine/legacy.ts` were deleted in v3's m0.

## bugs (v1 bugs fixed in m1, plus ones found during v2)

numbers match `tests/e2e/bugs.spec.ts` (4–8 were v1 design choices or data issues, not ui bugs).
each one is now a regression test.

- **bug 1**: the enter key still submitted guesses after the game was over (and overwrote
  saved stats).
- **bug 2**: switching to practice before guessing reused the daily puzzle and revealed its
  answer.
- **bug 3**: streaks didn't reset when a day was skipped.
- **bug 9**: after a mid-game reload the guess button said "practice", because any saved
  progress for today counted as "played today".
- **bug 10**: sharing from the stats modal after playing practice shared the practice guesses.
- **bug 11** (found in v2 testing): tapping practice within ~500ms of finishing the daily
  popped up a practice result for a game not played yet. the pending result is now cancelled
  when a new puzzle starts, and only a result that was really shown counts as seen.
- nitpicks: NaN win rate for new players, the result modal replaying on reload.

found while testing for v3 (live since v1 or v2):

- **bug 12**: the game crashed when the browser blocked storage, and saved data that was valid json
  but not a record (`null`, a list) crashed it or silently stopped results from being saved.
- **bug 13**: share said "copied!" even when the browser refused to copy, and stayed stuck on it.
