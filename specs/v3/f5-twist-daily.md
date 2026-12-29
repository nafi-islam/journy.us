# f5: twist daily

status: done (p0 and p1) · size: m · stage 4 · depends on: f1, f2; reuses the daily generator

## why

experts finish the daily quickly and have nothing left. a second daily with one extra rule gives them a
challenge while the main daily stays the same for everyone.

## stories

- as an expert, i want a harder puzzle each day so that journy stays interesting.
- as a daily regular, i want the twist to be optional so that my streak and stats aren't affected.
- as two friends who both play it, we want the same twist so that we can compare.

## the two twists

|         | **detour**                                         | **scenic route**                                               |
| ------- | -------------------------------------------------- | -------------------------------------------------------------- |
| prompt  | "from x to y, but missouri is closed"              | "from x to y, with a stop in kansas"                           |
| rule    | the route can't use the closed state               | the route must reach the stop                                  |
| par     | shortest route on the map without the closed state | states between start and stop + states between stop and target |
| win     | guesses connect start to target                    | guesses connect the start, the stop and the target             |
| puzzles | 637 (354 different pairs, 28 closed states)        | 3,370 (620 different pairs, 42 stops)                          |

## requirements

### p0

**f5-r1 its own daily.** opens after the main daily is finished, won or lost.

- given an unfinished main daily, then the twist is shown as locked, with the reason
- given a finished one, then the postcard and the mode picker offer today's twist
- [x] never opens on its own. practice stays available as it is today

**f5-r2 fair puzzles.** all generated twists have par 3–5 and a budget of par + 3.

- [x] detour: the closed state is on **every** shortest route, so it always forces a longer one, and the
      target can still be reached. the pair has at least 2 states in between without the twist
- [x] scenic route: the stop is not on any shortest route, adds 1–2 states, is not next to the start or
      target, and par is the true minimum (no shared stretch that makes a shorter answer possible)
- [x] a unit test checks these for every puzzle in both lists

**f5-r3 same for everyone, forever.** chosen from the date, like the main daily, with its own salt.

- [x] types alternate day by day; no pair repeats within 60 days; the same closed state or stop doesn't
      repeat within 7 days (missouri alone is 19% of detours, so this needs a rule)
- [x] never the same pair as that day's main daily, in either direction
- [x] rolls over at the player's local midnight. twist #1 is the v3.0.0 release day, 2027-01-01, and it's a detour.
      earlier days only exist on previews and are all #0

**f5-r4 playing it.**

- given a detour, when the closed state is guessed, then a message says it's closed and no guess is used
- given a scenic route that connects start and target but misses the stop, then the game continues and says
  the stop is missing
- [x] both have a color in the prompt and on the map: the stop is purple with a star, the closed state is berry
      with a bar (not red: that's the route and the hint). the stop is given, not guessed
- [x] 🟩 = on a best route under the twist's rule; 🟧 = next to one; 🟥 = neither

**f5-r5 separate records.** own played, win rate, streak and distribution. nothing touches the main stats.

- [x] new keys `journyTwistStats` and `journyTwistProgress`, same shapes as the daily's
- [x] share text: `journy detour #12 4/7` or `journy scenic #13 5/7`, then the emoji row and the link
- [x] a finished twist can be shared from its postcard and from its stats, like the daily

### p1

- **f5-r6** hints work in the twist, with the same limits and share marker.
- **f5-r7** `npm run puzzles` prints twists too.

## engine and code

- before this feature, replace the `practiceMode` boolean in `game.svelte.ts` with
  `mode: 'daily' | 'practice' | 'twist'`, as its own commit with no behavior change.
- `engine/twist.ts`: both lists, the date picker and `evaluateTwist`. `evaluateGame` stays untouched.
- detours reuse the existing rules by passing a graph without the closed state. scenic routes need their
  own win check, since the stop must be connected too.
- settings changes from an on/off switch to a three-way picker (skeleton's segmented control).

## test plan

- unit: every candidate in both lists, a few pinned dates, 465 days of spacing rules, the win check with
  the stop missing, reached last, or beyond the target.
- browser: locked → unlocked, both types won and lost, share text, main stats unchanged, reload.
