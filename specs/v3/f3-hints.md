# f3: hints

status: rebuilt as "a fork in the road", owner to check · size: s · stage 2 · depends on: f1 (fog)

## why

a stuck player can only guess randomly or quit. the 🟩🟧🟥 guide says whether a guess was good, not where
to go next.

## stories

- as a daily regular who is stuck, i want a nudge so that i can finish and keep my streak.
- as a purist, i want hints to stay out of my way so that the game is the same as always.
- as someone comparing results, i want to see that a friend used a hint so that it's fair.

## the hint: a fork in the road

one tap on 💡 sketches **two unnamed shapes** on the map, next to where the player is. one helps, the other
is a tempting neighbor that doesn't. the player still has to name them and choose.

- **one per daily**, so when to use it is a decision. practice has as many as you like, one at a time.
- **no steps and no words**: no confirm panel, no levels, no messages.

### what we tried first (owner feedback, 2026-12-27)

| version                                      | why it was dropped                                           |
| -------------------------------------------- | ------------------------------------------------------------ |
| "how far?", then "lift the fog" (built)      | clunky, lackluster                                           |
| pick your hint / ask a local / shine a light | clunky / linear and chatty / hard on a phone                 |
| a fork in the road, three per puzzle         | too easy: two already cover most of a route of 3 to 5 states |

## requirements

### p0

**f3-r1 opt in.** a 💡 button under the guess input. it shows the shapes right away, then is greyed out. it is
hidden once the game is over.

**f3-r2 where the shapes appear.** next to the latest guess that is on a shortest way to finish, counting
every state already named as free. towards the target first; if that side is done, back towards the start.
with no useful guess, next to the start.

- given utah to tennessee, when nebraska is guessed and 💡 is pressed, then missouri and iowa appear
- given montana is guessed after nebraska, then it is still missouri and iowa: montana doesn't help
- [ ] the hint works before the first guess

**f3-r3 a fair decoy.** the neighbor with the fewest states to go; a tie goes to the closest on the map.

- [ ] it never scores 🟩 (it isn't on any shortest route of the puzzle)
- [ ] if no neighbor fits, both shapes help, or there is only one shape (always when starting in maine)

**f3-r4 the shapes after a guess.** a named shape becomes a normal guess. the other one stays while it can
still help, and goes away when it can't. all of them go away when the game ends.

**f3-r5 no guess cost.** hints don't use a guess, change win rules, streaks or the distribution.

**f3-r6 honest share.** the first line gets a 💡; without a hint it is exactly today's text.

```
journy #629 4/6 💡
🟩🟧🟩🟩
https://www.journy.us/
```

**f3-r7 saved.** a reload keeps the hint used and its shapes.

- [ ] optional `hintsUsed` and `hintStates` on today's progress, optional `hintsUsed` on the result. a game
      without hints is saved exactly as before, and damaged values count as not used

**f3-r8 no names.** the shapes have no names in the page. screen readers hear that they appeared.

### p1

- **f3-r9** practice: unlimited, one hint at a time (the button is greyed out while shapes show).

## known limits

- a player who can't name either shape is still stuck until they guess something else.
- an outline helps little without sight. a spoken hint would have to name or describe the state.

## test plan

- unit: which shapes for the examples above; over 465 dailies, one shape always helps and the decoy is never
  green; when shapes stay or go; damaged saved data; share text.
- browser: full hint flow, wrong choice, reload in the middle, finished game, practice, short phone, a run
  without hints saved as before.
