# AGENTS.md

instructions for ai coding agents. the full guide is [`CLAUDE.md`](CLAUDE.md): read it before changing
anything. people should start with [`CONTRIBUTING.md`](CONTRIBUTING.md).

- check your work: `npm run check && npm run lint && npm run test:unit`, then `npm run test:e2e`
- planned work lives in [`specs/`](specs/). don't build a feature whose spec isn't approved
- never change localStorage keys or shapes, `DAILY_SALT` or the daily generator
- don't push, merge or open a pull request unless the person you work for asked for it
