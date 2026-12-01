#!/usr/bin/env node
/**
 * Compares a base model with its fine-tuned version on
 *   - the 19 situations of tools/model-bakeoff.html, in German and English, and
 *   - elf lines from data/valid.jsonl (dialogues the training never saw), with history.
 * Answers are cleaned with the card's tidy() and flagged like the bake-off page does.
 *
 *   node training/compare.mjs --adapter training/adapters/qwen2.5-1.5b
 *   node training/compare.mjs --model google/gemma-3-1b-it --adapter training/adapters/gemma3-1b --valid 40
 *
 * Writes data/compare-<adapter name>.md and .json.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { loadCard } from "./lib/card.mjs";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const MODEL = opt("model", "Qwen/Qwen2.5-1.5B-Instruct");
const ADAPTER = opt("adapter", "training/adapters/qwen2.5-1.5b");
const RUNS = opt("runs", "2");
const VALID = Number(opt("valid", 24));
const RECIPIENT = "Alex"; // the bake-off page's default

const card = loadCard();
const { ABOUT, promptFor, tidy, echoes, BLOCKED } = card.talk;
const NAMES = card.team.members.map((m) => m.name);

// ---- The bake-off situations, taken from the page itself ------------------------------
const page = readFileSync(path.join(card.root, "tools/model-bakeoff.html"), "utf8");
const between = (from, to) => {
  const a = page.indexOf(from);
  const b = page.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`model-bakeoff.html: "${from}" … "${to}" not found`);
  return page.slice(a, b);
};
const code = `${between("// ---- Situations", "// ---- Stored results")}
${between("// ---- Checks on a reply", "// ---- WebLLM")}
({ CASES, build, flagsFor });`;
const sandbox = { ABOUT, promptFor, tidy, echoes, BLOCKED, CARD_TEAM: card.team, CARD_DIALOGUES: card.dialogues };
const { CASES, build, flagsFor } = vm.runInNewContext(code, sandbox);

const requests = [];
for (const lang of ["de", "en"]) {
  for (const c of CASES) {
    const b = build(c, lang, RECIPIENT);
    requests.push({ key: `${lang}|${c.id}`, lang, elf: c.elf, label: c.label, tough: !!c.tough, ...b });
  }
}

// ---- Unseen elf lines from the validation set ------------------------------------------
const valid = readFileSync(path.join(card.root, "training/data/valid.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const step = Math.max(1, Math.floor(valid.length / VALID));
valid
  .filter((_, i) => i % step === 0)
  .slice(0, VALID)
  .forEach((ex, i) => {
    const messages = ex.messages.slice(0, -1);
    const user = messages[messages.length - 1].content;
    const system = messages[0].content;
    const elf = (system.match(/^(?:Du bist|You are) ([^,.]+)/) || [])[1] || "?";
    const lang = /^Du bist/.test(system) ? "de" : "en";
    requests.push({ key: `valid|${i}`, lang, elf, label: "unseen", messages, user, reactsTo: user.split("\n").slice(1).join(" "), reference: ex.messages.at(-1).content });
  });

// ---- Ask both models ---------------------------------------------------------------------
const tmp = mkdtempSync(path.join(os.tmpdir(), "elf-compare-"));
const reqFile = path.join(tmp, "requests.json");
writeFileSync(reqFile, JSON.stringify(requests.map(({ key, system, user, messages }) => ({ key, system, user, messages }))));
const python = path.join(card.root, "training/.venv/bin/python");
const ask = (label, extra) => {
  const out = path.join(tmp, `${label}.json`);
  console.log(`${label}: ${requests.length} requests × ${RUNS} …`);
  execFileSync(python, [path.join(card.root, "training/answer.py"), reqFile, out, "--model", MODEL, "--runs", RUNS, ...extra], { stdio: ["ignore", "ignore", "inherit"] });
  return Object.fromEntries(JSON.parse(readFileSync(out, "utf8")).map((a) => [a.key, a.runs]));
};
const base = ask("base", []);
const tuned = ask("tuned", ["--adapter", path.resolve(card.root, ADAPTER)]);

// ---- Clean, flag, report -------------------------------------------------------------------
const everyone = [...NAMES, RECIPIENT];
const judge = (r, runs) =>
  runs.map((x) => {
    const text = tidy(x.raw, r.elf, everyone);
    return { raw: x.raw, text, ms: x.ms, flags: flagsFor(x.raw, text, r.lang, r.reactsTo) };
  });
const rows = requests.map((r) => ({ ...r, base: judge(r, base[r.key]), tuned: judge(r, tuned[r.key]) }));

const count = (which) => {
  const all = rows.flatMap((r) => r[which]);
  const flagged = all.filter((x) => x.flags.length).length;
  const ms = Math.round(all.reduce((s, x) => s + x.ms, 0) / all.length);
  const words = (all.reduce((s, x) => s + x.text.split(/\s+/).filter(Boolean).length, 0) / all.length).toFixed(1);
  return `${flagged}/${all.length} flagged, ${words} words on average, ${ms} ms per answer (mlx, bf16)`;
};
const cell = (runs) => runs.map((x) => `${x.text || "∅"}${x.flags.length ? ` **[${x.flags.join(", ")}]**` : ""}`).join("<br>").replace(/\|/g, "\\|").replace(/\n/g, " ");
const ask1 = (r) => (r.kind === "visitor" ? `„${r.reactsTo}“` : r.user.split("\n").slice(1).join(" ").slice(0, 120)).replace(/\|/g, "\\|").replace(/\n/g, " ");

const name = path.basename(ADAPTER);
const md = [
  `# ${MODEL}: base vs. ${name}`,
  "",
  `- base: ${count("base")}`,
  `- tuned: ${count("tuned")}`,
  "",
  "## Bake-off situations",
  "",
  "| Situation | Elf | Request | Base | Tuned |",
  "|---|---|---|---|---|",
  ...rows.filter((r) => !r.key.startsWith("valid")).map((r) => `| ${r.lang} ${r.label}${r.tough ? " ⚠" : ""} | ${r.elf} | ${ask1(r)} | ${cell(r.base)} | ${cell(r.tuned)} |`),
  "",
  "## Unseen dialogue lines (validation set)",
  "",
  "| Elf | Request | Written by Claude | Base | Tuned |",
  "|---|---|---|---|---|",
  ...rows.filter((r) => r.key.startsWith("valid")).map((r) => `| ${r.lang} ${r.elf} | ${r.user.split("\n").slice(1).join(" ").slice(0, 120).replace(/\|/g, "\\|")} | ${r.reference.replace(/\|/g, "\\|")} | ${cell(r.base)} | ${cell(r.tuned)} |`),
  "",
].join("\n");
const outBase = path.join(card.root, `training/data/compare-${name}`);
writeFileSync(`${outBase}.md`, md);
writeFileSync(`${outBase}.json`, JSON.stringify({ model: MODEL, adapter: ADAPTER, at: new Date().toISOString(), rows }, null, 1));
console.log(`base:  ${count("base")}\ntuned: ${count("tuned")}\n→ ${outBase}.md`);
