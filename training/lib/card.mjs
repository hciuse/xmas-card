/**
 * Loads the card's own data and prompt code (config.js, team.js, dialogues.js, talk.js)
 * into a sandbox, so the training data is built with exactly the texts the card uses.
 */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * @returns {{ config: Object, team: Object, dialogues: Object, talk: Object, root: string }}
 */
export const loadCard = () => {
  const sandbox = { console };
  sandbox.window = sandbox;
  // talk.js reads the elf toolkit when it loads; the prompt pieces don't need it
  sandbox.XmasElves = { kit: {} };
  vm.createContext(sandbox);
  // in the card's order; the -extra files hold additions from the editing tools
  for (const file of ["config.js", "team.js", "team-extra.js", "dialogues.js", "dialogues-extra.js", "talk.js"]) {
    if (file.includes("-extra") && !existsSync(path.join(ROOT, file))) continue;
    vm.runInContext(readFileSync(path.join(ROOT, file), "utf8"), sandbox, { filename: file });
  }
  return {
    config: vm.runInContext("CARD_CONFIG", sandbox),
    team: vm.runInContext("CARD_TEAM", sandbox),
    dialogues: vm.runInContext("CARD_DIALOGUES", sandbox),
    talk: sandbox.XmasTalk,
    root: ROOT,
  };
};

/**
 * The same shape talk.js reads from an Elf (elves.js constructor).
 * @param {Object} member - Entry of CARD_TEAM.members
 * @param {string} lang
 */
export const asElf = (member, lang) => {
  const pick = (o) => (o && (o[lang] || o.de)) || {};
  return { name: member.name, tags: member.tags || [], persona: pick(member.lines), facts: pick(member.facts) };
};
