#!/usr/bin/env node
// Ready to launch? Runs the checks listed in launch-check.json and prints a plain
// report. Exits 0 only when every one has passed. Sends nothing anywhere.
// It runs commands from your own project, so read launch-check.json first.
//
//   node ready.mjs --start    write a launch-check.json to fill in
//   node ready.mjs            run every check
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// "auto" must be a command that is run here. "seen" may also be something a person
// or agent did by hand in the last seven days, because it often needs a dashboard.
export const safety = {
  "other-people": ["One person can't open another person's data", "auto"],
  "signed-out": ["Private things are refused without signing in", "auto"],
  keys: ["No secret keys are exposed", "auto"],
  "typed-code": ["Code typed into the product never runs", "auto"],
  packages: ["Installed packages have no serious known holes", "auto"],
  "tricked-ai": ["The AI can't be tricked into doing harm", "auto"],
  bills: ["Every service that charges by use has a limit", "seen"],
  undo: ["A backup and the previous version were restored", "seen"],
};
const day = 86400000;
const text = (value) => typeof value === "string" && value.trim().length > 0;
// Catches honest shortcuts, not a determined cheat.
const empty = /^\s*(true|:|exit(\s+0)?|(echo|printf)\b[^|;&]*)\s*$/;
const skipped =
  /\b[1-9]\d* (skipped|todo|fixme|did not run)\b|\b(skipped|todo):? [1-9]\d*\b/i;
const nothingRan = /\bno tests? (found|ran)\b|(^|\n)\W*tests:? 0\b/i;

export function runCommand(command) {
  const result = spawnSync(command, {
    shell: true,
    encoding: "utf8",
    timeout: 600000,
    maxBuffer: 32 * 1024 * 1024,
  });
  return {
    code: result.error ? 1 : result.status,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}${result.error?.message ?? ""}`,
  };
}

export function review(plan, { run = runCommand, now = Date.now() } = {}) {
  const passed = [];
  const failed = [];
  const confirm = [];
  const seenCommands = new Map();
  function check(label, item, mode = "auto") {
    const fail = (why, output) => failed.push({ label, why, output });
    if (!item || typeof item !== "object")
      return fail("Nobody has checked this.");
    if (text(item.notNeeded))
      return confirm.push({ label, why: `Not needed: ${item.notNeeded.trim()}` });
    if (text(item.check)) {
      if (empty.test(item.check))
        return fail("The check doesn't test anything.");
      if (!seenCommands.has(item.check))
        seenCommands.set(item.check, { ...run(item.check), times: 0 });
      const result = seenCommands.get(item.check);
      result.times += 1;
      const { code, output } = result;
      // Test tools color their output, which would hide the words looked for here.
      // eslint-disable-next-line no-control-regex
      const plain = output.replace(/\x1b\[[0-9;]*m/g, "");
      if (code !== 0) return fail("The check failed.", plain);
      if (skipped.test(plain))
        return fail("Part of the check was skipped.", plain);
      if (nothingRan.test(plain)) return fail("The check ran no tests.", plain);
      return passed.push({ label });
    }
    if (mode === "seen" && text(item.tried) && text(item.saw)) {
      const age = now - Date.parse(item.on);
      if (!(age >= -day && age <= 7 * day))
        return fail("This was not checked in the last seven days.");
      return confirm.push({
        label,
        why: `Tried: ${item.tried.trim()} Saw: ${item.saw.trim()}`,
      });
    }
    fail("Nobody has checked this.");
  }
  function list(items, name, missing, describe) {
    if (!Array.isArray(items) || !items.length)
      return failed.push({ label: missing, why: "None are listed." });
    for (const item of items) {
      if (!text(item?.[name]) || text(item.notNeeded))
        failed.push({ label: missing, why: "One is incomplete." });
      else check(describe(item[name].trim()), item);
    }
  }
  list(
    plan.rules,
    "never",
    "Rules about what must never happen",
    (rule) => `Must never happen: ${rule}`,
  );
  list(
    plan.journeys,
    "name",
    "Click-throughs in a real browser",
    (journey) => `Customer journey: ${journey}`,
  );
  for (const [id, [label, mode]] of Object.entries(safety))
    check(label, plan.safety?.[id], mode);
  // One command can't honestly vouch for everything, so say when it does.
  for (const [command, { times }] of seenCommands)
    if (times > 3)
      confirm.push({
        label: `One check stands for ${times} different things`,
        why: `It is "${command}". Ask to see each of them fail once on purpose.`,
      });
  return { ready: failed.length === 0, passed, failed, confirm };
}

export function report({ ready, passed, failed, confirm }) {
  const lines = [
    !ready ? "NOT READY" : confirm.length ? "READY, if you agree with the notes" : "READY",
  ];
  const section = (title, mark, items) => {
    if (!items.length) return;
    lines.push("", title);
    for (const { label, why } of items) {
      lines.push(`  ${mark} ${label}`);
      if (why) lines.push(`    ${why}`);
    }
  };
  section("Fix these", "✗", failed);
  section("For you to judge", "?", confirm);
  section("Passed just now", "✓", passed);
  lines.push(
    "",
    "This covers only the version tested here. Run it again after any change, and",
    "after connecting real payments or going online.",
    "Passing lowers the risk. It doesn't prove the product is secure.",
  );
  return lines.join("\n");
}

const file = "launch-check.json";
const blank = {
  rules: [{ never: "", check: "" }],
  journeys: [{ name: "", check: "" }],
  safety: Object.fromEntries(
    Object.entries(safety).map(([id, [, mode]]) => [
      id,
      mode === "auto" ? { check: "" } : { tried: "", saw: "", on: "" },
    ]),
  ),
};
if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  if (process.argv[2] === "--start") {
    if (existsSync(file)) console.log(`${file} is already here.`);
    else {
      writeFileSync(file, JSON.stringify(blank, null, 2) + "\n");
      console.log(`Fill in ${file}, then run node ready.mjs`);
    }
  } else {
    let plan;
    try {
      plan = JSON.parse(readFileSync(file, "utf8"));
      if (!plan || typeof plan !== "object") throw Error();
    } catch {
      console.log(`NOT READY\n\n${file} is missing or can't be read.`);
      process.exit(1);
    }
    const result = review(plan);
    console.log(report(result));
    // Technical details are for the agent, away from the plain report.
    for (const { label, output } of result.failed)
      if (output) console.error(`\n--- ${label}\n${output.slice(-3000)}`);
    process.exitCode = result.ready ? 0 : 1;
  }
}
