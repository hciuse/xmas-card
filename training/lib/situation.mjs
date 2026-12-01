/**
 * Random card moments ("Gerade auf der Karte: …"), stored as plain data and rendered with
 * the card's own context texts (talk.js ABOUT[lang].context), in the same order and with
 * the same length limit as talk.js situation().
 */

export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const chance = (p) => Math.random() < p;

// What the elf is doing, weighted like a running card (mostly idle or strolling)
const DOING = [
  ["idle", 8],
  ["wander", 5],
  ["look", 2],
  ["dance", 2],
  ["muse", 2],
  ["woken", 1],
  ["dizzy", 1],
  ["snowball", 1],
  ["mushroom", 1],
  ["scene", 2],
  ["chat", 2],
  ["highFive", 1],
  ["chase", 1],
  ["snowman", 1],
  ["conga", 1],
  ["gift", 1],
];
const weighted = (pairs) => {
  const total = pairs.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [v, w] of pairs) if ((r -= w) < 0) return v;
  return pairs[0][0];
};

/**
 * A moment on the card for one elf.
 * @param {Object} o
 * @param {string} o.elf - Name of the elf the moment is for
 * @param {string[]} o.others - Other elves on the card (partners, people in the water)
 * @param {string} [o.prop] - The elf's prop emoji
 * @param {string[]} o.scenes - Scene keys of ABOUT[lang].context.scenes
 * @param {string} [o.doing] - Force what the elf is doing (e.g. "chat" in an elf conversation)
 */
export const sampleSituation = ({ elf, others, prop, scenes, doing }) => {
  const s = { doing: doing || weighted(DOING) };
  if (s.doing === "scene") s.scene = pick(scenes);
  if (["chat", "highFive", "chase", "snowman"].includes(s.doing)) s.with = pick(others);
  if (s.doing === "chat" && chance(0.4)) s.doing = "dialogue";
  if (chance(0.25)) s.happening = [pick(scenes.filter((k) => k !== s.scene))];
  if (s.happening && s.happening[0] === "flood" && chance(0.5)) s.inWater = [pick(others)];
  if (prop && chance(0.25)) s.holding = prop;
  s.sleigh = chance(0.08);
  s.music = chance(0.45);
  s.snowman = chance(0.15);
  s.conga = s.doing !== "conga" && chance(0.06);
  s.snowy = chance(0.1);
  s.days = chance(0.6) ? 1 + Math.floor(Math.random() * 30) : null;
  return s;
};

/** Plain words for the generator: what the elf is doing (no rendering rules). */
export const renderSituation = (about, ui, name, s, said = []) => {
  const c = about.context;
  let doing = c.doing.idle;
  if (s.doing === "scene") doing = c.doing.scene(c.scenes[s.scene] || "");
  else if (typeof c.doing[s.doing] === "function") doing = c.doing[s.doing](s.with || "");
  else if (typeof c.doing[s.doing] === "string") doing = c.doing[s.doing];
  const scenes = (s.happening || []).map((k) => c.scenes[k]).filter(Boolean);
  const date = s.days ? ui.countdown.days.replace("{n}", s.days) : "";
  // Same order as talk.js situation(): most important first, ~340 characters at most
  const candidates = [
    c.you(name, doing),
    s.holding && c.holding(s.holding),
    s.inWater && s.inWater.length && c.inWater(s.inWater.join(", ")),
    scenes.length && c.happening(scenes.join("; ")),
    s.sleigh && c.sleigh,
    said.length && c.said(said.map((l) => `${l.name}: „${[...l.text].slice(0, 50).join("")}“`).join("; ")),
    date && c.date(date),
    s.conga && c.conga,
    s.snowman && c.snowman,
    s.music && c.music,
    s.snowy && c.snowy,
  ].filter(Boolean);
  let text = "";
  for (const part of candidates) {
    if ((text + " " + part).length > 340) continue;
    text = text ? `${text} ${part}` : part;
  }
  return text;
};
