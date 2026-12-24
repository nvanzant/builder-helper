# Ascension Builder Helper

Helps someone who doesn't code build an app properly with Claude, rescue one that's broken or stuck, or check it's safe to launch.

It adds one skill, which holds the whole guide and works offline. Claude does the engineering in a test copy with made-up data, and brings the person only the decisions that are theirs. It asks before it spends money, contacts anyone, uses real people's information, deletes anything or puts anything online. It keeps a plain-language `PROGRESS.md` in the project, so a new chat can carry on.

Before launch, Claude can copy `ready.mjs` into the project. It runs the commands listed in the project's own `launch-check.json`, prints READY or NOT READY, and sends nothing anywhere.

Nothing leaves your computer except what Claude itself sends. Privacy policy: https://ascension.plus/privacy

```
/plugin install ascension-builder-helper --marketplace nvanzant/builder-helper
```
