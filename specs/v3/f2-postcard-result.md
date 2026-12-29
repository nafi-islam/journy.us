# f2: postcard result + state facts

status: **built 2026-12-26, waiting for the owner's check on a phone** · size: m · stage 1 · depends on: f1 (route drawing)

## why

the end of the game is when players are most curious and most likely to share. today they get a stats table.

## stories

- as a daily regular, i want my result to feel like a small reward so that i come back tomorrow.
- as a learner, i want one interesting fact about a state on the route so that it sticks.
- as a newcomer, i want a shared link to look like a game so that i tap it.

## requirements

### p0

**f2-r1 postcard result.** finishing a daily or practice game opens a postcard.

- [x] headline "greetings from <target>" on a win; a kind "wish you were here" version on a loss
- [x] shows guesses used, par, the player's route and the best route, and the fact (r2)
- [x] daily: share is the main button; practice: play again is the main button
- [x] all-time stats and the guess distribution stay one tap away and look the same as today
- [x] the header's statistics button still opens the stats at any time
- [x] works at 320px without cut-off text, including "greetings from north carolina"

**f2-r2 one fact per game.**

- given today's daily, then every player sees the same fact, about the start, the target or a state on
  the day's best route
- given a practice game, then the fact is about a random state from that route
- [x] daily rotation: from those states, take the one shown least so far in the current 465-day cycle,
      then alternate its facts. simulated over 465 days, every state appears 8–11 times
- [x] the fact names its source, with a link that opens in a new tab
- [x] facts are in their own file, loaded after the first paint; if it fails, the postcard shows without one

**f2-r3 fact quality.** at least 2 facts for each of the 48 states (96 or more).

- [x] each has: state, text (140 characters or fewer), source name, source url. the check date is one constant for the whole file
- [x] sources: usgs, national park service, census bureau, library of congress or an official state
      site (britannica was dropped: its pages can't be opened to check them). never wikipedia, blogs or travel sites
- [x] evergreen: no populations, current records, office holders or prices
- [x] written in our own words, in journy's lowercase voice (proper names keep their spelling rules)
- [x] every fact is matched to the exact sentence on its source page. the owner asked for this instead of
      reviewing the list by hand (2026-12-26)
- [x] a test checks every state has 2 facts, the length, and that the url is on the allowed list

**f2-r4 share text unchanged.** same three lines as today (f3 adds its marker later).

### p1

- **f2-r5** ✅ a proper 1200 × 630 link preview image. today's preview uses the square app icon.
- **f2-r6** ✅ a "something wrong?" link next to the source that opens a github issue.

### p2

- a shareable postcard image. keep the postcard layout self-contained so it could be exported later.

## open details

- the lowercase voice vs state names: state names stay capitalized everywhere, as they are now.
- content work: draft in batches of 12 states, so review comes in small sittings.

## test plan

- unit: rotation is deterministic, only uses eligible states, and meets the 8–11 spread.
- browser: win, sub-optimal win, loss, practice; share text is byte-for-byte v2's; missing facts file.
