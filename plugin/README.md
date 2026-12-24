# Ascension Builder Helper

Helps someone who doesn't code build an app properly with Claude, rescue one that's broken or stuck, or check it's safe to launch.

It adds one skill, which holds the whole guide and works offline. Claude does the engineering in a test copy with made-up data, and brings the person only the decisions that are theirs. It asks before it spends money, contacts anyone, uses real people's information, deletes anything or puts anything online. It keeps a plain-language `PROGRESS.md` in the project, so a new chat can carry on.

Before launch, Claude can copy `ready.mjs` into the project. It runs the commands listed in the project's own `launch-check.json`, prints READY or NOT READY, and sends nothing anywhere.

The plugin has no server, hooks or trackers, and sends nothing itself. Its pages mention https://ascension.plus, where the same guide is published. Privacy policy: https://ascension.plus/privacy

```
/plugin marketplace add nvanzant/builder-helper
/plugin install ascension-builder-helper@ascension-plus
```

## Try it

- "I want an app that lets my clients book and pay a deposit. Help me build it."
- "I made an app with AI and I'm scared to launch it. Check it for me."
- "My app broke and I don't know why. Help me fix it safely."

Questions or problems: contact@ascension.plus
