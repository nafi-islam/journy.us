# f4: practice by region

status: p0 and f4-r6 built, owner to check · size: m · stage 3 · depends on: f1 (map view box)

## why

practice draws from the whole country, so someone who mixes up new england states can play for a long
time before seeing one.

## stories

- as a learner, i want to practice only the northeast so that i fix my weak area.
- as a learner on a phone, i want the map zoomed in so that i can see small states.

## regions

the four [u.s. census bureau regions](https://www2.census.gov/geo/pdfs/maps-data/maps/reference/us_regdiv.pdf),
which cover all 48 states exactly once. delaware and maryland officially count as south, which the ui
mentions once.

| region    | states | puzzles | states in between (2 / 3 / 4) |
| --------- | ------ | ------- | ----------------------------- |
| northeast | 9      | 9       | 7 / 2 / 0                     |
| midwest   | 12     | 22      | 16 / 6 / 0                    |
| south     | 16     | 56      | 34 / 18 / 4                   |
| west      | 11     | 11      | 10 / 1 / 0                    |

counts are pairs, ignoring direction, computed with the real graph. pairs with a single state in between
are left out: the first build had them and they were too easy (owner feedback, 2026-12-27).

## requirements

### p0

**f4-r1 pick a region.** in practice, choose all, northeast, midwest, south or west.

- [x] all five choices are visible in a row right above the map they change (a dropdown under the guess box
      felt out of place)
- [x] visible only in practice; the default is all, which behaves exactly like today
- [x] changing it starts a new puzzle right away; the choice is remembered on this device

**f4-r2 the puzzle stays inside.** start, target and the best route are all in the region.

- [x] par, win, loss and the 🟩🟧🟥 guide use the region's own map. 5 pairs (3 midwest, 2 south) have a
      shorter route through another region, so using the full map would score them wrong
- [x] the autocomplete only offers the region's states
- given a real state outside the region, when it's guessed, then a message says so and no guess is used
- [x] budget stays par + 3

**f4-r3 zoomed map.** the map frames the region with a margin; neighboring states are faint context.

- [x] every state in the northeast is at least 12px wide at 320px, except where its real shape can't be;
      list exceptions in the test (only rhode island, 9px)

**f4-r4 no quick repeats.** a pair doesn't come back until the region's list is used up (per visit).

### p1

- **f4-r5** a "region complete" message after the last puzzle in a region.
- **f4-r6** direction is random, so a pair can show up either way around on the next pass.

### p2

- weak spots: the puzzle picker should accept a weight per pair later.

## engine and code

- `engine/regions.ts`: the region lists, `getRegionGraph(region)`, `getRegionPool(region)`.
- every engine function already takes a graph, so the rules need no change.
- `map/view.ts` works out the zoomed frame. lines and marks keep their size.
- a new `journySettings` key remembers the region.

## test plan

- unit: 48 states exactly once, each region connected, pool sizes in the table, routes stay inside.
- browser: switch region, guess outside the region, reload, switch back to the daily mid-puzzle.
