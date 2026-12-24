# Builder helper

Free guidance that helps your own AI agent take you from an idea to a product people can safely use. You don't need to know how to code. Your agent does the engineering and checks its own work. You make the decisions that are yours, in everyday words. It works with any coding agent that can connect to an MCP server or read a web page.

It covers choosing what to build, designing it, keeping costs under control, finding bugs, proving the rules that matter, checking safety before anyone else uses it, launching and growing.

## Use it

**Any coding agent, nothing to install.** Open [ascension.plus/builder](https://ascension.plus/builder), copy the message and paste it into your coding agent, such as Claude Code or Codex. An ordinary chat can talk through your idea, but it can't build, test or repair it.

**Already stuck?** The same page has a second message for an app that's broken, going in circles or scary to launch.

**Connect the helper.** Add this address as a remote MCP server (Streamable HTTP, no sign-in):

```
https://ascension.plus/mcp
```

In Claude Code:

```sh
claude mcp add --transport http builder-helper https://ascension.plus/mcp
```

**Run it yourself.** You need Node 22.12 or newer.

```sh
npm ci --ignore-scripts
claude mcp add --transport stdio builder-helper -- node "/absolute/path/to/builder-helper/server.mjs"
```

**Claude plugin.** The `plugin` folder holds a skill with the full guide, the launch check and the connection above. In Claude Code:

```sh
claude plugin marketplace add nvanzant/builder-helper
claude plugin install ascension-builder-helper@ascension-plus
```

## What it can do

| Tool | What it returns |
| --- | --- |
| `guide_me` | Guidance for one stage, such as `start`, `rescue`, `design`, `prove`, `safety` or `launch` |
| `read_guide` | One chapter in depth, with links to primary sources |
| `find_tools` | Matching tools from a curated catalog, for a general term such as "weather" |

All three only read built-in text. The helper can't see your files, browse the web, change anything or spend money.

## Check that a product is ready

`ready.mjs` runs a project's proofs, click-throughs and eight safety checks, and prints READY or NOT READY in plain words. A missing, failed or skipped check blocks launch. It has no dependencies and sends nothing anywhere. It runs commands from your project, so read `launch-check.json` first.

```sh
node ready.mjs --start
node ready.mjs
```

It can't tell whether a test is a good one. Passing lowers the risk, and doesn't prove a product is secure.

## See a rule proved

The [example](example) folder holds a tiny shop. One command proves its refund rule for every order of events, then clicks through the page in a real browser. It also includes a broken version, so you can watch both checks catch it.

## Privacy

The hosted address receives the stage name, chapter name or search term your agent sends. It doesn't save them. Don't send personal details, customer data or passwords. See the [privacy policy](https://ascension.plus/privacy).

## Limits

The guidance is general. It isn't legal, financial or security advice, and passing its safety checks doesn't prove a product is secure. Prices and rules change, so check the linked sources.

## Develop

```sh
npm ci --ignore-scripts
npm test
```

`start.md` holds the stages, `chapters.json` the chapters and `tools.mjs` the catalog. After editing `start.md`, run `npm run sync` to update the copies in `guide.json` and the plugin.

## Support

The helper is free. For hands-on help, Ascension Plus offers private consulting at US$160 an hour: contact@ascension.plus.

MIT licensed. © 2026 Ascension Plus Consulting Inc.
