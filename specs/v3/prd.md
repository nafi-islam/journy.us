# journy v3 prd

status: **draft, waiting for owner review** · date: 2026-12-26 · branch: `feature/journy-v3`

this is the product plan for v3: what we build, why, and in what order. each feature has its own
spec with testable requirements:

| spec                                          | feature                       | size | release |
| --------------------------------------------- | ----------------------------- | ---- | ------- |
| [f1-road-atlas-map](f1-road-atlas-map.md)     | road-atlas map + route reveal | l    | v3.0    |
| [f2-postcard-result](f2-postcard-result.md)   | postcard result + state facts | m    | v3.0    |
| [f3-hints](f3-hints.md)                       | opt-in hints                  | s    | v3.1    |
| [f4-practice-regions](f4-practice-regions.md) | practice by region            | m    | v3.2    |
| [f5-twist-daily](f5-twist-daily.md)           | twist daily for experts       | m    | v3.3    |

## 1. problem

journy v2 fixed the foundation, but the game itself still plays like v1. three gaps remain:

- **it doesn't look like its own game.** the map is flat gray shapes, and the closest alternative
  ([travle usa](https://travle.earth/usa)) has the same core puzzle plus hints.
- **the ending is flat.** finishing opens a stats dialog. players never see their route drawn, and
  a game made to teach geography teaches nothing at the moment players are most curious.
- **one difficulty fits nobody perfectly.** a stuck player has no help, a learner can't focus on
  one part of the country, and an expert has nothing left after the daily.

evidence: these come from the owner's own play, the owner's feedback on v2 and a comparison with
travle. we have no player research or usage numbers yet (see section 7).

## 2. goals

1. a first-time visitor can tell journy apart from other route games from one screenshot.
2. every finished daily shows the route and teaches one sourced fact.
3. a stuck player can get help without quitting and without spoiling the default game.
4. learners can practice one region, and experts get a second, harder puzzle every day.
5. nothing regresses: saved stats, the main daily, speed and accessibility.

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
- **x7 browsers**: chrome, safari (webkit) and firefox. the suite only runs in chrome today, so
  adding webkit and firefox is part of m0.
- **x8 docs**: each feature updates `CLAUDE.md`, the help dialog and the patch notes.

## 7. success metrics

we have no baseline. vercel web analytics counts visits today, and custom events (hint used, twist
played) need a [pro or enterprise plan](https://vercel.com/docs/analytics/custom-events). until the
owner confirms the plan and shares four weeks of visit numbers, the usage targets below are
**hypotheses**.

| metric                                          | how                        | target                | when         |
| ----------------------------------------------- | -------------------------- | --------------------- | ------------ |
| returning players keep their stats              | storage tests + owner save | 100%                  | pre-release  |
| daily visitors, 4 weeks before vs after         | vercel web analytics       | no drop; stretch +15% | v3.0 + 30d   |
| visits from shared links                        | web analytics referrers    | up from baseline      | v3.0 + 30d   |
| lighthouse mobile performance / accessibility   | lighthouse, production     | ≥ 90 / 100            | each release |
| players who finish the daily and open the twist | custom event (pro only)    | ≥ 20%                 | v3.3 + 30d   |
| dailies that use a hint                         | custom event (pro only)    | 5–30%                 | v3.1 + 30d   |

a hint rate above 30% would mean the daily is too hard; below 5%, that the button isn't noticed.

## 8. release plan

ship in four releases rather than one big one. each is playable on its own, easy to roll back, and
tells us something before the next.

| step   | contents                                                                                                  | done when                                  |
| ------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| **m0** | v2.0.2: delete the v1 puzzle file, its generator and the legacy code path; add webkit + firefox test runs | suite green in 3 browsers                  |
| **m1** | f1 mockups (2–3 static directions)                                                                        | owner picks one                            |
| **m2** | f1 build + f2 fact drafting in parallel                                                                   | f1 acceptance passes                       |
| **m3** | f2 build, then **release v3.0**                                                                           | preview checked on a real iphone + android |
| **m4** | f3, **release v3.1**                                                                                      | f3 acceptance passes                       |
| **m5** | f4, **release v3.2**                                                                                      | f4 acceptance passes                       |
| **m6** | f5, **release v3.3**                                                                                      | f5 acceptance passes                       |

- **why v3.0 is f1 + f2**: together they are the redesign, which is what makes this a major version.
  f3–f5 are additions, so they are minor versions under our semver rule.
- **fixed date**: the archive is planned for 2027-04-07 (challenge #731). v3.0 should be live first
  so the anniversary launches on the new look.
- **branches**: `feature/journy-v3` carries v3.0. each later feature branches from `main`.
- if we run short on time, cut in this order: f5, f4, then f1's p1 items. never cut m0.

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

1. **hint 2 is "lift the fog", not a compass.** the daily map already draws the start and the target
   in their real positions, so an arrow toward the target tells players nothing new. (f3)
2. **the twist's "avoid" state must sit on every shortest route.** with the old rule only 637 of
   2,791 candidate puzzles actually forced a longer route. (f5)
3. **the twist's "pass through" state is given, not guessed**, and par is computed differently. the
   old formula overstated the shortest answer for 1,225 of 3,866 candidates. (f5)
4. **facts rotate by least-recently-used state.** picking from the best route alone would show
   missouri about 50 times in 465 days and eight states never. (f2)

## 11. open questions

| #   | question                                                             | who   | blocks        |
| --- | -------------------------------------------------------------------- | ----- | ------------- |
| q1  | four releases (recommended) or everything at once as v3.0?           | owner | m2 planning   |
| q2  | replace the compass hint with "lift the fog"?                        | owner | f3            |
| q3  | share marker: `💡💡` (recommended) or `💡2`?                         | owner | f3            |
| q4  | which vercel plan is the project on, and what are the visit numbers? | owner | metrics only  |
| q5  | approve the playwright webkit + firefox download?                    | owner | m0            |
| q6  | which map direction?                                                 | owner | f1 (after m1) |
