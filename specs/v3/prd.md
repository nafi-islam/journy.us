# journy v3 prd

status: **approved 2026-12-26** · branches: `release/journy-v3` and one per spec (see [README](README.md))

this is the product plan for v3: what we build, why, and in what order. each feature has its own
spec with testable requirements:

| spec                                          | feature                       | size | stage   |
| --------------------------------------------- | ----------------------------- | ---- | ------- |
| [f1-road-atlas-map](f1-road-atlas-map.md)     | road-atlas map + route reveal | l    | stage 1 |
| [f2-postcard-result](f2-postcard-result.md)   | postcard result + state facts | m    | stage 1 |
| [f3-hints](f3-hints.md)                       | opt-in hints                  | s    | stage 2 |
| [f4-practice-regions](f4-practice-regions.md) | practice by region            | m    | stage 3 |
| [seo](seo.md)                                 | being found                   | s    | stage 1 |
| [f5-twist-daily](f5-twist-daily.md)           | twist daily for experts       | m    | stage 4 |

## 1. problem

journy v2 fixed the foundation, but the game itself still plays like v1. three gaps remain:

- **it doesn't look like its own game.** the map is flat gray shapes, and the closest alternative
  ([travle usa](https://travle.earth/usa)) has the same core puzzle plus hints.
- **the ending is flat.** finishing opens a stats dialog. players never see their route drawn, and
  a game made to teach geography teaches nothing at the moment players are most curious.
- **one difficulty fits nobody perfectly.** a stuck player has no help, a learner can't focus on
  one part of the country, and an expert has nothing left after the daily.

evidence: these come from the owner's own play, the owner's feedback on v2 and a comparison with
travle. usage: 22 visitors in the last month (vercel web analytics, december 2026).

## 2. goals

1. a first-time visitor can tell journy apart from other route games from one screenshot.
2. every finished daily shows the route and teaches one sourced fact.
3. a stuck player can get help without quitting and without spoiling the default game.
4. learners can practice one region, and experts get a second, harder puzzle every day.
5. people find it: at least 100 visitors a month, from 22 today (see [seo](seo.md)).
6. nothing regresses: saved stats, the main daily, speed and accessibility.

## 3. non-goals

| not in v3                          | why                                                          |
| ---------------------------------- | ------------------------------------------------------------ |
| leaderboard, accounts, any backend | journy is static and free to run; separate discussion        |
| shareable result image             | saved for later by the owner; the emoji text stays the share |
| play past journys (archive)        | its own release for the 04.07 anniversary                    |
| weak-spots practice                | tabled; f4 leaves room for it                                |
| tap-to-guess on the map            | rejected: busier ui, small states are hard to tap            |
| streak calendar                    | rejected: the stats we have are enough                       |
| changing the main daily's rules    | the daily is journy's identity                               |

## 4. players

- **the daily regular**: plays once a day on a phone, shares with friends, cares about the streak.
- **the learner**: wants to get better at us geography, uses practice.
- **the expert**: finds the daily easy and wants more.
- **the newcomer**: arrives from a shared link and decides within seconds whether to play.

## 5. principles (use these to settle arguments)

1. **keep the soul.** one daily, a simple input, emoji share, lowercase voice, vintage road trip.
2. **quiet by default.** hints, regions and the twist never add steps to the main daily.
3. **honest shares.** help is visible in the share text.
4. **the map is the star.** new visuals go on the map, not in new panels.
5. **small and readable.** plain engine functions, skeleton components as they are, no new runtime
   dependency without a written reason.

## 6. cross-cutting requirements

every feature must meet these. `x` ids are referenced from the specs.

- **x1 storage**: keep every v2 key and shape; only add optional fields or new keys. a save written
  by v3 must still load in v2.
- **x2 daily unchanged**: the main daily's puzzle for any date is the same before and after v3. the
  pinned dates in `daily.test.ts` must not change.
- **x3 speed**: initial javascript grows by at most 10 kb gzipped in v3.0 (v2: 102 kb). map data
  stays at or below 20 kb gzipped (v2: 11 kb). facts load after the first paint.
- **x4 accessibility**: lighthouse accessibility stays 100; meaning is never carried by color alone;
  everything works by keyboard; shapes keep at least 3:1 contrast in light and dark.
- **x5 reduced motion**: with `prefers-reduced-motion`, every animation is replaced by its end state.
- **x6 small phones**: every new screen passes `layout.spec.ts` at 320px and 375px.
- **x7 browsers**: chrome, safari (webkit) and firefox. the suite runs in
  all three.
- **x8 tests**: every feature ships with tests for its happy and unhappy paths, in all three browsers.
- **x9 docs**: each feature updates `CLAUDE.md`, the help dialog and the patch notes.

## 7. success metrics

baseline: 22 visitors a month. the project is on vercel's hobby plan, which counts visits and
referrers but not [custom events](https://vercel.com/docs/analytics/custom-events) (pro only), so we
can't measure hint or twist use. we judge those by feedback instead.

| metric                                        | how                        | target                   | when          |
| --------------------------------------------- | -------------------------- | ------------------------ | ------------- |
| monthly visitors                              | vercel web analytics       | ≥ 100; stretch 300       | release + 30d |
| visits from directories and shared links      | web analytics referrers    | at least 3 sources       | release + 30d |
| search impressions                            | google search console      | growing month over month | monthly       |
| returning players keep their stats            | storage tests + owner save | 100%                     | pre-release   |
| lighthouse mobile performance / accessibility | lighthouse, production     | ≥ 90 / 100               | each stage    |

## 8. release plan

**four stages, collected on `release/journy-v3`. nothing goes to `main` until every stage is done**, then v3
ships once as **v3.0.0**. each stage ends playable, tested in three browsers and checked on a vercel
preview, so any stage is a safe place to return to.

| step   | contents                                                                           | done when                        |
| ------ | ---------------------------------------------------------------------------------- | -------------------------------- |
| **m0** | ✅ v1 puzzle file and legacy code deleted, tests in 3 browsers, unhappy-path tests | done 2026-12-26                  |
| **m1** | ✅ f1 mockups                                                                      | owner picked the field notebook  |
| **m2** | **stage 1**: f1 map, f2 postcard + facts, seo                                      | specs pass, owner checks preview |
| **m3** | **stage 2**: f3 hints                                                              | specs pass, owner checks preview |
| **m4** | **stage 3**: f4 regions                                                            | specs pass, owner checks preview |
| **m5** | **stage 4**: f5 twist                                                              | specs pass, owner checks preview |
| **m6** | release v3.0.0: full regression, real iphone + android, a real v2 save, then merge | live and smoke tested            |

- **release day**: v3.0.0 goes live on **2027-01-01** (owner, 2026-12-27). twist #1 is that day.
- **fixed date**: the archive is planned for 2027-04-07 (challenge #731), ideally on the new look.
- production fixes don't wait for v3: they go to `main` as v2.0.x and are merged into this branch.
- if we run short on time, cut in this order: f5, f4, then f1's p1 items.

## 9. risks

| risk                                        | answer                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| hand-drawn effects are slow on phones       | bake the wobble into the map paths at build time; no live svg filters      |
| the redesign loses journy's identity        | mockups first; owner approval is a gate, not a courtesy                    |
| a wrong fact in a learning game             | a source for every fact, owner review before merge, a "report" link        |
| twist and hints complicate the state object | one `mode` value replaces the practice boolean before f5 adds a third mode |
| safari-only bugs (v2.0.1 was one)           | webkit in the suite, plus an iphone check before each release              |

## 10. changes from the earlier plan

the v2-era plan was checked against the real engine and map while writing these specs. four rules
changed:

1. **the hint shows shapes, not a compass.** the daily map already draws the start and the target
   in their real positions, so an arrow toward the target tells players nothing new. (f3)
2. **the twist's "avoid" state must sit on every shortest route.** with the old rule only 637 of
   2,791 candidate puzzles actually forced a longer route. (f5)
3. **the twist's "pass through" state is given, not guessed**, and par is computed differently. the
   old formula overstated the shortest answer for 1,225 of 3,866 candidates. (f5)
4. **facts rotate by least-recently-used state.** picking from the best route alone would show
   missouri about 50 times in 465 days and eight states never. (f2)

## 11. decisions

| #   | question                               | answer (owner, 2026-12-26)                      |
| --- | -------------------------------------- | ----------------------------------------------- |
| q1  | stages or all at once?                 | four stages, kept off `main` until all are done |
| q2  | compass or "lift the fog"?             | lift the fog                                    |
| q5  | which hint, and how many? (2026-12-27) | "a fork in the road", one per daily             |
| q3  | share marker                           | option a: a 💡 for the hint                     |
| q4  | vercel plan and visitors               | hobby; 22 visitors a month, goal at least 100   |
| q5  | webkit + firefox download              | approved, done                                  |
| q6  | which map direction?                   | **open**: after the m1 mockups                  |
