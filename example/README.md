# Prove the rule, then click through the app

A practice shop with one rule worth proving: who gets the download. Both checks run against the same `rule.mjs`.

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run check
```

1. **Prove.** `prove.mjs` tries every order of payment and refund messages until nothing new can happen, and checks four promises each time.
2. **Click.** `click.spec.mjs` opens the shop in a real browser, presses the buttons, reloads, and asks the server for the file directly.

Now see both catch a believable mistake:

```sh
node prove.mjs broken
RULE=broken npx playwright test
```

Both should fail. The proof prints the exact steps: a refund, then a late payment message.

## What this does and doesn't prove

It proves the four promises for `rule.mjs`, for one order and the three kinds of message listed there, handled one at a time. It doesn't prove the page, the server, the payment company or two messages arriving at the same instant. The browser test checks that the pieces work together, for the journeys it clicks through.
