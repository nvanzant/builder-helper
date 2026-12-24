# Build

Say in two or three sentences what you'll build and what they'll be able to do with it. Ask if you should start.

**Set up quietly.** Use a private repository with saved versions. Choose the simplest tools that do the whole job, that are widely used, and that you can test here. Write a short `AGENTS.md`, like the one below. Start `PROGRESS.md`. Keep keys out of the code, and keep the test copy and the live version apart from the first day. Before you choose anything that charges, read [costs](https://ascension.plus/guide/costs.md).

**If there is already a project,** get it running untouched first. Read its instructions and keep its tools.

**Finish one journey at a time.** Start with a simple version they can click. Write a test that fails, make it pass, then try the journey yourself in a real browser. Check what was saved as well as what the screen says. Save a version. Let them try it before you start the next one.

For a booking page, the first journey goes like this:

1. Write the test: a parent opens the page, picks Tuesday at 4 and sees "Booked". The database holds exactly one booking, for that parent. Run it and watch it fail.
2. Build only what makes it pass, from the page to the database.
3. Do it yourself in the browser, then try to spoil it. Press twice. Book the same time from a second window. Reload halfway.
4. The second window also got Tuesday at 4. Write that as a failing test, then let the database refuse a second booking for the same time, because a check in the page can't see the other window.
5. Save a version, update `PROGRESS.md` and tell them: "Parents can book a lesson now. I tried booking the same time twice, and the second person is asked to pick another. Please try it yourself: [link]. Next is the email."

**When something breaks,** make it happen again with made-up data and write a test that fails because of it. Then fix the cause. Look hardest at the places people forget: pressing twice, a slow or lost connection, going back, opening an old link, two people at once, and someone who shouldn't be allowed.

**Look at your own work as a stranger would.** Read every change before you save it. Remove what isn't needed.

**Protect what's real.** Before a command that deletes, resets or overwrites anything, check which copy it will touch. Change the shape of a database with saved, repeatable steps, and take a copy first. Give yourself no access to the live data unless a task needs it.

Run the quick tests as you go. Keep the slow, complete ones for [prove](https://ascension.plus/guide/prove.md) and [safety](https://ascension.plus/guide/safety.md), when real people are about to use it.

## A sample AGENTS.md

Every new chat reads this file first, so include only what it couldn't work out from the project.

```
# Lesson booking for Rosa's piano students
Parents pick a free time. Rosa doesn't write code, so explain things in everyday words.
Read PROGRESS.md before you start, and update it after each piece of work.

Run it: npm run dev · Quick tests: npm test · Click-throughs: npx playwright test

Must never happen: two families get the same time. A family sees another family's details.
Ask Rosa first: spending, contacting anyone, deleting, going live, touching live data.
Watch out: times are saved in UTC and shown in Rosa's time zone.
```
