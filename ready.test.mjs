import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { report, review, safety } from "./ready.mjs";

const now = Date.parse("2026-12-24T12:00:00Z");
const good = () => ({
  rules: [{ never: "A refund keeps the download", check: "prove" }],
  journeys: [{ name: "Buy", check: "click" }],
  safety: Object.fromEntries(
    Object.entries(safety).map(([id, [, mode]]) => [
      id,
      mode === "auto"
        ? { check: `check ${id}` }
        : { tried: "Restored it.", saw: "It worked.", on: "2026-12-23" },
    ]),
  ),
});
const run = () => ({ code: 0, output: "3 passed" });
const why = (plan, using = run) =>
  review(plan, { run: using, now }).failed.map((f) => f.why);

test("ready only when everything passes, and hand checks are shown for agreement", () => {
  const result = review(good(), { run, now });
  assert.equal(result.ready, true);
  assert.equal(result.confirm.length, 2);
  assert.match(report(result), /^READY, if you agree/);
});
test("each missing safety check, rule or journey blocks launch", () => {
  for (const id of Object.keys(safety)) {
    const plan = good();
    delete plan.safety[id];
    assert.deepEqual(why(plan), ["Nobody has checked this."], id);
  }
  for (const part of ["rules", "journeys"])
    for (const value of [undefined, [], [{}], [{ never: "x", name: "x" }]])
      assert.equal(why({ ...good(), [part]: value }).length, 1);
  assert.equal(why({}).length, 10);
});
test("failed, skipped, empty and fake checks block launch", () => {
  for (const output of [
    "2 passed, 1 skipped",
    "\u001b[33m  1 skipped\u001b[39m",
    "# skipped 2",
    "ℹ todo 1",
    "3 did not run",
    "No tests found",
    "# tests 0",
  ])
    assert.equal(why(good(), () => ({ code: 0, output })).length, 8, output);
  assert.equal(why(good(), () => ({ code: 1, output: "" })).length, 8);
  assert.deepEqual(
    why(good(), () => ({ code: 0, output: "# tests 10\n# skipped 0" })),
    [],
  );
  for (const check of ["true", "echo ok", "exit 0"])
    assert.equal(why({ ...good(), rules: [{ never: "x", check }] }).length, 1);
});
test("hand checks expire and can't replace a check that must run", () => {
  const plan = good();
  plan.safety.undo.on = "2026-12-01";
  plan.safety.bills.on = "soon";
  plan.safety.keys = { tried: "Looked.", saw: "Fine.", on: "2026-12-24" };
  assert.equal(why(plan).length, 3);
  const reason = good();
  reason.safety["tricked-ai"] = { notNeeded: "The product has no AI." };
  assert.match(report(review(reason, { run, now })), /no AI/);
});
test("one command standing in for many checks is pointed out", () => {
  const plan = good();
  for (const id of ["other-people", "signed-out", "keys", "typed-code"])
    plan.safety[id] = { check: "npm test" };
  assert.match(report(review(plan, { run, now })), /stands for 4 different/);
});
test("the command works in a real project", () => {
  const cwd = mkdtempSync(join(tmpdir(), "ready-"));
  const script = fileURLToPath(new URL("./ready.mjs", import.meta.url));
  const go = (...args) =>
    spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" });
  assert.equal(go().status, 1);
  assert.equal(go("--start").status, 0);
  assert.equal(go().status, 1);
  const plan = good();
  const today = new Date().toISOString();
  for (const item of [
    ...plan.rules,
    ...plan.journeys,
    ...Object.values(plan.safety),
  ])
    if (item.check) item.check = 'node -e "process.exit(0)"';
    else item.on = today;
  writeFileSync(join(cwd, "launch-check.json"), JSON.stringify(plan));
  const result = go();
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /READY/);
});
