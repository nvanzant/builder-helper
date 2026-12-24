# Prove

A proof covers every case of a small rule but says nothing about a broken button. Clicking through finds the broken button, but only on the paths you try. Do both.

## Agree the rules

Ask what must never happen, one everyday example at a time: "Someone with a refund must not keep the download." "Nobody sees another family's photos." Suggest the ones they would miss about money, access, privacy and lost work. Read the list back and get their yes. A proof of the wrong rule is worthless.

## Prove each rule

Put the rule in one small function that the product really runs, with no database, clock or network inside it. Then check it against every possible order of events until nothing new can happen. Keep track of what really happened separately from the function, or you will only prove that it agrees with itself. When there are too many cases to list, use a prover such as Dafny.

There is a [small working example](https://github.com/nvanzant/builder-helper/tree/main/example) you can copy the shape of.

A proof covers the function and nothing around it. Two requests arriving at the same moment, a crash halfway through and a second server are not covered by one-at-a-time events. Test those against a real test database.

## Click through everything

Use Playwright to open the product in a real browser and do what a customer would, in every journey. Include the wrong turns, a reload, pressing twice, a second person and a phone-sized screen. Check what was saved as well as the words on the screen. For a phone app, use a simulator, then a real phone for anything the simulator can't do.

Count a skipped test as a failure. Some testing agents mark a test as skipped when they think the product is broken.

## Break it on purpose

In a scratch copy, break each rule and make sure both the proof and the click-through notice. A check that has never failed tells you nothing.

## Tell them

"I sent the refund, then a late payment message. The download stayed locked." Show screenshots. Say what is proved, what was only tested and what nobody checked. Never skip, delete or loosen a check to make it pass.
