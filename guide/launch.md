# Launch

Finish [prove](https://ascension.plus/guide/prove.md) and [safety](https://ascension.plus/guide/safety.md) first.

## Run the check

`ready.mjs` runs every rule, journey and safety check together, and says READY or NOT READY. Use the copy that came with this guide, or get it from https://ascension.plus/ready.mjs. Read it before you run it. It needs Node.js, sends nothing anywhere, and runs only the commands you list.

```
node ready.mjs --start    writes launch-check.json for you to fill in
node ready.mjs            runs it
```

Fill it in with commands that really test each thing. Part of one looks like this:

```json
{
  "rules": [{ "never": "two families get the same time", "check": "node prove.mjs" }],
  "journeys": [{ "name": "book a lesson, then cancel it", "check": "npx playwright test booking" }],
  "safety": {
    "other-people": { "check": "npx playwright test other-people" },
    "tricked-ai": { "notNeeded": "It has no AI." },
    "undo": { "tried": "Restored last night's backup into a test copy.", "saw": "All 14 test bookings.", "on": "2026-01-31" }
  }
}
```

Show the person the report word for word. If it says NOT READY, fix the cause and run it again. Never edit the script or weaken a check to change the answer. Anything it lists for them to judge is theirs to accept or refuse.

## Ask

Before you ask for their yes, make sure these are true, or tell them which are not:

- They know what it will cost each month, and what stops a runaway bill.
- They know what information it collects and why. It asks before it tracks anyone, and people can get their information or have it deleted. If the law where their customers live asks for more, they need proper advice.
- Someone gets told when it breaks, and customers have a way to ask for help.
- You can go back to the version before this one, and you have tried it.
- It opens quickly on an ordinary phone and still does with as much data as they expect in a year.
- If strangers should find it, each public page has its own title and description, its words are in the page before any script runs, and nothing tells search engines to stay away. If it's private, check the opposite.

Then ask plainly: "Shall I put this version online?" Wait for the answer.

## Go live, then look

Start with a few people if you can. Open the live version yourself and do the main journey without using anyone's real money or data. Tell them what you saw. Check that emails arrive and don't land in spam. Break something harmless on purpose, and make sure the warning reaches someone.

Look again after an hour, a day and a week: errors, failed payments, the bill, and whether people finish the main journey. If private data shows up in the wrong place or someone is charged twice, go back to the last version first and look for the cause after.

## Hand it over

Have them use it once while you say nothing. Make sure they can close it, open it again and find their work. Show them where their data lives, how to take a copy and how to stop every cost. They should be able to keep using it if they never speak to you again.
