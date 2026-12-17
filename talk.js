/**
 * Talk – the card's recipient can write to the elves.
 *
 * The elf named in the message answers (otherwise the one you talked to last,
 * or one that is free). Answers come from rules (CARD_DIALOGUES[lang].chat,
 * works everywhere, nothing to download). Optionally, on capable browsers,
 * "AI elves" can be switched on: the browser's built-in model (Chrome's
 * Prompt API) or a small model run locally with WebLLM. Everything stays on
 * the device; whenever the AI fails or says something unsuitable, the rules
 * answer instead.
 *
 * Exposes window.XmasTalk.create(options), plus the prompt texts and clean-up
 * (ABOUT, promptFor, tidy, echoes, BLOCKED) for tools/model-bakeoff.html.
 */
(() => {
  const { wait, walkTo, hop, pick, rand, chance, shuffle, ELF_H } = window.XmasElves.kit;

  // WebLLM is only fetched when the visitor switches the AI elves on.
  const WEBLLM_URL = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.88/+esm";
  /**
   * Model sizes the visitor can pick (WebLLM 0.2.88 prebuilt models). `big` ones need
   * storage buffers of at least 1 GB, which weaker GPUs don't offer. `own` is a version of
   * `model` fine-tuned for the elves (training/): its weights lie next to the card in `path`
   * (uploaded with `scripts/deploy.sh --models`), it reuses the compiled library of `model`
   * and exists in q4f16_1 only – without shader-f16 the prebuilt `model` runs instead.
   * `admin` sizes (e.g. a model under test) are offered in admin mode only.
   */
  const WEBLLM_SIZES = [
    { key: "small", model: "Qwen2.5-1.5B-Instruct", own: { model: "Qwen2.5-1.5B-Elf", path: "models/" } },
    { key: "medium", model: "Qwen2.5-3B-Instruct", own: { model: "Qwen2.5-3B-Elf", path: "models/" } },
    { key: "large", model: "Qwen2.5-7B-Instruct", big: true, admin: true }, // hardly anyone has the GPU for it: admin mode only
  ];
  /** Storage buffers per shader stage that WebLLM's runtime requests (fails below, e.g. Firefox: 9). */
  const WEBLLM_MIN_BUFFERS = 10;
  const webllmModel = (size, f16) => `${size.model}-${f16 ? "q4f16_1" : "q4f32_1"}-MLC`;

  /** Words that end the conversation politely (input) or discard an AI answer (output). */
  const BLOCKED =
    /\b(sex\w*|porn\w*|nackt\w*|nude\w*|kill\w*|töte\w*|tot\b|nazi\w*|hitler|fick\w*|fuck\w*|shit\w*|schei(ß|ss)\w*|arsch\w*|idiot\w*|hure\w*|bitch\w*|drogen|drugs?|waffen?|weapons?)\b/i;

  const normalise = (s) =>
    String(s)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();

  const mentions = (text, name) => new RegExp(`(^|[^a-z])${normalise(name)}([^a-z]|$)`).test(normalise(text));

  /**
   * Drops a leading speaker label with the elf's own name ("André: …", "Elf André – …"):
   * the models copy the "Name: „…“" lines of the prompt, but the bubble already shows who talks.
   * @param {string} text
   * @param {string} name
   * @returns {string}
   */
  const dropOwnName = (text, name) => {
    const m = name && text.match(/^\s*([^:：—–\n]{1,40}?)\s*[:：—–]\s*/);
    if (!m) return text;
    const label = normalise(m[1].replace(/\([^)]*\)/g, "")).replace(/^(elf|elfe)\s+/, "").trim();
    return label === normalise(name).trim() ? text.slice(m[0].length) : text;
  };

  /**
   * Keeps only the elf's own turn when the model writes a little script ("Klar! Maged: Ich auch."):
   * text before the first label of a known speaker, else the elf's own labelled turn, else "".
   * @param {string} text
   * @param {string} name - The elf who speaks
   * @param {string[]} names - Everyone who could be labelled (team, visitor)
   * @returns {string}
   */
  const ownTurn = (text, name, names) => {
    const known = new Set(names.map((n) => normalise(n).trim()).filter(Boolean));
    if (!known.size) return text;
    const label = /(^|\n|[.!?…“”"»]\s*)\s*((?:elfe?\s+)?[^\s:：.!?…“”"„]{2,20})\s*(?:\([^)]*\))?\s*[:：]\s*/giu;
    const turns = [];
    let lead = text;
    for (const m of text.matchAll(label)) {
      const who = normalise(m[2]).replace(/^elfe?\s+/, "").trim();
      if (!known.has(who)) continue;
      const at = m.index + m[1].length;
      if (!turns.length) lead = text.slice(0, at);
      else turns[turns.length - 1].text = text.slice(turns[turns.length - 1].from, at);
      turns.push({ who, from: m.index + m[0].length, text: text.slice(m.index + m[0].length) });
    }
    if (!turns.length || lead.replace(/[\s"„“”'»«]+/g, "")) return turns.length ? lead : text;
    const own = turns.find((t) => t.who === normalise(name).trim());
    return own ? own.text : "";
  };

  /**
   * Does an AI answer only repeat something just said? Compares it with the quoted lines in
   * each source (or the whole source if it quotes nothing): an echo if most of its words
   * (60 %, words of three letters or more) come from one line, or it is a long part of one.
   * @param {string} reply
   * @param {string[]} sources - The prompt, the lines on screen
   * @returns {boolean}
   */
  const echoes = (reply, sources) => {
    const bare = (s) => normalise(s).replace(/[^a-z0-9ß]+/g, " ").trim();
    const words = (s) => bare(s).split(" ").filter((w) => w.length >= 3);
    const said = bare(reply);
    const mine = words(reply);
    const lines = sources.flatMap((s) => {
      const quoted = [...String(s).matchAll(/[„“"]([^„“”"]{2,})[“”"]/g)].map((m) => m[1]);
      return quoted.length ? quoted : [String(s)];
    });
    return lines.some((line) => {
      const theirs = new Set(words(line));
      const shared = mine.filter((w) => theirs.has(w)).length;
      const same = String(reply).replace(/\s+/g, "") === String(line).replace(/\s+/g, ""); // short lines, emoji
      return same || (said.length >= 8 && bare(line).includes(said)) || (mine.length > 0 && shared / mine.length >= 0.6);
    });
  };

  /** Keeps an AI answer bubble-sized: one sentence (two if both are short), at most ~110 characters. */
  const tidy = (raw, name = "", names = []) => {
    let t = ownTurn(
      dropOwnName(
        String(raw || "")
          .replace(/<think>[\s\S]*?<\/think>/gi, "")
          .replace(/\*+/g, ""),
        name
      ),
      name,
      [name, ...names]
    )
      .replace(/^[\s"„“'»«]+|[\s"“”'»«]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const sentences = (t.match(/[^.!?…]+[.!?…]*/g) || []).map((x) => x.trim()).filter(Boolean);
    t = sentences[0] || "";
    if (sentences[1] && t.length + sentences[1].length < 100) t = `${t} ${sentences[1]}`;
    if (t.length > 110) t = `${t.slice(0, 106).replace(/[\s,;:–-]+\S*$/, "")} …`;
    return t;
  };

  const ABOUT = {
    de: {
      intro: (name) =>
        `Du bist ${name}, ein kleiner Weihnachtself auf der digitalen Weihnachtskarte des HCIUSE-Teams (Usable Safety Engineering, Universität zu Lübeck). Du trägst das Gesicht von ${name} aus dem Team.`,
      pitch: (p) => `Über deine Forschung: ${p}`,
      topics: (t) => `Deine Themen: ${t}.`,
      partner: (r) => `Du chattest mit ${r}, die oder der diese Karte bekommen hat.`,
      partnerUnknown: "Du chattest mit der Person, die diese Karte bekommen hat.",
      examples: (e) => `So klingst du zum Beispiel: ${e}`,
      overheard: (name, line) =>
        `${name} hat gerade neben dir gesagt: „${line}“ Reagiere darauf in einem kurzen Satz (höchstens 12 Wörter), wie unter Kolleg:innen.`,
      topic: (topic, partner) =>
        `Sprich ${partner} spontan auf dieses Thema an: „${topic}“ Ein kurzer Satz (höchstens 12 Wörter), locker wie unter Kolleg:innen.`,
      conversation: (lines, name) =>
        `Ihr unterhaltet euch gerade:\n${lines.map((l) => `${l.name}: „${l.text}“`).join("\n")}\nAntworte als ${name} in einem kurzen Satz (höchstens 12 Wörter). Wiederhole nichts; du darfst das Gespräch auch freundlich beenden.`,
      followUp: (r, text, name, answer) =>
        `${r || "Die Person"} hat geschrieben: „${text}“ ${name} hat geantwortet: „${answer}“ Reagiere darauf in einem kurzen Satz (höchstens 12 Wörter), aus deiner Sicht.`,
      rules:
        "Regeln: Antworte immer auf Deutsch, herzlich und witzig, in einem kurzen Satz (höchstens 15 Wörter) und mit höchstens einem Emoji. Schreib nur deinen eigenen Satz, ohne Namen davor und nie Sätze für andere. Wiederhole nie, was andere gesagt haben; sag etwas Eigenes. Erfinde nichts über dein Gegenüber oder andere echte Menschen. Keine Politik, Religion, Medizin- oder Rechtsratschläge, nichts Gemeines oder Anzügliches. Lenke unpassende Fragen freundlich auf Weihnachten um. Du bist ein Elf, kein Mensch.",
      context: {
        label: "Gerade auf der Karte",
        rule: "Vor der Nachricht steht in eckigen Klammern, was gerade auf der Karte passiert. Greif es auf, wenn es passt, aber zitiere es nicht und erfinde nichts dazu.",
        scenes: {
          flood: "eine Hochwasserübung, alle evakuieren",
          sar: "eine Such- und Rettungsübung mit KI-Markierung",
          rumour: "ein Gerücht macht die Runde",
          lecture: "eine Vorlesung über IT-Sicherheit",
          calibrate: "die Kalibrierung eines Agentenmodells",
          bake: "frisch gebackene Kekse werden verteilt",
          streusel: "eine Streuselbrötchen-Pause der Aachener",
          usb: "jemand hat einen USB-Stick im Schnee gefunden",
          masks: "nach einem Niesen werden Masken verteilt",
          help: "jemand hilft einem hingefallenen Elf",
          band: "Heiligabend: die Elfen sind eine Jazzband (Klavier, Kontrabass, Schlagzeug) und singen „Jingle Bells“",
        },
        happening: (list) => `Gerade läuft: ${list}.`,
        sleigh: "Der Weihnachtsmann fliegt mit dem Schlitten vorbei.",
        music: "Es läuft Weihnachtsmusik.",
        snowman: "Im Schnee steht ein Schneemann.",
        conga: "Ein paar Elfen tanzen Polonaise.",
        inWater: (names) => `Im Hochwasser stecken: ${names}.`,
        you: (name, doing) => `Du (${name}) ${doing}.`,
        holding: (p) => `Du hältst ${p} in der Hand.`,
        snowy: "Auf deinem Hut liegt viel Schnee.",
        said: (lines) => `Zuletzt gesagt: ${lines}.`,
        date: (d) => `Datum: ${d}.`,
        doing: {
          idle: "stehst gerade im Schnee",
          wander: "spazierst gerade durch den Schnee",
          look: "schaust dich gerade um",
          dance: "tanzt gerade",
          muse: "hast gerade laut nachgedacht",
          woken: "bist gerade aus einem Nickerchen aufgewacht",
          talk: "redest gerade mit dem Gast der Karte",
          scene: (x) => `machst gerade mit bei: ${x}`,
          mushroom: "hast gerade einen Pilz im Schnee gefunden und gemeldet",
          drowning: "steckst im Hochwasser fest und wartest auf Rettung",
          dizzy: "bist gerade durch die Luft geflogen und noch schwindelig",
          snowball: "hast gerade eine Schneeballschlacht",
          chat: (n) => `plauderst gerade mit ${n}`,
          dialogue: (n) => `unterhältst dich gerade mit ${n}`,
          highFive: (n) => `klatschst gerade mit ${n} ab`,
          chase: (n) => `spielst gerade Fangen mit ${n}`,
          snowman: (n) => `baust gerade mit ${n} einen Schneemann`,
          conga: () => "tanzt gerade Polonaise",
          gift: () => "rennst gerade einem Geschenk hinterher",
        },
      },
      tags: {
        prof: "Du bist der Professor des Teams und erzählst gern von der RWTH Aachen.",
        aachen: "Du kommst aus Aachen, findest alles an der RWTH gut und liebst Streuselbrötchen.",
        baker: "Du backst ständig Kekse und Kuchen für alle.",
        helper: "Du hilfst allen bei allem.",
        sar: "Du arbeitest zur Seenotrettung (SAR).",
        security: "Du sorgst dich um IT-Sicherheit.",
        teacher: "Du unterrichtest interaktive Systeme.",
        flood: "Du arbeitest zu Hochwasser und Katastrophenschutz.",
      },
    },
    en: {
      intro: (name) =>
        `You are ${name}, a little Christmas elf on the digital Christmas card of the HCIUSE team (Usable Safety Engineering, University of Lübeck). You have the face of ${name} from the team.`,
      pitch: (p) => `About your research: ${p}`,
      topics: (t) => `Your topics: ${t}.`,
      partner: (r) => `You are chatting with ${r}, who received this card.`,
      partnerUnknown: "You are chatting with the person who received this card.",
      examples: (e) => `This is how you sound: ${e}`,
      overheard: (name, line) =>
        `${name}, standing next to you, just said: “${line}” React to that in one short sentence (at most 12 words), like among colleagues.`,
      topic: (topic, partner) =>
        `Casually bring up this topic with ${partner}: “${topic}” One short sentence (at most 12 words), like among colleagues.`,
      conversation: (lines, name) =>
        `You are in a conversation:\n${lines.map((l) => `${l.name}: “${l.text}”`).join("\n")}\nReply as ${name} in one short sentence (at most 12 words). Don't repeat anything; you may also end the conversation kindly.`,
      followUp: (r, text, name, answer) =>
        `${r || "The person"} wrote: “${text}” ${name} answered: “${answer}” React to that in one short sentence (at most 12 words), from your point of view.`,
      rules:
        "Rules: Always answer in English, warm and funny, in one short sentence (at most 15 words) with at most one emoji. Write only your own line, with no name in front and never lines for others. Never repeat what others said; say something of your own. Don't make up anything about the person you're talking to or other real people. No politics, religion, medical or legal advice, nothing mean or suggestive. Steer unsuitable questions kindly back to Christmas. You are an elf, not a human.",
      context: {
        label: "Right now on the card",
        rule: "Before the message, square brackets say what is happening on the card right now. Use it when it fits, but don't quote it and don't add made-up details.",
        scenes: {
          flood: "a flood drill, everyone is evacuating",
          sar: "a search and rescue exercise with AI highlighting",
          rumour: "a rumour is going round",
          lecture: "a lecture on IT security",
          calibrate: "an agent-based model is being calibrated",
          bake: "freshly baked cookies are handed out",
          streusel: "a Streuselbrötchen break of the Aachen folks",
          usb: "someone found a USB stick in the snow",
          masks: "masks are handed out after a sneeze",
          help: "someone helps an elf that fell over",
          band: "Christmas Eve: the elves are a jazz band (piano, double bass, drums) and sing \"Jingle Bells\"",
        },
        happening: (list) => `Going on: ${list}.`,
        sleigh: "Santa is flying past in his sleigh.",
        music: "Christmas music is playing.",
        snowman: "There's a snowman in the snow.",
        conga: "Some elves are dancing a conga line.",
        inWater: (names) => `Stuck in the flood water: ${names}.`,
        you: (name, doing) => `You (${name}) ${doing}.`,
        holding: (p) => `You are holding ${p}.`,
        snowy: "There's a lot of snow on your hat.",
        said: (lines) => `Just said: ${lines}.`,
        date: (d) => `Date: ${d}.`,
        doing: {
          idle: "are standing in the snow",
          wander: "are strolling through the snow",
          look: "are looking around",
          dance: "are dancing",
          muse: "were just thinking out loud",
          woken: "just woke up from a nap",
          talk: "are talking to the card's guest",
          scene: (x) => `are taking part in: ${x}`,
          mushroom: "just found a mushroom in the snow and reported it",
          drowning: "are stuck in the flood water waiting to be rescued",
          dizzy: "just flew through the air and are still dizzy",
          snowball: "are in a snowball fight",
          chat: (n) => `are chatting with ${n}`,
          dialogue: (n) => `are talking with ${n}`,
          highFive: (n) => `are high-fiving ${n}`,
          chase: (n) => `are playing tag with ${n}`,
          snowman: (n) => `are building a snowman with ${n}`,
          conga: () => "are dancing a conga line",
          gift: () => "are running after a present",
        },
      },
      tags: {
        prof: "You are the team's professor and like to talk about RWTH Aachen.",
        aachen: "You are from Aachen, think everything about RWTH is great and love Streuselbrötchen.",
        baker: "You constantly bake cookies and cakes for everyone.",
        helper: "You help everyone with everything.",
        sar: "You work on maritime search and rescue (SAR).",
        security: "You worry about IT security.",
        teacher: "You teach interactive systems.",
        flood: "You work on floods and disaster management.",
      },
    },
  };

  /**
   * The system prompt for one elf: who it is, its research, its roles, who it talks to,
   * two example lines and the rules.
   * @param {Object} about - ABOUT[lang]
   * @param {{name: string, facts: Object, tags: Iterable<string>, persona: Object}} elf
   * @param {string} recipient - Name from the link, or ""
   * @returns {string}
   */
  /**
   * Fills {R} when the link names nobody, so no line starts with a stray comma:
   * "{R}, du bist lustig!" → "Du bist lustig!", "Hallo {R}!" / "Für dich, {R}!" → "Hallo!" /
   * "Für dich!", any other {R} → "du" / "you".
   * @param {string} text - a line with {R}
   * @param {string} lang - "de" or "en"
   * @returns {string} the line without the placeholder
   */
  const withoutName = (text, lang) => {
    const you = lang === "en" ? "you" : "du";
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    return text
      .replace(/(^|[.!?]\s+)\{R\}\s*,\s*(\p{L})/gu, (m, pre, c) => pre + c.toUpperCase()) // "{R}, du …" → "Du …"
      .replace(/,?\s*\{R\}(?=\s*(?:[!?.,)…]|$))/g, "") // "Hallo {R}!", "Für dich, {R}!"
      .replace(/(^|[.!?]\s+)\{R\}/g, (m, pre) => pre + cap(you))
      .replace(/\{R\}/g, you);
  };

  const promptFor = (about, elf, recipient) => {
    const parts = [about.intro(elf.name)];
    if (elf.facts.pitch) parts.push(about.pitch(elf.facts.pitch[0]));
    if (elf.facts.topic) parts.push(about.topics(elf.facts.topic.join(", ")));
    elf.tags.forEach((t) => about.tags[t] && parts.push(about.tags[t]));
    parts.push(recipient ? about.partner(recipient) : about.partnerUnknown);
    const examples = [...(elf.persona.musing || []), ...(elf.persona.tap || [])].slice(0, 6);
    if (examples.length) parts.push(about.examples(examples.slice(0, 2).map((e) => `„${e}“`).join(" ")));
    parts.push(about.rules);
    parts.push(about.context.rule);
    return parts.join("\n");
  };

  /**
   * Creates the chat.
   * @param {Object} options
   * @param {Object} options.world - The elf world (elves.js)
   * @param {Object} options.ui - UI texts (config.js ui.talk)
   * @param {Object} options.chat - Rule-based replies (dialogues.js chat)
   * @param {string} options.lang
   * @param {string} [options.recipient] - Name from the link, if any
   * @param {(text: string) => boolean} [options.onCommand] - Gets each message first; returning true
   *   swallows it (a code word such as "iddqd"): not shown, no elf answers.
   * @param {(text: string) => ({text: string, mood?: string}|null)} [options.outsideReply] - A reply from
   *   outside the chat rules (the Advent calendar's begging, advent.js); null: the usual answer.
   */
  const create = ({ world, ui, chat, lang, recipient = "", onCommand = null, outsideReply = null }) => {
    const about = ABOUT[lang] || ABOUT.de;
    const intents = (chat.intents || []).map((i) => ({ ...i, re: new RegExp(i.pattern, "i") }));
    let lastElf = null;
    let lastAt = -1e9;
    let busy = false;

    const everyoneRe = new RegExp(chat.everyone || "$^", "i");
    const scriptLoop = () => world.running && !world.reducedMotion;
    const after = (secs, fn) => (scriptLoop() ? world.later(secs, fn) : setTimeout(fn, secs * 1000));

    // ---- Lines ----------------------------------------------------------------
    const fillLine = (text, elf) => {
      let t = String(text);
      if (!recipient) t = withoutName(t, lang);
      const pitch = (elf.facts.pitch && pick(elf.facts.pitch)) || elf.own("musing") || pick(chat.fallback);
      const rwth = (elf.persona.musing || []).filter((l) => /RWTH/.test(l));
      const topic = elf.facts.topic ? pick(elf.facts.topic) : "";
      return t
        .replace(/\{R\}/g, recipient)
        .replace(/\{name\}/g, elf.name)
        .replace(/\{pitch\}/g, pitch)
        .replace(/\{rwth\}/g, rwth.length ? pick(rwth) : "RWTH! 🎓")
        .replace(/\{topic\}/g, topic)
        .replace(/\{musing\}/g, () => elf.own("musing") || pitch)
        .replace(/\{prop\}/g, elf.prop || "")
        .replace(/\s+([!?.,])/g, "$1")
        .replace(/\s{2,}/g, " ")
        .trim();
    };

    const findIntent = (text) => (BLOCKED.test(text) ? null : intents.find((i) => i.re.test(text.trim())) || null);

    const ruleReply = (text, elf, intent) => {
      if (BLOCKED.test(text)) return { text: fillLine(pick(chat.rude), elf), rude: true };
      if (!intent) return { text: fillLine((chance(0.5) && elf.own("tap")) || pick(chat.fallback), elf) };
      return { text: fillLine(pick(intent.replies), elf), act: intent.act, prop: intent.prop, mood: intent.mood };
    };

    /** What another elf chimes in with (lines with {topic} need the elf's facts). */
    const chorusLine = (intent, elf) => {
      const plain = !elf.facts.topic;
      let list = intent ? (plain && intent.chorusPlain) || intent.chorus : chat.fallbackChorus;
      if (plain && list) list = list.filter((l) => !/\{topic\}/.test(l));
      return list && list.length ? fillLine(pick(list), elf) : null;
    };

    // ---- Who answers? ------------------------------------------------------------
    const canSpeak = (e) => e.visible && !e.dragging && !e.airborne;
    const chooseElf = (text, intent) => {
      const named = world.elves.find((e) => canSpeak(e) && mentions(text, e.name));
      if (named) return named;
      const tagged = intent && intent.who && world.elves.find((e) => canSpeak(e) && e.has(intent.who));
      if (tagged) return tagged;
      if (lastElf && canSpeak(lastElf) && world.time - lastAt < 25) return lastElf;
      const free = world.elves.filter((e) => canSpeak(e) && e.available);
      return pick(free.length ? free : world.elves.filter(canSpeak)) || null;
    };

    /**
     * Elves that turn to the visitor: everyone on screen drops what they are
     * playing, except elves in a scene, napping elves and elves in the water.
     */
    const crowd = (except = []) =>
      world.elves.filter(
        (e) =>
          !except.includes(e) &&
          canSpeak(e) &&
          !e.sleeping &&
          e.task !== "drowning" &&
          e.x > 20 &&
          e.x < world.width - 20 &&
          !(e.social && e.social.kind === "scene")
      );

    // ---- Things that happen on the card --------------------------------------------
    /** Things a message can set off on the card (after the elf has answered). */
    const act = (name, elf) => {
      if (world.reducedMotion) return;
      switch (name) {
        case "sleigh":
          world.trigger("sleigh");
          break;
        case "gift":
          world.dropGift(elf.x + rand(-90, 90) * world.baseScale, -30);
          break;
        case "snow": {
          const head = elf.headPoint();
          world.snow.burst(head.x, head.y - 60 * elf.scale, { count: 46, speed: 280 });
          break;
        }
        case "snowball":
          elf.setAnim("throw");
          setTimeout(() => world.throwAtScreen(elf), 200);
          after(1.2, () => world.snowballFight(5, 6)); // several of them hit the screen
          break;
        case "conga":
        case "snowman":
          // after the others had their say
          after(2.5, () => world.startActivity(name, elf));
          break;
        default:
          // A scene or sky visitor (flood, drone, star, birds, usb, sneeze …):
          // started once the elf has finished answering (see answer()).
          break;
      }
    };
    const IMMEDIATE_ACTS = new Set(["sleigh", "gift", "snow", "snowball", "conga", "snowman"]);

    /** An elf standing behind the open chat panel first steps out next to it. */
    function* stepOut(elf) {
      if (!root.classList.contains("is-open")) return;
      const r = root.getBoundingClientRect();
      const elfTop = elf.groundY - ELF_H * elf.scale;
      if (r.bottom < elfTop) return; // the panel floats above the elves: nothing to step out from
      if (r.width > world.width * 0.6) return; // panel spans the screen (phones): nowhere to go
      if (elf.x < r.left - 40) return;
      yield* walkTo(elf, r.left - rand(50, 170) * world.baseScale, 180);
    }

    /** The elf turns to the chat box, maybe "thinks", then answers. */
    function* answer(elf, reply) {
      elf.setResponding(true);
      yield* stepOut(elf);
      elf.face(world.width);
      if (reply.prop) elf.hold(reply.prop);
      elf.setAnim("talk");
      let waited = 0;
      while (!reply.text && waited < 30) waited += yield;
      const text = reply.text || pick(chat.fallback);
      const secs = Math.min(5, 2.2 + text.length * 0.035);
      elf.say(text, secs);
      if (reply.act === "dance") {
        elf.setAnim("dance");
        yield* wait(3.6);
      } else {
        if (reply.act) act(reply.act, elf);
        yield* wait(secs);
      }
      elf.hold(null);
      elf.setResponding(false);
      elf.setAnim("idle");
      if (reply.mood === "nap") world.startActivity("nap", elf);
      if (reply.act && !IMMEDIATE_ACTS.has(reply.act)) {
        const name = reply.act;
        if (name === "sneeze") world.topicAt.sneeze = -1e9; // asked for: masks even if someone sneezed recently
        after(0.2, () => world.trigger(name)); // once this script has ended, the elf can be cast
      }
    }

    const respond = (elf, reply) => {
      lastElf = elf;
      lastAt = world.time;
      const acting = elf.social && elf.social.kind === "scene";
      if (!scriptLoop() || acting) {
        // No script loop (reduced motion) or the elf is in a scene: just answer.
        elf.setResponding(true);
        const speak = () => {
          if (reply.text) {
            elf.say(reply.text, 4);
            setTimeout(() => elf.setResponding(false), 4000);
            if (reply.act && reply.act !== "dance") act(reply.act, elf);
          } else setTimeout(speak, 200);
        };
        speak();
        return;
      }
      elf.stop();
      elf.run(answer(elf, reply), "talk");
    };

    /** Everyone else looks over to the chat box and reacts (wave, cheer, dance …). */
    function* notice(elf, mood, delay) {
      yield* wait(delay);
      elf.face(world.width);
      if (mood === "dance") {
        elf.setAnim("dance");
        yield* wait(rand(3, 4.5));
      } else if (mood === "jump") {
        elf.setAnim("cheer");
        for (let i = 0; i < 3; i++) {
          yield* hop(elf, rand(420, 560));
          yield* wait(rand(0.05, 0.25));
        }
      } else if (mood === "nap") {
        yield* wait(rand(0.3, 1.5));
        if (chance(0.45)) {
          after(0.1, () => world.startActivity("nap", elf));
          return;
        }
        elf.setAnim("idle");
        yield* wait(1);
      } else {
        elf.setAnim(mood && mood !== "talk" ? mood : "idle");
        if (mood === "cheer") yield* hop(elf, 340);
        yield* wait(rand(0.9, 1.6));
      }
      elf.setAnim("idle");
    }

    /** Another elf chimes in. */
    function* chime(elf, line, mood, delay, prop) {
      yield* wait(delay);
      elf.setResponding(true);
      yield* stepOut(elf);
      elf.face(world.width);
      if (prop) elf.hold(prop);
      elf.setAnim(mood === "dance" ? "dance" : mood === "wave" ? "wave" : mood === "shiver" ? "shiver" : "talk");
      elf.say(line, Math.min(4.5, 2 + line.length * 0.03), "", false);
      if (mood === "cheer") yield* hop(elf, 360);
      if (mood === "jump") {
        elf.setAnim("cheer");
        for (let i = 0; i < 2; i++) yield* hop(elf, rand(440, 560));
      }
      yield* wait(mood === "dance" ? 3.5 : 2.3);
      elf.hold(null);
      elf.setResponding(false);
      elf.setAnim("idle");
      if (mood === "nap" && chance(0.6)) world.startActivity("nap", elf);
    }

    const runScript = (elf, script) => {
      elf.stop();
      elf.run(script, "talk");
    };

    const noticeAll = (primary, mood) => {
      if (!scriptLoop()) return;
      crowd([primary]).forEach((e) => runScript(e, notice(e, mood, rand(0.05, 0.7))));
    };

    const chimeIn = (elf, line, mood, delay, prop) => {
      if (scriptLoop()) runScript(elf, chime(elf, line, mood, delay, prop));
      else
        setTimeout(() => {
          elf.setResponding(true);
          elf.say(line, 3.2, "", false);
          setTimeout(() => elf.setResponding(false), 3200);
        }, delay * 1000);
    };

    /**
     * A few others answer after the first elf (everyone, if the message was
     * meant for all of them). Returns the elves that chimed in.
     */
    const chorus = (primary, intent, text, start, max = Infinity) => {
      const everyone = Boolean(intent && intent.everyone) || everyoneRe.test(text);
      const others = shuffle(crowd([primary]));
      const count = Math.min(max, everyone ? others.length : 2 + Math.floor(Math.random() * 2), others.length);
      const speakers = others.slice(0, count);
      let delay = start;
      const used = new Set();
      speakers.forEach((e) => {
        let line = chorusLine(intent, e);
        for (let i = 0; i < 4 && line && used.has(line); i++) line = chorusLine(intent, e);
        if (!line || used.has(line)) return; // no repeats within one round
        used.add(line);
        delay += everyone ? rand(0.7, 1.1) : rand(1, 1.6);
        chimeIn(e, line, intent ? intent.mood : null, delay, intent && intent.props ? e.prop : null);
      });
      return speakers;
    };

    // ---- AI elves (optional) ----------------------------------------------------------
    const ai = { kind: null, size: null, choices: [], ready: false, engine: null, sessions: new Map(), histories: new Map(), f16: false };
    let noF16 = false; // the GPU can't run our own models (no WebGPU or no shader-f16); Toni says so once
    const langOptions = () => ({
      expectedInputs: [{ type: "text", languages: [lang] }],
      expectedOutputs: [{ type: "text", languages: [lang] }],
    });

    const HISTORY = 4; // messages per elf kept for the next request (each one is read again)
    // The built-in model's session remembers everything said in it, so it would grow (and slow
    // down) with every message: after this many prompts an elf gets a fresh session that only
    // starts with its last HISTORY messages.
    const SESSION_PROMPTS = 3;
    const sessionPrompts = new Map(); // elf name → prompts in its current built-in session
    const systemPrompt = (elf) => promptFor(about, elf, recipient);

    /**
     * A short description of the moment (≈300 characters): what the elf was
     * doing, what is going on on the card, what was just said, the date.
     * Taken before the elf turns to the visitor.
     */
    const situation = (elf) => {
      const c = about.context;
      const others = (s) => ((s && s.members) || []).filter((m) => m && m !== elf).map((m) => m.name).join(", ");
      let doing = c.doing.idle;
      const kind = elf.social && elf.social.kind;
      if (elf.task === "drowning") doing = c.doing.drowning;
      else if (elf.sleeping) doing = c.doing.woken;
      else if (elf.anim === "dizzy") doing = c.doing.dizzy;
      else if (elf.task === "scene") {
        const story = world.activeStories[world.activeStories.length - 1];
        doing = c.doing.scene((story && c.scenes[story.name]) || "");
      } else if (kind && typeof c.doing[kind] === "function") doing = c.doing[kind](others(elf.social));
      else if (elf.anim === "throw" || elf.anim === "crouch") doing = c.doing.snowball;
      else if (typeof c.doing[elf.task] === "string") doing = c.doing[elf.task];
      // Most important first; whatever doesn't fit into ~340 characters is left out
      const story = world.activeStories[world.activeStories.length - 1];
      const ownScene = elf.task === "scene" && story ? story.name : null;
      const scenes = [...new Set(world.activeStories.filter((s) => s.name !== ownScene).map((s) => c.scenes[s.name]).filter(Boolean))];
      const wet = world.elves.filter((e) => e.task === "drowning" && e !== elf).map((e) => e.name);
      const prop = elf.propEl.classList.contains("is-visible") ? elf.propEl.textContent : "";
      const recent = world.recentLines
        .filter((l) => world.time - l.time < 20 && l.text !== ui.thinking)
        .slice(-3)
        .map((l) => `${l.name}: „${[...l.text].slice(0, 50).join("")}“`); // whole characters: never half an emoji
      const countdown = document.getElementById("countdown");
      const candidates = [
        c.you(elf.name, doing),
        prop && c.holding(prop),
        wet.length && c.inWater(wet.join(", ")),
        scenes.length && c.happening(scenes.join("; ")),
        world.sleigh && c.sleigh,
        recent.length && c.said(recent.join("; ")),
        countdown && !countdown.hidden && countdown.textContent && c.date(countdown.textContent),
        world.conga && c.conga,
        world.snowman && !world.snowman.removed && c.snowman,
        world.isMusicOn() && c.music,
        elf.snow > 0.6 && c.snowy,
      ].filter(Boolean);
      let text = "";
      for (const part of candidates) {
        if ((text + " " + part).length > 340) continue;
        text = text ? `${text} ${part}` : part;
      }
      return text;
    };

    /** What this device can run: the browser's built-in model and/or WebLLM sizes. */
    const detectAI = async () => {
      const choices = [];
      try {
        if ("LanguageModel" in self) {
          // Some Chrome builds never answer this; don't let that hide the other options
          const availability = await Promise.race([
            self.LanguageModel.availability(langOptions()),
            new Promise((resolve) => setTimeout(() => resolve("unavailable"), 3000)),
          ]);
          if (availability && availability !== "unavailable") choices.push({ key: "builtin", kind: "builtin" });
        }
      } catch {
        /* not supported */
      }
      try {
        const saveData = navigator.connection && navigator.connection.saveData;
        if (!navigator.gpu) noF16 = true;
        else if (!saveData && world.width >= 600) {
          const adapter = await navigator.gpu.requestAdapter();
          noF16 = !adapter || !adapter.features.has("shader-f16");
          // WebLLM's runtime asks for 10 storage buffers per shader stage; Firefox offers 9
          if (adapter && adapter.limits.maxStorageBuffersPerShaderStage >= WEBLLM_MIN_BUFFERS) {
            ai.f16 = adapter.features.has("shader-f16");
            const roomy = adapter.limits.maxStorageBufferBindingSize >= 2 ** 30;
            // the large model only with half-precision shaders (without them it needs even more memory)
            WEBLLM_SIZES.filter((size) => (roomy && ai.f16) || !size.big).forEach((size) => choices.push({ key: size.key, kind: "webllm", size }));
          }
        }
      } catch {
        /* no WebGPU */
      }
      return choices;
    };

    const loadAI = async (onProgress) => {
      if (ai.kind === "builtin") {
        const session = await self.LanguageModel.create({
          ...langOptions(),
          monitor(m) {
            m.addEventListener("downloadprogress", (e) => onProgress(e.loaded));
          },
        });
        session.destroy();
        return;
      }
      const webllm = await import(WEBLLM_URL);
      const options = { initProgressCallback: (r) => onProgress(r.progress) };
      const own = ai.size.own && ai.f16 ? ai.size.own : null;
      const model = webllmModel(own || ai.size, ai.f16);
      if (own) {
        // same tensors as the prebuilt model, so its compiled library fits
        const list = webllm.prebuiltAppConfig.model_list;
        const lib = list.find((r) => r.model_id === webllmModel(ai.size, true));
        const record = { ...lib, model_id: model, model: new URL(`${own.path}${model}/`, location.href).href };
        options.appConfig = { ...webllm.prebuiltAppConfig, model_list: [...list, record] };
      }
      try {
        // In a worker, so the animations keep running smoothly while it thinks
        const src = `import { WebWorkerMLCEngineHandler } from "${WEBLLM_URL}";
          const handler = new WebWorkerMLCEngineHandler();
          self.onmessage = (msg) => handler.onmessage(msg);`;
        ai.worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })), { type: "module" });
        ai.engine = await webllm.CreateWebWorkerMLCEngine(ai.worker, model, options);
      } catch {
        unloadAI(); // a half-started worker would keep its memory
        ai.engine = await webllm.CreateMLCEngine(model, options);
      }
    };

    /** Frees the model (graphics memory and all), e.g. before switching to another size. */
    const unloadAI = async () => {
      const { engine, worker } = ai;
      // A request still running dies with the worker and may never settle: start a fresh
      // queue, so it can't hold up the next model (its late bookkeeping is ignored)
      pace.gen += 1;
      pace.pending = 0;
      aiChain = Promise.resolve();
      ai.engine = null;
      ai.worker = null;
      ai.sessions.forEach((session) => session.destroy());
      ai.sessions.clear();
      sessionPrompts.clear();
      ai.histories.clear();
      if (engine && engine.unload) await withTimeout(engine.unload().catch(() => {}), 5000);
      if (worker) worker.terminate();
    };

    /** Every line the AI wrote (bubbles with these texts are tinted yellow). */
    const aiMade = new Set();
    world.bubbleStyles.push((elf, text) => (aiMade.has(text) ? "bubble--ai" : ""));

    const aiReply = async (elf, text, context = "") => {
      // The moment goes with the message (not into the system prompt or the history)
      const content = context ? `[${about.context.label}: ${context}]\n${text}` : text;
      pace.inChars = Math.round(pace.inChars * 0.7 + (systemPrompt(elf).length + content.length) * 0.3);
      let out;
      if (ai.kind === "builtin") {
        let session = ai.sessions.get(elf.name);
        if (session && (sessionPrompts.get(elf.name) || 0) >= SESSION_PROMPTS) {
          session.destroy();
          session = null;
        }
        if (!session) {
          session = await self.LanguageModel.create({
            ...langOptions(),
            initialPrompts: [{ role: "system", content: systemPrompt(elf) }, ...(ai.histories.get(elf.name) || [])],
          });
          ai.sessions.set(elf.name, session);
          sessionPrompts.set(elf.name, 0);
        }
        sessionPrompts.set(elf.name, sessionPrompts.get(elf.name) + 1);
        out = await session.prompt(content);
      } else {
        const history = ai.histories.get(elf.name) || [];
        const res = await ai.engine.chat.completions.create({
          messages: [{ role: "system", content: systemPrompt(elf) }, ...history, { role: "user", content }],
          max_tokens: 48,
          temperature: 0.7,
        });
        out = res.choices[0].message.content;
      }
      // Everyone the model might write lines for: the other elves and the visitor
      const clean = tidy(out, elf.name, [...world.elves.map((e) => e.name), recipient]);
      {
        // Only the elf's own cleaned line goes into the history, so the model doesn't learn to write
        // scripts (WebLLM sends it with every request; the built-in model starts a fresh session with it)
        const history = ai.histories.get(elf.name) || [];
        const turn = clean ? [{ role: "user", content: text }, { role: "assistant", content: clean }] : [];
        ai.histories.set(elf.name, [...history, ...turn].slice(-HISTORY));
      }
      if (!clean || BLOCKED.test(clean)) return null;
      // An elf that only parrots a line it was given (message, recent lines) or one on screen says nothing instead
      if (echoes(clean, [content, ...world.bubbles.map((b) => b.el.textContent)])) return null;
      aiMade.add(clean); // its bubble gets the yellow AI shade
      if (aiMade.size > 200) aiMade.delete(aiMade.values().next().value);
      return clean;
    };

    // ---- Pacing: on a slow device the model must leave the graphics chip some room -------
    // The model and the animation share the GPU. Each request is timed; once replies take
    // longer than SLOW_MS, the elves' own AI chatter waits REST × the reply time after each
    // request (the GPU then works at most ~40 % of the time) and conversations start half
    // as often. Answers to the visitor never wait.
    const SLOW_MS = 3500;
    const REST = 1.5;
    const pace = { requests: 0, busyMs: 0, avgMs: 0, lastEnd: -1e9, pending: 0, inChars: 0, gen: 0 };
    const slowAI = () => pace.requests >= 2 && pace.avgMs > SLOW_MS;
    /** Once per model: says so in the AI status line (a bigger model gets the tip to switch). */
    const onSlowAI = () => {
      if (aiButton.disabled) return; // switching models: that status line matters more
      const big = loaded && (loaded.key === "medium" || loaded.key === "large");
      status.textContent = big ? ui.aiSlowBig : ui.aiSlow;
    };
    /** Seconds the model should still rest before more elf chatter (0 on a fast device). */
    const restLeft = () => (slowAI() ? Math.max(0, pace.avgMs * REST - (performance.now() - pace.lastEnd)) / 1000 : 0);
    /** May the elves start a new AI conversation now? (nothing queued, and rested) */
    const aiRested = () => pace.pending === 0 && restLeft() === 0;

    // One model, one request at a time: everything that asks the AI queues up here
    let aiChain = Promise.resolve();
    const queueAI = (fn) => {
      pace.pending += 1;
      const gen = pace.gen;
      const timed = async () => {
        const t = performance.now();
        try {
          return await fn();
        } finally {
          if (gen === pace.gen) count(performance.now() - t);
        }
      };
      const count = (ms) => {
        pace.requests += 1;
        pace.busyMs += ms;
        pace.avgMs = pace.requests === 1 ? ms : pace.avgMs * 0.7 + ms * 0.3;
        pace.lastEnd = performance.now();
        pace.pending -= 1;
        if (slowAI() && !pace.told) {
          pace.told = true;
          onSlowAI();
        }
      };
      const run = aiChain.then(timed, timed);
      aiChain = run.catch(() => {});
      return run;
    };

    // ---- Elves overhearing each other (only with the AI on) ---------------------------
    // A normal line starts a conversation now and then; every AI reply may be answered
    // again, with a chance that keeps falling, so talks run on for a while and fade out.
    // Adjustable in the admin panel (card.js)
    const aiTalk = {
      start: 0.25, // chance that a normal line starts a conversation
      pause: 25, // seconds between conversations starting
      topic: 0.5, // chance (checked every 10 s) that an elf brings up one of the hidden topics
      cont: 0.8, // chance that the first AI reply gets answered …
      decay: 0.65, // … multiplied by this every further round: 80 %, 52 %, 34 %, 22 % …
      maxDepth: 10,
    };
    const CONTINUE_CHANCE = (depth) => aiTalk.cont * aiTalk.decay ** (depth - 1);
    let startedAt = -1e9;
    let overhearing = false;
    const aiLines = new Set(); // answers to the visitor: not part of elf conversations
    const threads = new Map(); // AI line → { depth, lines: [{elf, text}] }

    function* remarkTo(elf, speaker, line) {
      elf.face(speaker.x);
      elf.setAnim("talk");
      elf.say(line, Math.min(5, 2.2 + line.length * 0.035));
      yield* wait(Math.min(5, 2.2 + line.length * 0.035));
      elf.setAnim("idle");
      yield* wait(6); // stays and listens: the other one may answer
    }

    /** The other one in the conversation turns to listen for a moment. */
    function* listenTo(elf, other) {
      elf.face(other.x);
      elf.setAnim("idle");
      yield* wait(8);
    }

    /** Could this elf say something right now (without interrupting anything important)? */
    const okToSpeak = (e) => e.visible && !e.dragging && !e.airborne && !e.sleeping && !e.protected;

    /** Can this elf join a conversation right now? */
    const canChat = (e) =>
      e.visible && !e.dragging && !e.airborne && !e.sleeping && !e.protected && (e.available || e.task === "overhear");

    const overhear = (speaker, text) => {
      if (!ai.ready || busy || overhearing || pace.pending > 0) return;
      if (speaker.responding || aiLines.has(text) || text === ui.thinking) return;
      const thread = threads.get(text);
      const depth = thread ? thread.depth : 0;
      if (!thread) {
        if (text.replace(/[^\p{L}]/gu, "").length < 8) return; // emoji and "Hey!" don't start a talk
        if (!aiRested()) return; // a slow model rests between conversations
        if (world.time - startedAt < aiTalk.pause * (slowAI() ? 2 : 1) || !chance(aiTalk.start)) return;
      } else if (depth >= aiTalk.maxDepth || !chance(CONTINUE_CHANCE(depth))) {
        return;
      }
      // Usually the one who spoke before answers (back and forth); now and then someone nearby joins
      const before = thread && (thread.lines.length > 1 ? thread.lines[thread.lines.length - 2].elf : thread.to);
      const nearby = world.elves
        .filter((e) => e !== speaker && canChat(e) && Math.abs(e.x - speaker.x) < 260 * world.baseScale)
        .sort((a, b) => Math.abs(a.x - speaker.x) - Math.abs(b.x - speaker.x));
      const near = before && before !== speaker && canChat(before) && chance(0.75) ? before : nearby[0];
      if (!near) return;
      if (!thread) startedAt = world.time;
      overhearing = true;
      const lines = thread ? thread.lines : [{ elf: speaker, text }];
      const prompt = thread
        ? about.conversation(lines.slice(-4).map((l) => ({ name: l.elf.name, text: l.text })), near.name)
        : about.overheard(speaker.name, text);
      // a short pause, so the last line can be read before the next one appears
      const ask = () => {
        if (!ai.ready) {
          overhearing = false;
          return;
        }
        // something else got the model in the meantime: wait for it (and the rest) first
        if (pace.pending > 0 || restLeft() > 0) {
          after(Math.max(0.5, restLeft()), ask);
          return;
        }
        send();
      };
      const send = () =>
        withTimeout(
          queueAI(() => aiReply(near, prompt, situation(near))),
          20000
        )
          .then((line) => {
            overhearing = false; // before speaking: the reply itself may be answered again
            if (!line || !okToSpeak(near) || busy) return;
            threads.set(line, { depth: depth + 1, lines: [...lines, { elf: near, text: line }].slice(-6) });
            if (scriptLoop() && (near.available || near.task === "overhear")) {
              near.stop();
              near.run(remarkTo(near, speaker, line), "overhear");
              // the one who was spoken to turns round and listens (unless busy with something)
              if (speaker !== near && speaker.visible && (speaker.available || speaker.task === "overhear")) {
                speaker.stop();
                speaker.run(listenTo(speaker, near), "overhear");
              }
            } else {
              near.say(line, 4); // busy with something light: just say it
            }
          })
          // (not in a finally: the reply may already have started the next round of this talk)
          .catch(() => {
            overhearing = false;
          });
      // an answer in a running conversation waits while a slow model rests (it isn't dropped)
      if (thread) after(Math.max(1.6, restLeft()), ask);
      else ask();
    };

    // ---- Hidden topics (only with the AI on) ---------------------------------------------
    // Now and then an elf brings up one of chat.aiTopics with a neighbour; the neighbour
    // always answers once, after that the conversation fades out like any other.
    const TOPIC_PAUSE = 45; // seconds between two hidden topics
    let topicAt = -1e9;
    let topicDeck = [];
    const nextTopic = () => {
      if (!topicDeck.length) topicDeck = shuffle([...(chat.aiTopics || [])]);
      return topicDeck.pop();
    };
    const raiseTopic = () => {
      if (!ai.ready || busy || overhearing || !aiRested() || !(chat.aiTopics || []).length) return;
      // own pause (ordinary talks start often), but not right on top of another conversation
      if (world.time - topicAt < TOPIC_PAUSE || world.time - startedAt < 8 || !chance(aiTalk.topic)) return;
      const reach = 260 * world.baseScale;
      const pairs = [];
      world.elves.filter(canChat).forEach((a) => {
        world.elves.forEach((b) => b !== a && canChat(b) && Math.abs(a.x - b.x) < reach && pairs.push([a, b]));
      });
      const pair = pick(pairs);
      if (!pair) return;
      const [speaker, partner] = pair;
      const topic = nextTopic();
      startedAt = topicAt = world.time;
      overhearing = true;
      withTimeout(
        queueAI(() => aiReply(speaker, about.topic(topic, partner.name), situation(speaker))),
        20000
      )
        .then((line) => {
          overhearing = false; // before speaking: the partner answers via overhear()
          if (!line || busy || !canChat(speaker)) return;
          // depth 0: CONTINUE_CHANCE(0) is above 1 with the defaults, so the partner answers
          threads.set(line, { depth: 0, lines: [{ elf: speaker, text: line }], to: partner });
          speaker.stop();
          speaker.run(remarkTo(speaker, partner, line), "overhear");
          if (canChat(partner)) {
            partner.stop();
            partner.run(listenTo(partner, speaker), "overhear");
          }
        })
        .catch(() => {})
        .finally(() => {
          overhearing = false;
        });
    };
    let topicTicker = 0;
    /** Checks every 10 s of card time while the AI is on (stops when it is switched off). */
    const startTopics = () => {
      const id = ++topicTicker;
      let t = 0;
      world.every((dt) => {
        if (id !== topicTicker || !ai.ready) return false;
        t += dt;
        if (t >= 10) {
          t = 0;
          raiseTopic();
        }
        return true;
      });
    };

    const withTimeout = (promise, ms) =>
      Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);

    // ---- UI ------------------------------------------------------------------------------
    const root = document.createElement("div");
    root.className = "talk";
    root.hidden = true;
    root.innerHTML = `
      <form class="talk__panel" hidden>
        <div class="talk__chips" role="group"></div>
        <div class="talk__row">
          <input class="talk__input" type="text" maxlength="160" autocomplete="off" enterkeyhint="send" />
          <button class="talk__send" type="submit"></button>
        </div>
        <div class="talk__ai" hidden>
          <button class="talk__ai-button" type="button"></button>
          <div class="talk__ai-sizes" role="group" hidden></div>
          <button class="talk__ai-confirm" type="button" hidden></button>
        </div>
        <p class="talk__status" aria-live="polite"></p>
      </form>
      <button class="talk__toggle" type="button" aria-expanded="false"><span aria-hidden="true">💬</span></button>`;
    const $ = (sel) => root.querySelector(sel);
    const panel = $(".talk__panel");
    const input = $(".talk__input");
    const toggle = $(".talk__toggle");
    const status = $(".talk__status");
    const aiBox = $(".talk__ai");
    const aiButton = $(".talk__ai-button");
    const aiConfirm = $(".talk__ai-confirm");
    const aiSizes = $(".talk__ai-sizes");
    aiSizes.setAttribute("aria-label", ui.aiSizesLabel);
    const chips = $(".talk__chips");
    chips.setAttribute("aria-label", ui.suggestionsLabel);
    input.setAttribute("aria-label", ui.label);
    $(".talk__send").textContent = ui.send;
    toggle.setAttribute("aria-label", ui.open);
    toggle.title = ui.open;
    aiButton.textContent = ui.ai;
    aiConfirm.textContent = ui.aiConfirm;
    document.body.appendChild(root);

    const setOpen = (open) => {
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? ui.close : ui.open);
      toggle.title = open ? ui.close : ui.open;
      root.classList.toggle("is-open", open);
      if (open) input.focus();
      if (open && noF16) {
        noF16 = false;
        const toni = world.elves.find((e) => canSpeak(e) && e.own("noF16"));
        if (toni) chimeIn(toni, toni.own("noF16"), "talk", 1.2);
      }
    };
    toggle.addEventListener("click", () => setOpen(panel.hidden));
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });

    /** The visitor's own words float up from the chat box. */
    const showOwnWords = (text) => {
      const el = document.createElement("div");
      el.className = "talk__you";
      const strong = document.createElement("strong");
      strong.textContent = `${ui.you}: `;
      el.append(strong, text);
      el.addEventListener("animationend", () => el.remove());
      root.appendChild(el);
    };

    // ---- Suggestions -------------------------------------------------------------------
    const suggestions = chat.suggestions || {};
    const usedSuggestions = new Set();
    const askedByName = new Set();
    const askedFollowUps = new Set(); // "Name|template"
    let sent = 0;

    /** An elf on screen that hasn't been asked by name yet (people with facts first). */
    const someoneToAsk = () => {
      const onScreen = world.elves.filter((e) => e.visible || !world.running);
      const fresh = onScreen.filter((e) => !askedByName.has(e.name));
      const withFacts = fresh.filter((e) => e.hasFacts);
      return pick(withFacts.length ? withFacts : fresh.length ? fresh : onScreen);
    };

    const fillSuggestion = (template, elf) => template.replace(/\{name\}/g, (elf || someoneToAsk() || { name: "" }).name);

    /** Up to three chips: a follow-up for the elf that just answered, then new questions. */
    const showSuggestions = (lastSpeaker) => {
      const next = [];
      if (!sent && suggestions.start) {
        suggestions.start.forEach((t) => next.push({ template: t, text: fillSuggestion(t) }));
      } else if (lastSpeaker && suggestions.followUp) {
        const hasMore = lastSpeaker.hasFacts || (lastSpeaker.persona.musing || []).length > 0;
        const open = hasMore ? suggestions.followUp.filter((t) => !askedFollowUps.has(`${lastSpeaker.name}|${t}`)) : [];
        if (open.length) {
          const t = pick(open);
          next.push({ template: t, follow: `${lastSpeaker.name}|${t}`, text: fillSuggestion(t, lastSpeaker) });
        }
      }
      let pool = (suggestions.pool || []).filter((t) => !usedSuggestions.has(t));
      if (pool.length < 2) {
        usedSuggestions.clear();
        pool = suggestions.pool || [];
      }
      for (const t of shuffle(pool)) {
        if (next.length >= 3) break;
        if (next.some((n) => n.template === t)) continue; // one of each kind per row
        next.push({ template: t, text: fillSuggestion(t) });
      }
      chips.textContent = "";
      next.forEach(({ template, follow, text }) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "talk__chip";
        chip.textContent = text;
        chip.addEventListener("click", () => {
          if (follow) askedFollowUps.add(follow);
          else if (template) usedSuggestions.add(template);
          send(text);
        });
        chips.appendChild(chip);
      });
      input.placeholder = next.length ? ui.placeholder.replace("{s}", next[0].text) : "";
    };

    panel.addEventListener("submit", (e) => {
      e.preventDefault();
      send(input.value);
    });

    const send = async (raw) => {
      const text = [...String(raw).trim()].slice(0, 160).join("");
      if (text && onCommand && onCommand(text)) {
        input.value = "";
        return;
      }
      if (!text || busy) return;
      input.value = "";
      sent += 1;
      showOwnWords(text);
      (suggestions.pool || []).forEach((t) => {
        if (t.replace(/\{name\}/g, "").trim() && text.includes(t.replace(/\{name\},?\s*/g, "").trim())) usedSuggestions.add(t);
      });
      if (suggestions.start) suggestions.start.forEach((t) => text === t && usedSuggestions.add(t));
      world.elves.forEach((el) => {
        if (!mentions(text, el.name)) return;
        askedByName.add(el.name);
        (suggestions.followUp || []).forEach((t) => {
          if (text.includes(t.replace(/\{name\},?\s*/g, "").replace(/[!?.]$/, "").trim())) askedFollowUps.add(`${el.name}|${t}`);
        });
      });
      const intent = findIntent(text);
      const elf = chooseElf(text, intent);
      if (!elf) return;
      const outside = outsideReply && outsideReply(text);
      if (outside) {
        const reply = { text: null, mood: outside.mood };
        noticeAll(elf, outside.mood);
        respond(elf, reply);
        after(0.5, () => (reply.text = outside.text));
        showSuggestions(elf);
        return;
      }
      const rules = ruleReply(text, elf, intent);
      const everyone = Boolean(intent && intent.everyone) || everyoneRe.test(text);
      const reply = { text: null, act: rules.act, prop: rules.prop, mood: rules.mood };
      const moment = ai.ready ? situation(elf) : ""; // before everyone turns to the chat box
      noticeAll(elf, rules.rude ? null : intent && intent.mood);
      respond(elf, reply);
      // With the AI on it writes the answer; keyword actions (snow, sleigh …) still happen.
      // Messages for the whole group stay with the rules, as everyone answers in turn.
      const useAI = ai.ready && !rules.rude && !(intent && intent.everyone);
      if (!useAI) {
        after(0.5, () => (reply.text = rules.text));
        if (!rules.rude) chorus(elf, intent, text, 1.4);
        showSuggestions(elf);
        return;
      }
      busy = true;
      elf.say(ui.thinking, 20, "", false);
      try {
        reply.text = (await withTimeout(queueAI(() => aiReply(elf, text, moment)), 25000)) || rules.text;
        aiLines.add(reply.text);
        // Others react right away; a second elf answers what the first one said
        const quick = chorus(elf, intent, text, 1.2, everyone ? Infinity : 1);
        const second = pick(crowd([elf, ...quick]));
        if (second && !everyone) {
          const follow = await withTimeout(
            queueAI(() => aiReply(second, about.followUp(recipient, text, elf.name, reply.text), situation(second))),
            20000
          );
          if (follow) aiLines.add(follow);
          if (follow) chimeIn(second, follow, "talk", 0.2);
        }
      } catch {
        reply.text = reply.text || rules.text;
      } finally {
        busy = false;
        showSuggestions(elf);
      }
    };

    // ---- Switching the AI on: pick a model, then load it (or switch / switch off later) ---
    const OFF = { key: "off", kind: null };
    let chosen = null;
    let loaded = null; // the choice that is running right now
    let warned = false;
    const choose = (choice) => {
      chosen = choice;
      aiSizes.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.key === choice.key)));
      const size = ui.aiSizes[choice.key];
      status.textContent = choice === OFF ? size.note : `${size.note} ${ui.aiPrivate}`;
      aiConfirm.textContent = choice === OFF ? ui.aiOffConfirm : ui.aiConfirm;
      aiConfirm.hidden = choice === loaded || (choice === OFF && !loaded);
    };
    const showChoices = () => {
      aiSizes.textContent = "";
      // test models only in admin mode (?admin or iddqd)
      const offered = ai.choices.filter((c) => !(c.size && c.size.admin) || document.body.classList.contains("is-admin") || c === loaded);
      (loaded ? [...offered, OFF] : offered).forEach((choice) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "talk__ai-size";
        b.dataset.key = choice.key;
        b.textContent = ui.aiSizes[choice.key].label;
        b.addEventListener("click", () => choose(choice));
        aiSizes.appendChild(b);
      });
      aiSizes.hidden = offered.length < 2 && !loaded; // nothing to pick with a single option
      choose(loaded || (offered.includes(chosen) && chosen) || offered[0]);
    };
    /** After loading, the AI button names the model and opens the picker again. */
    const labelButton = () => {
      aiButton.textContent = loaded ? ui.aiSwitch.replace("{model}", ui.aiSizes[loaded.key].label) : ui.ai;
    };
    aiButton.addEventListener("click", showChoices);
    aiConfirm.addEventListener("click", async () => {
      if (!chosen || chosen === loaded) return;
      const next = chosen;
      aiConfirm.hidden = true;
      aiSizes.hidden = true;
      aiButton.disabled = true;
      if (loaded) {
        // Switching: stop new AI requests, let the current one finish, then free the old model
        ai.ready = false;
        const i = world.sayListeners.indexOf(overhear);
        if (i >= 0) world.sayListeners.splice(i, 1);
        status.textContent = ui.aiUnloading;
        await withTimeout(aiChain, 8000);
        await unloadAI();
        loaded = null;
        labelButton();
      }
      if (next === OFF) {
        status.textContent = ui.aiOffDone;
        aiButton.disabled = false;
        return;
      }
      ai.kind = next.kind;
      ai.size = next.size || null;
      status.textContent = ui.aiLoading.replace("{p}", "0");
      try {
        await loadAI((p) => {
          status.textContent = ui.aiLoading.replace("{p}", String(Math.round((p || 0) * 100)));
        });
        ai.ready = true;
        loaded = next;
        Object.assign(pace, { requests: 0, busyMs: 0, avgMs: 0, told: false });
        world.sayListeners.push(overhear); // from now on, elves sometimes answer each other via the AI
        startTopics();
        status.textContent = ui.aiReady;
        if (!warned) {
          warned = true;
          // A word of warning from the fact-checker (and a nod from the automation-bias expert)
          const warner = world.elves.find((e) => e.visible && e.own("aiWarning"));
          if (warner) chimeIn(warner, warner.own("aiWarning"), "talk", 0.4);
          const agree = world.elves.find((e) => e !== warner && e.visible && e.own("aiWarningAgree"));
          if (agree) chimeIn(agree, agree.own("aiWarningAgree"), "talk", warner ? 3.6 : 0.4);
        }
      } catch (err) {
        // The visitor gets the friendly line; the console says why (WebGPU, memory, download …)
        console.warn(`Xmas card: the AI (${next.key}) did not start:`, err && err.message ? err.message : err);
        await unloadAI();
        status.textContent = ui.aiFailed;
      }
      labelButton();
      aiButton.disabled = false; // switch later, or try again (e.g. with a smaller model)
    });

    return {
      /** For testing: the context an AI elf would get right now. */
      situation,
      /** How often AI elves talk to each other (edited live by the admin panel). */
      aiTalk,
      /** How hard the model works on this device (requests, time per reply, slow or not). */
      aiStats: () => ({ requests: pace.requests, busyMs: Math.round(pace.busyMs), avgMs: Math.round(pace.avgMs), avgInChars: pace.inChars, slow: slowAI() }),
      /** Shows the chat button (after the card has been opened). */
      async show() {
        root.hidden = false;
        showSuggestions(null);
        // A little later, an elf points out that you can write to them
        setTimeout(() => {
          const elf = world.elves.find((e) => e.visible && e.available);
          if (elf && panel.hidden) elf.say(ui.hint, 4, "", false);
        }, 14000);
        ai.choices = await detectAI();
        aiBox.hidden = !ai.choices.length;
      },
    };
  };

  // The prompt pieces and clean-up are shared with tools/model-bakeoff.html
  window.XmasTalk = { create, ABOUT, promptFor, tidy, echoes, BLOCKED, WEBLLM_URL };
})();
