#!/usr/bin/env node
/**
 * Turns the generated dialogues (data/dialogues.jsonl) into training examples in the
 * chat format mlx-lm reads: {"messages": [system, …history, user, assistant]}.
 *
 * Every elf line becomes one example, built exactly like talk.js builds the request:
 * the system prompt from promptFor(), the request texts from ABOUT[lang] (overheard,
 * conversation, topic, followUp), the card moment in brackets before the message, and
 * the elf's last HISTORY messages (without the moment). Lines the card would discard
 * (tidy() changes them, echoes(), BLOCKED) are left out.
 *
 *   node training/render.mjs                    # → data/train.jsonl, data/valid.jsonl
 *   node training/render.mjs --in data/pilot.jsonl --out data/pilot
 *   node training/render.mjs --exclude rejected.txt   # from tools/training-review.html:
 *                                                     # "id" leaves a dialogue out, "id#3"
 *                                                     # only its line 3 (still in the context)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { asElf, loadCard } from "./lib/card.mjs";
import { renderSituation } from "./lib/situation.mjs";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const card = loadCard();
const DATA = path.join(card.root, "training/data");
const IN = path.resolve(DATA, opt("in", "dialogues.jsonl"));
const OUT = path.resolve(DATA, opt("out", "."));
const VALID_SHARE = Number(opt("valid", 0.08));
const HISTORY = 4; // as in talk.js
const excludeFile = opt("exclude", existsSync(path.join(DATA, "rejected.txt")) ? path.join(DATA, "rejected.txt") : null);
const excluded = new Set(
  excludeFile
    ? readFileSync(path.resolve(DATA, excludeFile), "utf8")
        .split("\n")
        .map((l) => l.trim().split(/\s/)[0])
        .filter(Boolean)
    : []
);

const { ABOUT, promptFor, tidy, echoes, BLOCKED } = card.talk;
const MEMBERS = card.team.members;
const NAMES = MEMBERS.map((m) => m.name);

/** Small seeded random numbers, so a render is reproducible. */
const seeded = (text) => {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
};

const norm = (s) => String(s).replace(/\s+/g, " ").trim();

const stats = { dialogues: 0, excluded: 0, examples: 0, skipped: { rejected: 0, tidy: 0, echo: 0, blocked: 0 }, byKind: {} };

/** All examples of one dialogue. */
const render = (d) => {
  const about = ABOUT[d.lang];
  const ui = card.config.ui[d.lang];
  const rand = seeded(d.id);
  const recipient = d.recipient || "";
  const everyone = [...NAMES, recipient].filter(Boolean);
  const histories = new Map();
  const spoken = []; // elf lines so far: what the card shows as "Zuletzt gesagt"
  const examples = [];

  const system = (name) => promptFor(about, asElf(MEMBERS.find((m) => m.name === name), d.lang), recipient);
  const moment = (name) => {
    // The card mentions recent lines (last 20 s) – here about half of the time
    const said = rand() < 0.5 ? spoken.slice(-3) : [];
    const s = (d.situations && d.situations[name]) || { doing: "idle" };
    return renderSituation(about, ui, name, s, said);
  };

  /** One request → answer, if the card would keep the answer. */
  let turn = -1; // index of the line being added
  const add = (name, text, answer, kind, reactsTo) => {
    const history = histories.get(name) || [];
    const content = `[${about.context.label}: ${moment(name)}]\n${text}`;
    const clean = tidy(answer, name, everyone);
    let keep = true;
    if (excluded.has(`${d.id}#${turn}`)) {
      stats.skipped.rejected += 1;
      keep = false;
    } else if (norm(clean) !== norm(answer)) {
      stats.skipped.tidy += 1;
      keep = false;
    } else if (BLOCKED.test(answer)) {
      stats.skipped.blocked += 1;
      keep = false;
    } else if (echoes(answer, [text, ...reactsTo])) {
      stats.skipped.echo += 1;
      keep = false;
    }
    if (keep) {
      examples.push({
        messages: [{ role: "system", content: system(name) }, ...history, { role: "user", content }, { role: "assistant", content: answer }],
      });
      stats.byKind[kind] = (stats.byKind[kind] || 0) + 1;
    }
    // The card keeps the cleaned line in the history either way (as long as tidy left something)
    if (clean) histories.set(name, [...history, { role: "user", content: text }, { role: "assistant", content: clean }].slice(-HISTORY));
    spoken.push({ name, text: answer });
  };

  if (d.kind === "visitor") {
    let lastVisitor = "";
    d.turns.forEach((t, i) => {
      turn = i;
      if (t.who === "visitor") {
        lastVisitor = t.text;
        return;
      }
      const before = d.turns[i - 1];
      if (before.who === "visitor") {
        add(t.who, lastVisitor, t.text, "visitor", []);
      } else {
        // a second elf reacts to the visitor's message and the first elf's answer
        add(t.who, about.followUp(recipient, lastVisitor, before.who, before.text), t.text, "followUp", [before.text]);
      }
    });
  } else {
    const lines = [];
    d.turns.forEach((t, i) => {
      turn = i;
      if (i === 0) {
        // a topic opener is a request; an ordinary opener is one of the card's own lines
        if (d.opener === "topic") add(t.who, about.topic(d.topic, d.elves[1]), t.text, "topic", [d.topic]);
        else spoken.push({ name: t.who, text: t.text });
      } else {
        const prompt =
          i === 1 && d.opener !== "topic"
            ? about.overheard(lines[0].name, lines[0].text)
            : about.conversation(lines.slice(-4), t.who);
        add(t.who, prompt, t.text, i === 1 && d.opener !== "topic" ? "overheard" : "conversation", lines.slice(-4).map((l) => l.text));
      }
      lines.push({ name: t.who, text: t.text });
    });
  }
  return examples;
};

const dialogues = readFileSync(IN, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const train = [];
const valid = [];
for (const d of dialogues) {
  if (excluded.has(d.id)) {
    stats.excluded += 1;
    continue;
  }
  stats.dialogues += 1;
  const examples = render(d);
  stats.examples += examples.length;
  // split by dialogue, so no conversation is in both sets
  (seeded(`split:${d.id}`)() < VALID_SHARE ? valid : train).push(...examples);
}

mkdirSync(OUT, { recursive: true });
const write = (file, rows) => writeFileSync(path.join(OUT, file), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
write("train.jsonl", train);
write("valid.jsonl", valid);
console.log(
  `${stats.dialogues} dialogues (${stats.excluded} excluded) → ${stats.examples} examples: ${train.length} train, ${valid.length} valid`
);
console.log(`by kind: ${JSON.stringify(stats.byKind)}`);
console.log(`left out (the card would drop them): ${JSON.stringify(stats.skipped)}`);
