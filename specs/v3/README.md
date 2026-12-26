# how we use these specs

v3 is spec driven: the spec is agreed first, then built, then checked against.

1. **draft** → the spec is written. open questions are listed, never guessed.
2. **approved** → the owner signs off. only then does code start.
3. **building** → tests are named after requirement ids (e.g. `f3-r2: ...`), so every must-have has
   at least one test. if the code needs to differ, change the spec first, in the same branch.
4. **shipped** → the lasting decisions move into `CLAUDE.md`, and the status line says which version.

**priorities**: p0 = can't ship without it. p1 = should have, can follow in a patch. p2 = not now,
but don't block it.

**status**

| spec                                          | status               |
| --------------------------------------------- | -------------------- |
| [prd](prd.md)                                 | draft                |
| [f1 road-atlas map](f1-road-atlas-map.md)     | draft                |
| [f2 postcard result](f2-postcard-result.md)   | draft                |
| [f3 hints](f3-hints.md)                       | draft                |
| [f4 practice regions](f4-practice-regions.md) | draft                |
| [seo](seo.md)                                 | p0 shipped in v2.0.2 |
| [f5 twist daily](f5-twist-daily.md)           | draft                |
