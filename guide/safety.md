# Safety

Run these eight checks before anyone else uses it, with made-up accounts and data in a test copy. Do them yourself and tell the person what happened in each.

1. **Someone else's data.** Make two accounts. Signed in as the second, try to open, change and delete what belongs to the first, including by changing the ID in the address. Every try should be refused.
   *A false pass:* a blocked request and an empty table can look the same. Open the record as its owner first, so you know it's there. Afterwards, check that the owner's copy hasn't changed and that they can still edit it.
2. **No sign-in.** Ask the server and database directly for every table, stored file and function, without signing in. Only what is meant to be public should answer. Try adding, changing and deleting too. Then try to sign up as the owner. Nobody should get in as someone else without proving the email address is theirs, and no password should be readable in the database.
3. **Secret keys.** Search the published page, its scripts and the whole project history. Some keys are meant to be public, so check each one in its provider's documentation. Replace any secret that got out, because deleting it later leaves it in the history.
4. **Typed code.** Put harmless test code into every form, search box, address and uploaded file. Then open everywhere it appears, including emails and the owner's own pages. It should appear as plain text or be refused. It should never run, reveal database errors or return extra records.
5. **Borrowed parts.** Scan the installed packages for known holes. Confirm that each package is the real one, because AI can suggest names that don't exist and someone may have claimed them.
6. **A tricked AI.** If the product uses AI, put hostile instructions in a message, then hide them in something it reads. Whatever it says, it must not reach private data or act without the person's approval. Enforce that in code. Instructions to the AI are not a limit. See [ai](https://ascension.plus/guide/ai.md).
7. **Runaway bills.** List every service that charges by use. Set the lowest workable limit, and find out whether it stops use or only sends an email. Check that your own product refuses a burst of requests to sign-in, and to anything that sends a message or costs money.
8. **The undo.** Restore a backup into a separate copy and find a record you recognize. Then put the previous version back.
   *A false pass:* "backups are on" is a setting, not a restore. Check that uploaded files come back too, since many database backups leave them out.

**If the page talks straight to a database,** as many apps built on Supabase or Firebase do, the database's own access rules are the only lock. Turn them on for every table and every file store. Rules that let in anyone who is signed in still show everyone everything. In Supabase, also test views and database functions, because they can go around the rules, and run its Security Advisor.

If any of the first six fails, stop. Fix the cause, add a test that fails without the fix, and run all eight again. Repeat them whenever sign-in, permissions, payments, packages, AI features or stored data change.

Passing doesn't prove it's secure. Have a qualified person look before it handles health records, children's information or money held for others, or if a mistake could hurt someone.

Don't expect "make it secure" to do this. When researchers [audited 200 live apps built with AI](https://arxiv.org/abs/2606.23130), 91% had at least one vulnerability.
