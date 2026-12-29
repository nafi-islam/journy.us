# contributing to journy

thanks for helping! small, focused pull requests are the easiest to say yes to.

## before you start

- for a bug, open an issue with the steps to see it. for a feature, open an issue first so we can agree
  on it. what's planned is in [`specs/`](specs/).
- read [`CLAUDE.md`](CLAUDE.md): how the game works, where things live and the conventions.

## before you open a pull request

```sh
npm run check && npm run lint && npm test
```

- add tests for what you changed: the case that works and the ways it can go wrong.
- one topic per pull request, commits like `fix: lowercase summary`.
- never change saved data keys or the daily generator (see `CLAUDE.md`). players' stats and everyone's
  daily depend on them.

## ai-assisted work

using ai tools is welcome. the same bar applies to all code, and a person is always responsible:

- **say so** in the pull request: which tool, and what it did.
- **understand it.** you can explain every line and you ran the checks yourself.
- **write the description and review replies in your own words.**
- **no unattended agents** opening issues, pull requests or comments.
- facts about states need a real source that you opened and read.
