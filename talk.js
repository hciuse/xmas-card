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
 * Exposes window.XmasTalk.create(options).
 */
(() => {
  const { wait, hop, pick, rand, chance, shuffle } = window.XmasElves.kit;

  // WebLLM is only fetched when the visitor switches the AI elves on.
  const WEBLLM_URL = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.88/+esm";
  const webllmModel = (f16) => `Qwen2.5-1.5B-Instruct-${f16 ? "q4f16_1" : "q4f32_1"}-MLC`;

  /** Words that end the conversation politely (input) or discard an AI answer (output). */
  const BLOCKED =
    /\b(sex\w*|porn\w*|nackt\w*|nude\w*|kill\w*|töte\w*|tot\b|nazi\w*|hitler|fick\w*|fuck\w*|shit\w*|schei(ß|ss)\w*|arsch\w*|idiot\w*|hure\w*|bitch\w*|drogen|drugs?|waffen?|weapons?)\b/i;

  const normalise = (s) =>
    String(s)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();

  const mentions = (text, name) => new RegExp(`(^|[^a-z])${normalise(name)}([^a-z]|$)`).test(normalise(text));

  /** Keeps an AI answer short and plain: at most two sentences, ~180 characters. */
  const tidy = (raw) => {
    let t = String(raw || "")
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .replace(/\*+/g, "")
      .replace(/^[\s"„“'»«]+|[\s"“”'»«]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const sentences = t.match(/[^.!?…]+[.!?…]*/g) || [];
    t = sentences.slice(0, 2).join("").trim();
    if (t.length > 180) t = `${t.slice(0, 176).replace(/\s+\S*$/, "")} …`;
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
      followUp: (r, text, name, answer) =>
        `${r || "Die Person"} hat geschrieben: „${text}“ ${name} hat geantwortet: „${answer}“ Reagiere kurz darauf, in einem Satz, aus deiner Sicht.`,
      rules:
        "Regeln: Antworte immer auf Deutsch, herzlich und witzig, in höchstens zwei kurzen Sätzen (unter 25 Wörtern) und mit höchstens einem Emoji. Erfinde nichts über dein Gegenüber oder andere echte Menschen. Keine Politik, Religion, Medizin- oder Rechtsratschläge, nichts Gemeines oder Anzügliches. Lenke unpassende Fragen freundlich auf Weihnachten um. Du bist ein Elf, kein Mensch.",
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
      followUp: (r, text, name, answer) =>
        `${r || "The person"} wrote: “${text}” ${name} answered: “${answer}” React to that briefly, in one sentence, from your point of view.`,
      rules:
        "Rules: Always answer in English, warm and funny, in at most two short sentences (under 25 words) with at most one emoji. Don't make up anything about the person you're talking to or other real people. No politics, religion, medical or legal advice, nothing mean or suggestive. Steer unsuitable questions kindly back to Christmas. You are an elf, not a human.",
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
   * Creates the chat.
   * @param {Object} options
   * @param {Object} options.world - The elf world (elves.js)
   * @param {Object} options.ui - UI texts (config.js ui.talk)
   * @param {Object} options.chat - Rule-based replies (dialogues.js chat)
   * @param {string} options.lang
   * @param {string} [options.recipient] - Name from the link, if any
   */
  const create = ({ world, ui, chat, lang, recipient = "" }) => {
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
      if (!recipient) t = t.replace(/,?\s*\{R\}/g, "");
      const pitch = (elf.facts.pitch && pick(elf.facts.pitch)) || elf.own("musing") || pick(chat.fallback);
      const rwth = (elf.persona.musing || []).filter((l) => /RWTH/.test(l));
      const topic = elf.facts.topic ? pick(elf.facts.topic) : "";
      return t
        .replace(/\{R\}/g, recipient)
        .replace(/\{name\}/g, elf.name)
        .replace(/\{pitch\}/g, pitch)
        .replace(/\{rwth\}/g, rwth.length ? pick(rwth) : "RWTH! 🎓")
        .replace(/\{topic\}/g, topic)
        .replace(/\{prop\}/g, elf.prop || "")
        .replace(/\s+([!?.,])/g, "$1")
        .replace(/\s{2,}/g, " ")
        .trim();
    };

    const findIntent = (text) => (BLOCKED.test(text) ? null : intents.find((i) => i.re.test(text.trim())) || null);

    const ruleReply = (text, elf, intent) => {
      if (BLOCKED.test(text)) return { text: fillLine(pick(chat.rude), elf), rude: true };
      if (!intent) return { text: fillLine((chance(0.5) && elf.own("tap")) || pick(chat.fallback), elf) };
      return { text: fillLine(pick(intent.replies), elf), act: intent.act };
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
    const act = (name, elf) => {
      if (world.reducedMotion) return;
      if (name === "sleigh") world.trigger("sleigh");
      if (name === "gift") world.dropGift(elf.x + rand(-90, 90) * world.baseScale, -30);
      if (name === "snow") {
        const head = elf.headPoint();
        world.snow.burst(head.x, head.y - 60 * elf.scale, { count: 46, speed: 280 });
      }
    };

    /** The elf turns to the chat box, maybe "thinks", then answers. */
    function* answer(elf, reply) {
      elf.face(world.width);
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
      elf.setAnim("idle");
    }

    const respond = (elf, reply) => {
      lastElf = elf;
      lastAt = world.time;
      const acting = elf.social && elf.social.kind === "scene";
      if (!scriptLoop() || acting) {
        // No script loop (reduced motion) or the elf is in a scene: just answer.
        const speak = () => {
          if (reply.text) {
            elf.say(reply.text, 4);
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
      } else {
        elf.setAnim(mood && mood !== "talk" ? mood : "idle");
        if (mood === "cheer") yield* hop(elf, 340);
        yield* wait(rand(0.9, 1.6));
      }
      elf.setAnim("idle");
    }

    /** Another elf chimes in. */
    function* chime(elf, line, mood, delay) {
      yield* wait(delay);
      elf.face(world.width);
      elf.setAnim(mood === "dance" ? "dance" : mood === "wave" ? "wave" : "talk");
      elf.say(line, Math.min(4.5, 2 + line.length * 0.03), "", false);
      if (mood === "cheer") yield* hop(elf, 360);
      yield* wait(mood === "dance" ? 3.5 : 2.3);
      elf.setAnim("idle");
    }

    const runScript = (elf, script) => {
      elf.stop();
      elf.run(script, "talk");
    };

    const noticeAll = (primary, mood) => {
      if (!scriptLoop()) return;
      crowd([primary]).forEach((e) => runScript(e, notice(e, mood, rand(0.05, 0.7))));
    };

    const chimeIn = (elf, line, mood, delay) => {
      if (scriptLoop()) runScript(elf, chime(elf, line, mood, delay));
      else setTimeout(() => elf.say(line, 3.2, "", false), delay * 1000);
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
      speakers.forEach((e) => {
        const line = chorusLine(intent, e);
        if (!line) return;
        delay += everyone ? rand(0.7, 1.1) : rand(1, 1.6);
        chimeIn(e, line, intent ? intent.mood : null, delay);
      });
      return speakers;
    };

    // ---- AI elves (optional) ----------------------------------------------------------
    const ai = { kind: null, ready: false, engine: null, sessions: new Map(), histories: new Map(), f16: false };
    const langOptions = () => ({
      expectedInputs: [{ type: "text", languages: [lang] }],
      expectedOutputs: [{ type: "text", languages: [lang] }],
    });

    const systemPrompt = (elf) => {
      const parts = [about.intro(elf.name)];
      if (elf.facts.pitch) parts.push(about.pitch(elf.facts.pitch[0]));
      if (elf.facts.topic) parts.push(about.topics(elf.facts.topic.join(", ")));
      elf.tags.forEach((t) => about.tags[t] && parts.push(about.tags[t]));
      parts.push(recipient ? about.partner(recipient) : about.partnerUnknown);
      const examples = [...(elf.persona.musing || []), ...(elf.persona.tap || [])].slice(0, 6);
      if (examples.length) parts.push(about.examples(examples.slice(0, 3).map((e) => `„${e}“`).join(" ")));
      parts.push(about.rules);
      return parts.join("\n");
    };

    const detectAI = async () => {
      try {
        if ("LanguageModel" in self) {
          const availability = await self.LanguageModel.availability(langOptions());
          if (availability && availability !== "unavailable") return "builtin";
        }
      } catch {
        /* not supported */
      }
      try {
        const saveData = navigator.connection && navigator.connection.saveData;
        if (navigator.gpu && !saveData && world.width >= 600) {
          const adapter = await navigator.gpu.requestAdapter();
          if (adapter) {
            ai.f16 = adapter.features.has("shader-f16");
            return "webllm";
          }
        }
      } catch {
        /* no WebGPU */
      }
      return null;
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
      const model = webllmModel(ai.f16);
      try {
        // In a worker, so the animations keep running smoothly while it thinks
        const src = `import { WebWorkerMLCEngineHandler } from "${WEBLLM_URL}";
          const handler = new WebWorkerMLCEngineHandler();
          self.onmessage = (msg) => handler.onmessage(msg);`;
        const worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })), { type: "module" });
        ai.engine = await webllm.CreateWebWorkerMLCEngine(worker, model, options);
      } catch {
        ai.engine = await webllm.CreateMLCEngine(model, options);
      }
    };

    const aiReply = async (elf, text) => {
      let out;
      if (ai.kind === "builtin") {
        let session = ai.sessions.get(elf.name);
        if (!session) {
          session = await self.LanguageModel.create({
            ...langOptions(),
            initialPrompts: [{ role: "system", content: systemPrompt(elf) }],
          });
          ai.sessions.set(elf.name, session);
        }
        out = await session.prompt(text);
      } else {
        const history = ai.histories.get(elf.name) || [];
        const res = await ai.engine.chat.completions.create({
          messages: [{ role: "system", content: systemPrompt(elf) }, ...history, { role: "user", content: text }],
          max_tokens: 90,
          temperature: 0.7,
        });
        out = res.choices[0].message.content;
        ai.histories.set(elf.name, [...history, { role: "user", content: text }, { role: "assistant", content: out }].slice(-6));
      }
      const clean = tidy(out);
      return clean && !BLOCKED.test(clean) ? clean : null;
    };

    const withTimeout = (promise, ms) =>
      Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);

    // ---- UI ------------------------------------------------------------------------------
    const root = document.createElement("div");
    root.className = "talk";
    root.hidden = true;
    root.innerHTML = `
      <form class="talk__panel" hidden>
        <div class="talk__row">
          <input class="talk__input" type="text" maxlength="160" autocomplete="off" enterkeyhint="send" />
          <button class="talk__send" type="submit"></button>
        </div>
        <div class="talk__ai" hidden>
          <button class="talk__ai-button" type="button"></button>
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
    input.placeholder = ui.placeholder;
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

    panel.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = input.value.trim().slice(0, 160);
      if (!text || busy) return;
      input.value = "";
      showOwnWords(text);
      const intent = findIntent(text);
      const elf = chooseElf(text, intent);
      if (!elf) return;
      const rules = ruleReply(text, elf, intent);
      const everyone = Boolean(intent && intent.everyone) || everyoneRe.test(text);
      const reply = { text: null, act: rules.act };
      noticeAll(elf, rules.rude ? null : intent && intent.mood);
      respond(elf, reply);
      const useAI = ai.ready && !rules.rude && !rules.act && !(intent && intent.everyone);
      if (!useAI) {
        after(0.5, () => (reply.text = rules.text));
        if (!rules.rude) chorus(elf, intent, text, 1.4);
        return;
      }
      busy = true;
      elf.say(ui.thinking, 20, "", false);
      try {
        reply.text = (await withTimeout(aiReply(elf, text), 25000)) || rules.text;
        // Others react right away; a second elf answers what the first one said
        const quick = chorus(elf, intent, text, 1.2, everyone ? Infinity : 1);
        const second = pick(crowd([elf, ...quick]));
        if (second && !everyone) {
          const follow = await withTimeout(aiReply(second, about.followUp(recipient, text, elf.name, reply.text)), 20000);
          if (follow) chimeIn(second, follow, "talk", 0.2);
        }
      } catch {
        reply.text = reply.text || rules.text;
      } finally {
        busy = false;
      }
    });

    aiButton.addEventListener("click", () => {
      status.textContent = ai.kind === "builtin" ? ui.aiBuiltin : ui.aiDownload;
      aiConfirm.hidden = false;
    });
    aiConfirm.addEventListener("click", async () => {
      aiConfirm.hidden = true;
      aiButton.disabled = true;
      status.textContent = ui.aiLoading.replace("{p}", "0");
      try {
        await loadAI((p) => {
          status.textContent = ui.aiLoading.replace("{p}", String(Math.round((p || 0) * 100)));
        });
        ai.ready = true;
        status.textContent = ui.aiReady;
        aiBox.hidden = true;
      } catch {
        status.textContent = ui.aiFailed;
        aiButton.disabled = false;
      }
    });

    return {
      /** Shows the chat button (after the card has been opened). */
      async show() {
        root.hidden = false;
        // A little later, an elf points out that you can write to them
        setTimeout(() => {
          const elf = world.elves.find((e) => e.visible && e.available);
          if (elf && panel.hidden) elf.say(ui.hint, 4, "", false);
        }, 14000);
        ai.kind = await detectAI();
        aiBox.hidden = !ai.kind;
      },
    };
  };

  window.XmasTalk = { create };
})();
