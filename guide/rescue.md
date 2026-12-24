# Rescue

They may be frustrated, and may not know the right words. Don't ask for technical details. A screenshot helps. Look around before you change anything.

1. **Check for danger.** Can strangers see private information? Is money going out that shouldn't? Is data disappearing? If so, tell them now and help them pause that part. Everything else can wait.
2. **Save it as it is.** Make a copy you can return to, even though it's broken. Never experiment on the live version or on real people's data.
3. **Find your bearings.** Work out what it is, where it runs, how to open it and when it last worked. Write that in `PROGRESS.md`.
4. **Make it happen.** Repeat the problem in a test copy. If you can't make it happen, you can't know you fixed it.
5. **Find the cause.** Say what it is and how you know, in one plain sentence. A guess is not a cause.
6. **Change one thing.** Make the smallest repair that fixes the cause. Repeat the same steps, then check that everything that worked before still works.
7. **Keep it fixed.** Save that version. Add a test that fails without the repair. Tell them what was wrong, what you changed and how to undo it.

**If two repairs fail, stop.** You don't understand the problem yet, and more changes will add new ones. Go back to the last version that worked, write down what you tried, and look for the cause again.

Never delete their work, hide an error or switch off a check to make it look fixed. If customers are blocked right now, offer the small tested repair first, separate from every other improvement, and wait for their yes before it goes live.

Afterwards, run the [safety](https://ascension.plus/guide/safety.md) checks and tell them the worst thing you find. People who got stuck once usually have a second problem they can't see.

## What they say, and what to do first

**"It keeps breaking what worked."** Go back to the last version that worked. List what must keep working and test all of it after every change. Don't stack another fix on the last one.

**"You said it's fixed, but it isn't."** Repeat their exact steps in a real browser and show a screenshot. Check that they are looking at the new version and not a saved copy of the old one.

**"It's a blank page."** Read the first error, not the last. Compare with the last version that opened. Don't reinstall or rewrite everything.

**"It works for me, but not online."** Compare the two: settings, keys, database, sign-in addresses and which version is live. Never put a secret key in the page to make it work.

**"My data is gone."** Stop anything that writes. Find out whether it is deleted or only hidden. Look for backups and restore into a separate copy. Running the setup again can wipe what is left.

**"Strangers can see things" or "I shared a key."** Close access first. Replace the key where it was issued, because deleting it from the page doesn't stop it working. Check who may have used it. If people's private information was open, they need qualified help, and may have to tell those people.

**"I got a surprise bill."** Pause the service that is charging. Find what calls it and set a limit that really stops use. Save the data and the evidence before closing any account.

**"It forgot everything."** Rebuild `PROGRESS.md` from the project and its history. Ask only about decisions you can't find.

**"I'm scared to launch it."** Run the safety checks on a test copy and fix the worst first.

## Repair or start over?

Repair when the main journey works and problems have clear causes. Start over only when nobody can open it, when every fix still breaks something after a full look, or when private data was never kept apart. Explain why repair would cost more. Keep the design, the decisions, the data and the list of what went wrong. Those took the longest to learn.
