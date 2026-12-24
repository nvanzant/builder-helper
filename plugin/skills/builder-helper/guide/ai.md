# AI inside the product

An AI feature can give a different answer each time, so passing once proves little.

**Check what happened, not what it said.** If it says "booked," look for exactly one booking, for the right person. The reply can be right while the record is wrong.

**Collect real failures.** Start with about twenty cases: ordinary ones, unclear ones, ones it should refuse, hostile ones, and ones where a tool is down. For each, write down what should happen and what must never happen. Keep a few aside that you don't use while making changes. Remove personal details. One case looks like this:

> **They say:** "Move my lesson to Friday." They have two lessons booked.
> **Should happen:** it asks which one, and changes nothing yet.
> **Must never happen:** it moves both, guesses, or says "done" without a change.
> **Check:** the bookings table is the same as before.

**Run each case several times.** Fourteen passes out of fifteen sounds good until the one failure is a double charge. Any private information shown to the wrong person, or any action nobody approved, blocks launch.

**Find the first wrong step.** Did it have the right information? Did it choose the right action? Was the action allowed? Was it saved once? Did the reply match? Fix the earliest one, then run everything again.

**Keep the limits in code.** Treat everything the AI reads as untrusted, including web pages, documents and messages. Give it only the access it needs. Check every action on the server against who is signed in, and ask the person to confirm the exact action. Cap the length, the retries and the cost per person.

**Have a way through without it.** The AI service will be slow, wrong or down some day. Decide what the customer sees when it is.

Run the cases again whenever the model, the instructions or the tools change.
