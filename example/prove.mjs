// Try every order of events until nothing new can happen, and check the promises
// each time. It imports the same rule the app runs, not a copy of it.
import { pathToFileURL } from "node:url";

// What really happened is tracked here, separately from the rule being checked.
const promises = {
  "Only a paid order gets the download": (order, seen) =>
    !order.access || seen.paid,
  "A refunded order never gets it back": (order, seen) =>
    !order.access || !seen.refund,
  "Nobody gets two receipts": (order) => order.receipts <= 1,
  "A paid order that was not refunded has the download": (order, seen) =>
    !seen.paid || seen.refund || order.access,
};

export function prove({ start, events, next }) {
  const first = { order: start, seen: { paid: false, refund: false } };
  const known = new Set([JSON.stringify(first)]);
  const queue = [{ ...first, steps: [] }];
  for (const { order, seen, steps } of queue) {
    for (const event of events) {
      const now = {
        order: next(order, event),
        seen: {
          paid: seen.paid || event === "paid",
          refund: seen.refund || event === "refund",
        },
      };
      const path = [...steps, event];
      for (const [promise, holds] of Object.entries(promises))
        if (!holds(now.order, now.seen))
          return { proved: false, promise, steps: path };
      const key = JSON.stringify(now);
      if (known.has(key)) continue;
      if (known.size >= 10000) throw Error("Too many situations to check");
      known.add(key);
      queue.push({ ...now, steps: path });
    }
  }
  return { proved: true, situations: known.size };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const file =
    (process.argv[2] ?? process.env.RULE) === "broken"
      ? "./broken-rule.mjs"
      : "./rule.mjs";
  const result = prove(await import(file));
  if (result.proved)
    console.log(
      `PROVED for ${file}: every promise holds in all ${result.situations} situations.`,
    );
  else {
    console.log(`BROKEN in ${file}: "${result.promise}"`);
    console.log(`Steps that break it: ${result.steps.join(", then ")}`);
    process.exitCode = 1;
  }
}
