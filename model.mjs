// Abstract one-order, one-time purchase. Monotone lifecycle. No partial refunds.
import { pathToFileURL } from "node:url";
const events = [
  "redirect",
  "wrongAccount",
  "invalidSignature",
  "paid",
  "fullRefund",
  "retryGrant",
];
const start = { paid: false, refunded: false, access: false, grants: 0 };
function transition(state, event, mutant) {
  const s = { ...state };
  if (event === "fullRefund") {
    s.refunded = true;
    s.access = false;
  }
  if (event === "paid") {
    s.paid = true;
    if (
      (!s.refunded || mutant === "resurrect") &&
      (!s.access || mutant === "duplicate")
    ) {
      s.access = true;
      s.grants++;
    }
  }
  if (event === "redirect" && mutant === "trustBrowser") s.access = true;
  if (event === "retryGrant" && mutant === "retry" && s.paid) s.grants++;
  return s;
}
export function explore(mutant = "none") {
  const queue = [{ s: start, trace: [] }],
    seen = new Set([JSON.stringify(start)]);
  let edges = 0;
  for (const { s, trace } of queue) {
    for (const event of events) {
      const t = transition(s, event, mutant),
        path = [...trace, event];
      edges++;
      if (
        t.access !== (t.paid && !t.refunded) ||
        t.grants > 1 ||
        (t.access && t.grants !== 1)
      ) {
        return { ok: false, trace: path, state: t };
      }
      const key = JSON.stringify(t);
      if (!seen.has(key)) {
        seen.add(key);
        queue.push({ s: t, trace: path });
      }
    }
  }
  return { ok: true, states: seen.size, edges };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const mutant = process.argv[2] ?? "none";
  if (
    !["none", "trustBrowser", "resurrect", "duplicate", "retry"].includes(
      mutant,
    )
  )
    throw Error("Unknown variant");
  const result = explore(mutant);
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
}
