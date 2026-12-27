# how we use these specs

v3 is spec driven: the spec is agreed first, then built, then checked against.

1. **draft** → the spec is written. open questions are listed, never guessed.
2. **approved** → the owner signs off. only then does code start.
3. **building** → tests are named after requirement ids (e.g. `f3-r2: ...`), so every must-have has
   at least one test. if the code needs to differ, change the spec first, in the same branch.
4. **shipped** → the lasting decisions move into `CLAUDE.md`, and the status line says which version.

**priorities**: p0 = can't ship without it. p1 = should have, can follow in a patch. p2 = not now,
but don't block it.

## branches

`release/journy-v3` is the stable version of v3: only finished specs that the owner has checked. each
spec is built on its own branch, numbered in the order of the specs, and starts from the release branch.

| branch                | spec                                          | status                      |
| --------------------- | --------------------------------------------- | --------------------------- |
| `feature/journy-v3.1` | [f1 field notebook map](f1-road-atlas-map.md) | merged into the release     |
| `feature/journy-v3.2` | [f2 postcard result](f2-postcard-result.md)   | merged into the release     |
| `feature/journy-v3.3` | [f3 hints](f3-hints.md)                       | built, owner to check       |
| `feature/journy-v3.4` | [f4 practice regions](f4-practice-regions.md) | approved, next              |
| `feature/journy-v3.5` | [f5 twist daily](f5-twist-daily.md)           | approved                    |
| `feature/journy-v3.6` | [seo](seo.md)                                 | p0 live in v2.0.2, p1 later |

1. start: `git switch -c feature/journy-v3.3 release/journy-v3`
2. build the spec, run every test and let the owner check the vercel preview.
3. merge into the release branch with a merge commit (`--no-ff`), so the history shows each spec as one
   block: `feat: merge v3.3 (hints) into release/journy-v3`.
4. fixes on `main` (v2.0.x) are merged into the release branch, then into the open feature branch.
5. when every spec is in, `release/journy-v3` goes to `main` through one pull request, tagged `v3.0.0`.

the branch numbers follow the specs. they are not versions: `package.json` only changes at a release.
the [prd](prd.md) is approved.
