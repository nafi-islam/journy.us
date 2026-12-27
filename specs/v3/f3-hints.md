# f3: hints

status: built, owner to check · size: s · stage 2 · depends on: f1 (fog)

## why

a stuck player can only guess randomly or quit. the 🟩🟧🟥 guide says whether a guess was good, not where
to go next.

## stories

- as a daily regular who is stuck, i want a nudge so that i can finish and keep my streak.
- as a purist, i want hints to stay out of my way so that the game is the same as always.
- as someone comparing results, i want to see that a friend used hints so that it's fair.

## the hints

| order | hint             | what it does                                                                                     |
| ----- | ---------------- | ------------------------------------------------------------------------------------------------ |
| 1     | **how far?**     | every guess, past and future, shows its distance to the target: "3 away"                         |
| 2     | **lift the fog** | shows the unnamed outlines of every state bordering your furthest point on the way to the target |

**why not the compass?** the daily map already shows where the target is, so an arrow pointing at it adds
nothing. lifting the fog shows shapes the player can't see, fits the theme, and still leaves them to name
the state. it differs from travle, which offers the next outline, all outlines, or initials.

"furthest point" = among the start and the guesses connected to it, the state closest to the target.
ties go to the most recent guess. most states have 3 to 6 neighbors, so the hint narrows the choice without
giving the answer (the exception is maine, which has a single neighbor).

## requirements

### p0

**f3-r1 opt in.** a 💡 button near the guess input. nothing about hints shows until it is pressed.

- given a game in progress, when 💡 is pressed, then the next hint is described with a confirm step, so
  nobody uses one by accident
- [ ] at most 2 per daily, in order; hidden once the game is over
- [ ] hint 1 needs at least one guess first; before that the button explains why

**f3-r2 how far.** distance = borders to cross to reach the target. next to it = "1 away".

**f3-r3 lift the fog.** outlines appear on the map, with no names in the page or for screen readers.

- [ ] the outlines stay for the rest of the game but do not move with later guesses
- [ ] the start, target and guessed states are never re-outlined
- [ ] a line under the guess input says the count and the state: "5 unnamed states border ohio". it takes
      the focus, so screen readers hear it
- [ ] the outlines go away when the game ends, so they are never confused with the best route's states

**f3-r4 no guess cost.** hints don't use a guess, change win rules, streaks or the distribution.

**f3-r5 honest share.** the first line gets one 💡 per hint; without hints it is exactly today's text.

```
journy #629 4/6 💡💡
🟩🟧🟩🟩
https://www.journy.us/
```

this needs no explaining and matches the emoji row. with a maximum of two, it never gets long.

**f3-r6 saved.** a reload keeps the hints used and what they showed.

- [ ] optional `hintsUsed` and `fogLiftedFrom` on today's progress, optional `hintsUsed` on the result. a game without
      hints is saved exactly as before, and damaged values count as not used

### p1

- **f3-r7** practice: unlimited, no confirm step, plus a "always show distance" setting. lift the fog is
  hidden there, since practice already shows the whole map.

## test plan

- unit: distance for all pairs; furthest point with none, some and disconnected guesses; share text for 0, 1, 2.
- browser: full hint flow, reload in the middle, finished game, purist run identical to stage 1.
