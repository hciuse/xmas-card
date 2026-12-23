/**
 * Card – wires everything together: personalised text from the link,
 * the envelope intro, music, the date-aware countdown, snow and elves.
 */
(() => {
  const config = CARD_CONFIG; // global from config.js
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  // ---- Link parameters -----------------------------------------------------

  /**
   * Decodes the `msg` link parameter (base64 or base64url encoded UTF-8 JSON).
   * Older links used standard base64, where "+" turns into a space in query strings.
   * @param {string|null} value
   * @returns {Object} Parsed fields, or {} if missing or invalid
   */
  const decodeMessage = (value) => {
    if (!value) return {};
    try {
      let b64 = value.replace(/ /g, "+").replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const data = JSON.parse(new TextDecoder().decode(bytes));
      return data && typeof data === "object" ? data : {};
    } catch {
      return {};
    }
  };

  const params = new URLSearchParams(window.location.search);
  const custom = decodeMessage(params.get("msg"));
  const lang = config.messages[custom.lang] ? custom.lang : config.defaultLang;
  const ui = config.ui[lang];
  const defaults = config.messages[lang];

  // ---- Dates -----------------------------------------------------------------
  // ?date=2026-12-24 (or 2026-12-24T18:00) pretends it is that day: for testing the countdown,
  // the Advent wreath and the star
  const fake = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(params.get("date") || "");
  const today = fake ? new Date(+fake[1], fake[2] - 1, +fake[3], +(fake[4] || 12), +(fake[5] || 0)) : new Date(); // local time
  const month = today.getMonth(); // 0 = January
  const day = today.getDate();
  const year = today.getFullYear();
  const nextYear = month === 0 ? year : year + 1;

  const fill = (text) =>
    String(text).replace(/\{nextYear\}/g, nextYear).replace(/\{year\}/g, year);

  /** Returns the countdown line for today, or "" outside the season. */
  const countdownText = () => {
    const c = ui.countdown;
    if (month === 11) {
      if (day < 23) {
        const eve = new Date(year, 11, 24);
        const start = new Date(year, month, day);
        const n = Math.round((eve - start) / 86400000);
        return c.days.replace("{n}", n);
      }
      if (day === 23) return c.tomorrow;
      if (day === 24) return c.eve;
      if (day <= 26) return c.holidays;
      return fill(c.newYearsEve);
    }
    if (month === 10 && day >= 20) {
      const eve = new Date(year, 11, 24);
      const n = Math.round((eve - new Date(year, month, day)) / 86400000);
      return c.days.replace("{n}", n);
    }
    if (month === 0 && day <= 6) return fill(c.newYear);
    return "";
  };

  // ---- Text --------------------------------------------------------------------
  let advent = null; // wreath, star and the Advent calendar (advent.js)

  const setText = (id, value) => {
    const el = $(id);
    if (el) el.textContent = fill(value);
  };

  const applyText = () => {
    document.documentElement.lang = lang;
    const field = (key) => (typeof custom[key] === "string" && custom[key].trim() ? custom[key] : defaults[key]);
    setText("cardTitle", field("title"));
    setText("cardSubtitle", field("subtitle"));
    setText("cardMessage", field("message"));
    setText("cardClosing", field("closing"));
    setText("cardSignature", field("signature"));
    setText("footerText", ui.footer);
    setText("introHint", ui.envelopeHint);
    setText("introNote", ui.envelopeNote);
    $("envelope").setAttribute("aria-label", ui.envelopeLabel);

    const to = typeof custom.to === "string" ? custom.to.trim().slice(0, 60) : "";
    setText("envelopeFor", to ? `${ui.envelopeFor} ${to}` : ui.envelopeDefault);
    if (to) {
      setText("recipient", `${ui.envelopeFor} ${to}`);
      $("recipient").hidden = false;
      document.title = `${fill(field("title"))} – ${to}`;
    } else {
      document.title = fill(field("title"));
    }

    if (window.XmasAdvent) advent = window.XmasAdvent.create({ date: today, ui, card: $("card"), lang });

    const countdown = countdownText();
    if (countdown) {
      $("countdown").textContent = countdown;
      $("countdown").hidden = false;
    }
  };

  // ---- Music ---------------------------------------------------------------------
  const audio = $("music");
  const toggle = $("musicToggle");
  const toggleLabel = $("musicToggleLabel");
  let musicOn = false;
  let fadeTimer = null;
  let hushed = false; // the band's count-in (scenes.js): the music is on, but silent
  let world = null;

  const setMusicUi = (on) => {
    musicOn = on;
    toggle.setAttribute("aria-pressed", String(on));
    toggle.classList.toggle("is-on", on);
    toggleLabel.textContent = on ? ui.musicOff : ui.musicOn;
    toggle.title = toggleLabel.textContent;
  };

  const fadeTo = (target, ms, done) => {
    clearInterval(fadeTimer);
    const start = audio.volume;
    const t0 = performance.now();
    fadeTimer = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      audio.volume = start + (target - start) * k;
      if (k >= 1) {
        clearInterval(fadeTimer);
        if (done) done();
      }
    }, 40);
  };

  const playMusic = () => {
    audio.muted = hushed; // switched on during the band's count-in: silent until the song starts
    audio.volume = 0;
    const attempt = audio.play();
    setMusicUi(true);
    fadeTo(0.6, 1500);
    if (world) world.onMusicChange(true);
    if (attempt && attempt.catch) {
      attempt.catch(() => setMusicUi(false));
    }
  };

  const pauseMusic = () => {
    setMusicUi(false);
    fadeTo(0, 400, () => audio.pause());
    if (world) world.onMusicChange(false);
  };

  toggle.addEventListener("click", () => (musicOn ? pauseMusic() : playMusic()));
  audio.addEventListener("error", () => {
    toggle.hidden = true;
  });

  // ---- Snow & elves ----------------------------------------------------------------
  const snow = window.XmasSnow.create({
    back: $("snowBack"),
    front: $("snowFront"),
    reducedMotion,
  });
  snow.start();

  // The elves use the first name from the link (`call`) when there is one, else the envelope's name.
  const nameFrom = (value) => (typeof value === "string" ? value.trim().slice(0, 60) : "");
  const recipientName = nameFrom(custom.call) || nameFrom(custom.to);

  world = window.XmasElves.create({
    container: $("world"),
    faces: CARD_TEAM.members, // global from team.js
    pairs: CARD_TEAM.pairs,
    dialogues: CARD_DIALOGUES[lang] || CARD_DIALOGUES.de, // global from dialogues.js
    teamLines: CARD_TEAM.shared[lang] || CARD_TEAM.shared.de,
    ui,
    phrases: config.elfPhrases[lang] || config.elfPhrases.de,
    lang,
    snow,
    isMusicOn: () => musicOn,
    reducedMotion,
    recipient: recipientName, // named on the mushroom quiz list
  });
  // Favourite scenes picked for this link: they play first, in this order (scenes.js)
  const sceneNames = new Set(config.favouriteScenes.flatMap((group) => group.scenes.map((s) => s.name)));
  world.first = Array.isArray(custom.first) ? [...new Set(custom.first)].filter((name) => sceneNames.has(name)) : [];
  if (reducedMotion && month === 11 && day === 24) {
    // no scenes with reduced motion: the Santa Claus of Christmas Eve is there from the start
    world.elves.filter((e) => e.has("santa")).forEach((e) => e.setCostume("santa"));
  }
  world.today = today; // the card's day (also ?date=…): facts about it in days.js

  // The Christmas Eve band (scenes.js) plays the song from the top: it hushes the music for
  // the count-in, starts it again at a given second, and follows its clock while it plays.
  world.music = {
    isOn: () => musicOn,
    /** Seconds into the song. */
    time: () => audio.currentTime,
    /** True while the song is audibly running (not paused, loading, seeking or hushed). */
    moving: () => musicOn && !hushed && !audio.paused && !audio.seeking && audio.readyState > 2,
    /** Fades the music out without switching it off (muted, so it works on iOS too). */
    hush() {
      hushed = true;
      if (!musicOn) return;
      fadeTo(0, 350, () => {
        audio.muted = hushed;
      });
    },
    /** Plays on from `secs` at full volume; if the music is switched off, it only moves there. */
    playFrom(secs) {
      hushed = false;
      audio.muted = false;
      try {
        audio.currentTime = secs;
      } catch {
        /* not loaded yet: it starts from the beginning anyway */
      }
      if (!musicOn) return; // (a fade-out towards the pause may still be running)
      clearInterval(fadeTimer);
      audio.volume = 0.6;
      if (audio.paused) {
        const attempt = audio.play();
        if (attempt && attempt.catch) attempt.catch(() => setMusicUi(false));
      }
    },
    /** Ends a hush that was never followed by playFrom() (the scene was cut short). */
    release() {
      if (!hushed) return;
      hushed = false;
      audio.muted = false;
      if (musicOn) fadeTo(0.6, 600);
    },
  };

  // ---- Talking to the elves (talk.js) ---------------------------------------------------
  const talk = window.XmasTalk
    ? window.XmasTalk.create({
        world,
        ui: ui.talk,
        chat: (CARD_DIALOGUES[lang] || CARD_DIALOGUES.de).chat,
        lang,
        recipient: recipientName,
        // Typing "iddqd" in the chat switches admin mode on and off.
        onCommand: (text) => text.toLowerCase() === "iddqd" && toggleAdmin(),
        // Begging the elves for the old doors of the Advent calendar
        outsideReply: (text) => (advent && advent.calendar ? advent.calendar.beg(text) : null),
      })
    : null;

  // ---- Admin mode (add ?admin to the link): start scenes by hand ------------------------
  const ADMIN_TEXT = {
    de: {
      title: "🎬 Szenen",
      auto: "Automatische Szenen",
      closed: "Erst den Umschlag öffnen.",
      busy: "Gerade kein passender Elf frei – kurz warten, bis die laufende Szene vorbei ist.",
      aiTitle: "KI-Gespräche (wenn die KI geladen ist)",
      aiStart: "Gespräch beginnt",
      aiCont: "Antwort auf Antwort",
      aiDecay: "Rest je Runde",
      aiPause: "Pause (s)",
      aiTopic: "Eigene Themen (alle 10 s)",
      started: "Gestartet: ",
      names: {
        pair: "Dialog (Paar)",
        template: "Dialog (Vorlage)",
        muse: "Persönlicher Satz",
        quote: "Zitat (Meme, Pilzfakt, Game)",
        sneeze: "Niesen → Masken",
        mushroom: "Pilzfund",
        mushroomQuiz: "Pilzquiz",
        streusel: "Streuselbrötchen",
        bake: "Kekse backen",
        sar: "SAR-Suche (KI)",
        rumour: "Gerücht",
        lecture: "Vorlesung",
        calibrate: "Modell kalibrieren",
        flood: "Hochwasserübung",
        usb: "USB-Stick",
        benchPress: "Bankdrücken",
        quidditch: "Marienkäfer-Quidditch",
        bowling: "Bowling (Maged ist die Kugel)",
        heliRide: "Rundflug (NH90)",
        sarex: "SAREX (NH90 um die Karte)",
        heliExercise: "SAR-Übung (Toni am Monitor)",
        heli: "NH90-Rettung",
        boat: "DGzRS-Boot",
        birds: "Vögel",
        drone: "Drohne",
        star: "Sternschnuppe",
        greeting: "Grüße vom IMIS",
        eveHint: "Hinweis auf Heiligabend",
        afterXmas: "Rückblick nach Weihnachten",
        calendarTug: "Elf hängt am Adventskalender",
        santaSuit: "Weihnachtsmann-Kostüm an/aus (André)",
        lights: "Lichterketten: nächstes Muster",
        fuse: "Sicherung raus (Bäume dunkel)",
        decorHang: "Kugel aufhängen",
        decorPack: "Kugel abhängen (in die Kiste)",
        decorAdmire: "Baum bewundern",
        dayFact: "Kalenderblatt (heute zuerst)",
        band: "Band (Heiligabend: Jingle Bells)",
        sleigh: "Schlitten",
        somersault: "Salto",
        cartwheel: "Rad schlagen",
        handstand: "Handstand",
        headspin: "Kopfdrehung",
        pyramid: "Pyramide",
        storm: "Schneesturm",
        mistletoe: "Mistelzweig",
        moods: "Gefühle",
      },
    },
    en: {
      title: "🎬 Scenes",
      auto: "Automatic scenes",
      closed: "Open the envelope first.",
      busy: "No suitable elf is free – wait a moment for the running scene to end.",
      aiTitle: "AI conversations (once the AI is loaded)",
      aiStart: "Conversation starts",
      aiCont: "Reply to a reply",
      aiDecay: "Kept per round",
      aiPause: "Pause (s)",
      aiTopic: "Own topics (every 10 s)",
      started: "Started: ",
      names: {
        pair: "Dialogue (pair)",
        template: "Dialogue (template)",
        muse: "Personal line",
        quote: "Quote (meme, mushroom fact, game)",
        sneeze: "Sneeze → masks",
        mushroom: "Mushroom find",
        mushroomQuiz: "Mushroom quiz",
        streusel: "Streuselbrötchen",
        bake: "Bake cookies",
        sar: "SAR search (AI)",
        rumour: "Rumour",
        lecture: "Lecture",
        calibrate: "Calibrate model",
        flood: "Flood drill",
        usb: "USB stick",
        benchPress: "Bench press",
        quidditch: "Ladybug Quidditch",
        bowling: "Bowling (Maged is the ball)",
        heliRide: "NH90 joyride",
        sarex: "SAREX (NH90 around the card)",
        heliExercise: "SAR exercise (Toni on the monitors)",
        heli: "NH90 rescue",
        boat: "DGzRS boat",
        birds: "Birds",
        drone: "Drone",
        star: "Shooting star",
        greeting: "Greetings from IMIS",
        eveHint: "Hint at Christmas Eve",
        afterXmas: "Looking back after Christmas",
        calendarTug: "Elf dangles from the Advent calendar",
        santaSuit: "Santa costume on/off (André)",
        lights: "Fairy lights: next pattern",
        fuse: "Blow the fuse (trees go dark)",
        decorHang: "Hang a bauble",
        decorPack: "Take a bauble down (into the box)",
        decorAdmire: "Admire a tree",
        dayFact: "On this day (today first)",
        band: "Band (Christmas Eve: Jingle Bells)",
        sleigh: "Sleigh",
        somersault: "Somersault",
        cartwheel: "Cartwheel",
        handstand: "Handstand",
        headspin: "Head spin",
        pyramid: "Pyramid",
        storm: "Snowstorm",
        mistletoe: "Mistletoe",
        moods: "Moods",
      },
    },
  };

  let adminPanel = null;

  /** Shows the admin panel (built on first use) or hides it again. Always true. */
  const toggleAdmin = () => {
    if (adminPanel) adminPanel.hidden = !adminPanel.hidden;
    else buildAdmin();
    const on = !adminPanel.hidden;
    document.body.classList.toggle("is-admin", on); // AI lines are only tinted in admin mode
    if (on && opened) {
      // Someone with an "iddqd" line in team.js comments on god mode
      const fan = world.elves.find((e) => !e.protected && e.own("iddqd"));
      if (fan) fan.say(fan.own("iddqd"), 3.2);
    }
    return true;
  };

  const buildAdmin = () => {
    const text = ADMIN_TEXT[lang] || ADMIN_TEXT.de;
    const panel = document.createElement("aside");
    panel.className = "admin";
    const details = document.createElement("details");
    details.open = true;
    const summary = document.createElement("summary");
    summary.textContent = text.title;
    const grid = document.createElement("div");
    grid.className = "admin__grid";
    const status = document.createElement("p");
    status.className = "admin__status";
    status.setAttribute("aria-live", "polite");
    world.triggerNames().forEach((name) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text.names[name] || name;
      button.addEventListener("click", () => {
        if (!opened) {
          status.textContent = text.closed;
          return;
        }
        status.textContent = world.trigger(name) ? text.started + button.textContent : text.busy;
      });
      grid.appendChild(button);
    });
    const auto = document.createElement("label");
    auto.className = "admin__auto";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = true;
    box.addEventListener("change", () => {
      world.autoScenes = box.checked;
    });
    auto.append(box, ` ${text.auto}`);
    details.append(summary, grid, auto);

    // Sliders for how often the AI elves talk to each other
    if (talk && talk.aiTalk) {
      const STORE = "xmas-admin-ai-talk";
      try {
        Object.assign(talk.aiTalk, JSON.parse(localStorage.getItem(STORE) || "{}"));
      } catch {
        /* defaults */
      }
      const box2 = document.createElement("fieldset");
      box2.className = "admin__ai";
      const legend = document.createElement("legend");
      legend.textContent = text.aiTitle;
      box2.appendChild(legend);
      const slider = (key, label, min, max, step, show) => {
        const row = document.createElement("label");
        row.className = "admin__slider";
        const name = document.createElement("span");
        name.textContent = label;
        const input = document.createElement("input");
        input.type = "range";
        input.min = String(min);
        input.max = String(max);
        input.step = String(step);
        input.value = String(talk.aiTalk[key]);
        const value = document.createElement("output");
        value.textContent = show(talk.aiTalk[key]);
        input.addEventListener("input", () => {
          talk.aiTalk[key] = Number(input.value);
          value.textContent = show(talk.aiTalk[key]);
          try {
            localStorage.setItem(STORE, JSON.stringify(talk.aiTalk));
          } catch {
            /* fine without */
          }
        });
        row.append(name, input, value);
        box2.appendChild(row);
      };
      const percent = (v) => `${Math.round(v * 100)} %`;
      slider("start", text.aiStart, 0, 1, 0.05, percent);
      slider("cont", text.aiCont, 0, 1, 0.05, percent);
      slider("decay", text.aiDecay, 0, 1, 0.05, percent);
      slider("pause", text.aiPause, 0, 120, 5, (v) => `${v} s`);
      slider("topic", text.aiTopic, 0, 1, 0.05, percent);
      details.appendChild(box2);
    }
    details.appendChild(status);
    panel.appendChild(details);
    document.body.appendChild(panel);
    adminPanel = panel;
  };

  // ---- Envelope ------------------------------------------------------------------------
  const envelope = $("envelope");
  let opened = false;

  const openCard = () => {
    if (opened) return;
    opened = true;
    document.body.classList.add("is-opening");
    toggle.hidden = false;
    playMusic();

    const rect = envelope.getBoundingClientRect();
    const delay = reducedMotion ? 0 : 900;
    setTimeout(() => {
      snow.burst(rect.left + rect.width / 2, rect.top + rect.height / 3, { count: 70, speed: 420 });
    }, reducedMotion ? 0 : 500);
    setTimeout(() => {
      document.body.classList.add("is-open");
      $("intro").setAttribute("aria-hidden", "true");
      $("cardTitle").setAttribute("tabindex", "-1");
      $("cardTitle").focus({ preventScroll: true });
      world.start();
      watchFrames();
      if (talk) talk.show();
    }, delay);
    setTimeout(() => {
      $("intro").hidden = true;
    }, delay + 900);
  };

  envelope.addEventListener("click", openCard);

  // ---- Frame-rate watchdog: lighter effects when the device can't keep up ----------------
  // Level 0 = everything; 1 = half the snow at 1× resolution, no soft shadows or decorative
  // loops (body.is-lite); 2 = even less snow and the village moves at half the frame rate.
  // Steps down after 3 s under 75 % of the screen's rate (45 fps at 60 Hz), back up after 30 s
  // at full speed (at most twice, so it doesn't flip-flop). The screen's rate comes from the
  // quickest frames seen, so a 30 Hz screen or iOS low-power mode isn't taken for a slow
  // device (a slow one still gets some frames on time). ?quality=high keeps everything.
  const QUALITY = [
    { snow: 1, frameSkip: 1 },
    { snow: 0.5, frameSkip: 1 },
    { snow: 0.3, frameSkip: 2 },
  ];
  let qualityLevel = 0;
  const setQuality = (level) => {
    qualityLevel = level;
    document.body.dataset.quality = String(level);
    document.body.classList.toggle("is-lite", level > 0);
    snow.setQuality(QUALITY[level].snow);
    world.frameSkip = QUALITY[level].frameSkip;
  };
  const watchFrames = () => {
    if (reducedMotion || params.get("quality") === "high") return;
    let last = performance.now();
    let from = last;
    let frames = 0;
    let gaps = [];
    let quickest = Infinity; // ms between frames when the device keeps up (learnt below)
    let slowFor = 0;
    let fastFor = 0;
    let settle = 0;
    let ups = 0;
    const tick = (now) => {
      requestAnimationFrame(tick);
      const gap = now - last;
      last = now;
      if (document.hidden || gap > 250) {
        // a hidden tab or a hiccup (a big image decoding) says nothing about the device
        from = now;
        frames = 0;
        gaps = [];
        return;
      }
      frames += 1;
      gaps.push(gap);
      if (now - from < 1000) return;
      const fps = (frames * 1000) / (now - from);
      gaps.sort((a, b) => a - b);
      quickest = Math.min(quickest, gaps[Math.floor(gaps.length * 0.1)]);
      const target = Math.min(60, 1000 / Math.max(6, quickest)); // the screen's rate, up to 60
      from = now;
      frames = 0;
      gaps = [];
      if (settle > 0) {
        settle -= 1; // give a change a few seconds before judging it
        return;
      }
      slowFor = fps < target * 0.75 ? slowFor + 1 : 0;
      fastFor = fps > target * 0.95 ? fastFor + 1 : 0;
      if (slowFor >= 3 && qualityLevel < QUALITY.length - 1) {
        setQuality(qualityLevel + 1);
        slowFor = 0;
        settle = 3;
      } else if (fastFor >= 30 && qualityLevel > 0 && ups < 2) {
        ups += 1;
        setQuality(qualityLevel - 1);
        fastFor = 0;
        settle = 3;
      }
    };
    requestAnimationFrame(tick);
  };

  // ---- Go --------------------------------------------------------------------------------
  applyText();
  if (params.has("admin")) toggleAdmin();
  document.body.classList.add("is-ready");
})();
