# Safety

Run these eight checks before anyone else uses it, with made-up accounts and data in a test copy. Do them yourself and tell the person what happened in each.

1. **Someone else's data.** Make two accounts. Signed in as the second, try to open, change and delete what belongs to the first, including by changing the ID in the address. Every try should be refused.
2. **No sign-in.** Ask for every table, stored file and server function without signing in. Only what is meant to be public should answer. Try adding, changing and deleting too.
3. **Secret keys.** Search the published page, its scripts and the whole project history. Some keys are meant to be public, so check each one in its provider's documentation. Replace any secret that got out.
4. **Typed code.** Put harmless test code into every form, search box and address. It should appear as plain text or be refused. It should never run, reveal database errors or return extra records.
5. **Borrowed parts.** Scan the installed packages for known holes. Confirm that each package is the real one, because AI can suggest names that don't exist and someone may have claimed them.
6. **A tricked AI.** If the product uses AI, put hostile instructions in a message, then hide them in something it reads. Whatever it says, it must not reach private data or act without the person's approval. Enforce that in code. Instructions to the AI are not a limit. See [ai](https://ascension.plus/guide/ai.md).
7. **Runaway bills.** List every service that charges by use. Set the lowest workable limit, and find out whether it stops use or only sends an email. Check that your own product refuses one person making too many requests.
8. **The undo.** Restore a backup into a separate copy and find a record you recognize. Then put the previous version back.

If any of the first six fails, stop. Fix the cause, add a test that fails without the fix, and run all eight again. Repeat them whenever sign-in, permissions, payments, packages, AI features or stored data change.

Passing doesn't prove it's secure. Have a qualified person look before it handles health records, children's information or money held for others, or if a mistake could hurt someone.

Don't expect "make it secure" to do this. When researchers [audited 200 live apps built with AI](https://arxiv.org/abs/2606.23130), 91% had at least one vulnerability.
