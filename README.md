<a href="https://ascension.plus/builder"><img src="page/art/share.jpg" alt="Build something that lasts."></a>

# Builder helper

A free guide that helps your coding agent build your app properly, rescue one that's stuck, or check it's safe to launch. You don't need to know how to code. You make the decisions, and your agent does the engineering and shows you what it tried.

## Use it

Go to **[ascension.plus/builder](https://ascension.plus/builder)**, copy a message and paste it into a coding agent such as Claude Code or Codex. There is nothing to install.

**Or connect it,** so your agent can look things up as it works. Add this address as an MCP server. There's nothing to sign in to.

```
https://ascension.plus/mcp
```

In Claude Code:

```sh
claude mcp add --transport http builder-helper https://ascension.plus/mcp
```

**Or add the Claude Code plugin,** which holds the whole guide and works offline.

```sh
claude plugin marketplace add nvanzant/builder-helper
claude plugin install ascension-builder-helper@ascension-plus
```

## What's inside

- **[The guide](start.md).** One page that sets the rules, and [short parts](guide) for rescue, ideas, design, building, proof, safety, launch, growth, costs, payments and AI.
- **[The launch check](ready.mjs).** Runs a project's own rules, click-throughs and eight safety checks, then says READY or NOT READY. A missing, failed or skipped check means not ready. It needs only Node.js and sends nothing anywhere.
- **[The practice shop](example).** One rule proved for every order of events, then clicked through in a real browser. It includes a broken version, so you can watch both checks catch it.

## What it can't do

Passing the checks lowers the risk. It doesn't prove a product is secure, and this isn't legal, financial or security advice.

The connection has one tool, `guide`, which returns one part of the guide. It can't see your files, change anything or spend money. It receives only the name of the part, and we don't save it. Here is the [privacy policy](https://ascension.plus/privacy).

## Work on it

You need Node.js 22.12 or newer.

```sh
npm ci --ignore-scripts
npm run build      # after changing start.md, guide/ or ready.mjs
npm test
npm run preview    # the page, the guide and the MCP address on your computer
npm run links      # every outside link still answers
npm run live       # ascension.plus matches this folder
```

The words live in `start.md` and `guide/`. Everything else is made from them. Parts never change name and never disappear, because people keep these addresses in their projects.

## Help

Rather build it with someone? Private help from Ascension Plus is US$160 an hour: contact@ascension.plus.

[MIT license](LICENSE). The Ascension Plus name and logo aren't part of it.
