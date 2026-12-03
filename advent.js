/**
 * Advent – things that change with the date:
 *   - an Advent wreath on top of the card: one more candle burns on each Advent Sunday
 *     (all four from the 4th Advent until Dec 26); burning candles get shorter week by week
 *   - a star that comes a little closer every day, from the 1st Advent (small and faint in
 *     the sky right of the card) to Dec 24 (large, bright, centred above the wreath); it
 *     stays until Jan 6
 *
 *   - an Advent calendar on the back of the card (doors from advent-doors.js), see below
 *
 * XmasAdvent.create({ date, ui, card, lang }) – `date` is today (card.js; `?date=2026-12-24`
 * overrides it for testing), `ui` the card's UI strings, `card` the card element.
 * Returns { season, calendar } – calendar.beg(text) answers pleas in the chat.
 */
(() => {
  const DAY = 86400000;
  const atMidnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  /** The four Advent Sundays of the Christmas in `year` (the 4th is the last Sunday before Dec 25). */
  const adventSundays = (year) => {
    const fourth = new Date(year, 11, 24);
    fourth.setDate(24 - fourth.getDay());
    return [21, 14, 7, 0].map((back) => new Date(year, 11, fourth.getDate() - back));
  };

  /**
   * Where in the season `date` is.
   * @returns {{ candles: number, wreath: boolean, star: number|null, adventDay: boolean }}
   *   candles lit, whether the wreath shows, star progress 0..1 (null: no star),
   *   and whether today is an Advent Sunday
   */
  const season = (date) => {
    const today = atMidnight(date);
    // After New Year the star belongs to the Christmas just past
    const year = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
    const sundays = adventSundays(year);
    const eve = new Date(year, 11, 24);
    const lastWreathDay = new Date(year, 11, 26);
    const lastStarDay = new Date(year + 1, 0, 6);
    const candles = sundays.filter((s) => s <= today).length;
    const wreath = candles > 0 && today <= lastWreathDay;
    let star = null;
    if (today >= sundays[0] && today <= lastStarDay) {
      // creeps on through the day too, so a later visit finds it a little further
      star = Math.min(1, (date - sundays[0]) / (eve - sundays[0]));
    }
    const adventDay = sundays.some((s) => s.getTime() === today.getTime());
    return { candles, wreath, star, adventDay, sundays };
  };

  // ---- Wreath ---------------------------------------------------------------------
  const CANDLE_X = [30, 50, 70, 90]; // left to right; lit in this order
  const wreathSvg = (lit, weeksLit) => {
    const leaves = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const x = 60 + Math.cos(a) * 46;
      const y = 50 + Math.sin(a) * 11;
      const shade = ["#1f6b3a", "#2a7d45", "#175a30"][i % 3];
      leaves.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="5" fill="${shade}" transform="rotate(${((a * 180) / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
    }
    const berries = [0.3, 1.2, 2.1, 3.3, 4.4, 5.5].map((a) => `<circle cx="${(60 + Math.cos(a) * 44).toFixed(1)}" cy="${(50 + Math.sin(a) * 10.5).toFixed(1)}" r="2.6" fill="#c8102e"/>`);
    const candles = CANDLE_X.map((x, i) => {
      const on = i < lit;
      const h = 26 - (on ? weeksLit[i] * 3 : 0); // a little shorter for every week it has burned
      const top = 48 - h;
      const flame = on
        ? `<g class="wreath__flame"><path d="M${x} ${top - 13} C${x + 4.5} ${top - 6} ${x + 4} ${top - 1} ${x} ${top - 1} C${x - 4} ${top - 1} ${x - 4.5} ${top - 6} ${x} ${top - 13} Z" fill="url(#wreath-flame)"/></g>`
        : "";
      const wick = `<line x1="${x}" y1="${top}" x2="${x}" y2="${top - 3}" stroke="#3a2a1a" stroke-width="1.2"/>`;
      return `<rect x="${x - 4.5}" y="${top}" width="9" height="${h}" rx="1.5" fill="#c8102e"/><rect x="${x - 4.5}" y="${top}" width="3" height="${h}" rx="1.5" fill="#e04a62"/>${wick}${flame}`;
    });
    return `<svg viewBox="0 0 120 66" aria-hidden="true">
      <defs><radialGradient id="wreath-flame" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff6c8"/><stop offset="0.5" stop-color="#ffc533"/><stop offset="1" stop-color="#f07a12"/></radialGradient></defs>
      <ellipse cx="60" cy="52" rx="52" ry="12" fill="rgba(11,52,66,0.18)"/>
      ${leaves.slice(13).join("")}
      ${candles.join("")}
      ${leaves.slice(0, 13).join("")}
      ${berries.join("")}
    </svg>`;
  };

  // ---- Star -------------------------------------------------------------------------
  const STAR_SVG = `<svg viewBox="-50 -50 100 100" aria-hidden="true">
      <defs><radialGradient id="advent-glow"><stop offset="0" stop-color="#fff8d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffe27a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>
      <circle r="48" fill="url(#advent-glow)"/>
      <path class="advent-star__rays" d="M0 -46 L5 -6 L46 0 L5 6 L0 46 L-5 6 L-46 0 L-5 -6 Z" fill="#ffd84a"/>
      <path d="M0 -20 L3 -3 L20 0 L3 3 L0 20 L-3 3 L-20 0 L-3 -3 Z" fill="#ffffff" transform="rotate(45)"/>
    </svg>`;


  // ---- Advent calendar on the back of the card -------------------------------------------
  // A folded corner flips the card. 24 doors in a fixed shuffled order; only today's door
  // opens. Doors opened on this machine stay open (localStorage); older ones stay locked
  // unless the visitor begs the elves once in the chat – "bitte bitte bitte", "bitte öffnen",
  // "Macht die alten Türchen auf!", "please open the old doors" … (see isPlea()) –
  // beg() is talk.js's `outsideReply` hook.

  const load = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* private mode or storage off: the doors just don't stay open */
    }
  };

  /** The same shuffle for everyone, so the doors keep their places between visits. */
  const shuffled = (n, seed) => {
    const list = [...Array(n).keys()];
    let x = seed;
    const rnd = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };

  // Words for begging, as whole words (umlauts count as letters): stretched ones too
  // ("biiitte", "pleeease"), and the dialect ones
  const word = (body) => new RegExp(`(?<!\\p{L})(?:${body})(?!\\p{L})`, "giu");
  const PLEASE = word("b+i+t+e+(?:sch[öo]e?n)?|bidde|b[üu]dde|b[üu]tte|pl+e+a+s+e+|pls|plz|pliz|plis|plees|pretty please");
  const OPEN_VERB = word("öffne\\p{L}*|aufmach\\p{L}*|auf\\s*machen|mach\\p{L}*\\s(?:.*\\s)?auf|aufschließ\\p{L}*|schließ\\p{L}*\\s(?:.*\\s)?auf|aufsperr\\p{L}*|entsperr\\p{L}*|freischalt\\p{L}*|open\\p{L}*|unlock\\p{L}*");
  const DOOR = word("türchen|türe?n?|tuerchen|kalender\\p{L}*|doors?|calendar");
  const OLD = word("alte\\p{L}*|verpasst\\p{L}*|gestrig\\p{L}*|gestern|vorher\\p{L}*|früher\\p{L}*|vergangen\\p{L}*|vorige\\p{L}*|old\\p{L}*|missed|past|earlier|yesterday\\p{L}*|previous|all|alle");
  const AUF = word("auf");
  const PRETTY = word("pretty please|bitte bitte schön");
  const count = (re, text) => (text.match(re) || []).length;

  /**
   * Is this chat message a plea for the old doors? One is enough. Any of:
   * "please" said twice or more ("bitte bitte bitte"), "please" with opening or doors
   * ("bitte aufmachen", "please, the doors!"), or opening with doors, or doors with old
   * ones ("Macht die Türchen auf!", "Ich will die alten Türchen", "can I see the missed doors?").
   * @param {string} text - the visitor's chat message
   * @returns {string|null} "please" (only begging, no doors named), "doors", or null
   */
  const isPlea = (text) => {
    const please = count(PLEASE, text) + count(PRETTY, text); // "pretty please" counts twice
    const door = count(DOOR, text) > 0;
    const open = count(OPEN_VERB, text) > 0 || (door && count(AUF, text) > 0); // "Tür auf!"
    const old = count(OLD, text) > 0;
    if ((please && (open || door)) || (open && door) || (door && old)) return "doors";
    if (please >= 2) return "please";
    return null;
  };

  const createCalendar = ({ date, ui, lang, card, doors }) => {
    const c = ui.calendar;
    const today = atMidnight(date);
    const year = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
    const key = `xmas-advent-${year}`;
    const stored = load(key);
    const opened = new Set(Array.isArray(stored.opened) ? stored.opened : []);
    let begged = Boolean(stored.begged);
    const store = () => save(key, { opened: [...opened], begged, seen: true });
    const dayDate = (d) => new Date(year, 11, d);
    const when = (d) => c.date.replace("{d}", d);

    /** open, today (can be opened now), unlocked (begged), locked (missed) or future */
    const stateOf = (d) => {
      if (opened.has(d)) return "open";
      const t = dayDate(d).getTime();
      if (t === today.getTime()) return "today";
      if (t > today.getTime()) return "future";
      return begged ? "unlocked" : "locked";
    };
    const pastLocked = () => doors.filter((_, i) => stateOf(i + 1) === "locked").length;

    // ---- Front: the folded corner
    const corner = (cls, label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `card__corner ${cls}`;
      b.setAttribute("aria-label", label);
      b.title = label;
      return b;
    };
    const front = corner("card__corner--front", c.flip);
    card.append(front);

    // ---- Back: title, doors, the note behind a door, a tip line, the corner back
    const back = document.createElement("section");
    back.className = "card__back";
    back.setAttribute("aria-label", c.title);
    back.inert = true;
    back.innerHTML = `<h2 class="calendar__title">${c.title}</h2><p class="calendar__sub">${c.subtitle}</p>
      <div class="calendar__grid"></div><p class="calendar__tip" aria-live="polite"></p>
      <div class="calendar__note" hidden><div class="calendar__note-box" role="dialog" aria-modal="false" tabindex="-1"></div></div>`;
    const grid = back.querySelector(".calendar__grid");
    const tip = back.querySelector(".calendar__tip");
    const note = back.querySelector(".calendar__note");
    const box = back.querySelector(".calendar__note-box");
    const backCorner = corner("card__corner--back", c.back);
    back.append(backCorner);
    card.append(back);

    const buttons = new Map();
    shuffled(doors.length, year).forEach((i) => {
      const d = i + 1;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "door";
      b.dataset.day = String(d);
      b.style.setProperty("--tint", String(i % 4));
      b.innerHTML = `<span class="door__inside" aria-hidden="true">${doors[i].icon}</span><span class="door__leaf" aria-hidden="true"><span class="door__num">${d}</span></span>`;
      grid.append(b);
      buttons.set(d, b);
    });
    const paint = () => {
      buttons.forEach((b, d) => {
        const state = stateOf(d);
        b.className = `door door--${state}`;
        b.setAttribute("aria-label", `${c.door.replace("{d}", d)} – ${c.states[state]}`);
      });
    };
    paint();

    let tipTimer = 0;
    const say = (text) => {
      tip.textContent = text;
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => (tip.textContent = ""), 6000);
    };
    const shake = (b) => {
      b.classList.remove("is-shaking");
      void b.offsetWidth; // restart the animation
      b.classList.add("is-shaking");
    };

    let noteFor = null;
    const showNote = (d) => {
      const door = doors[d - 1];
      const t = door[lang] || door.de;
      const label = dayDate(d).getTime() === today.getTime() ? c.today : c.concept;
      box.innerHTML = `<p class="calendar__note-date"><span aria-hidden="true">${door.icon}</span> ${when(d)}</p>
        <p class="calendar__note-label">${label}</p><h3 class="calendar__note-name"></h3><p class="calendar__note-text"></p>
        ${door.ref ? '<p class="calendar__note-ref"></p>' : ""}`;
      box.querySelector(".calendar__note-name").textContent = t.name;
      box.querySelector(".calendar__note-text").textContent = t.text;
      if (door.ref) box.querySelector(".calendar__note-ref").textContent = door.ref;
      box.setAttribute("aria-label", `${when(d)}: ${t.name}`);
      note.hidden = false;
      noteFor = d;
      box.focus();
    };
    const hideNote = () => {
      if (noteFor === null) return;
      note.hidden = true;
      const b = buttons.get(noteFor);
      noteFor = null;
      if (b) b.focus();
    };

    grid.addEventListener("click", (e) => {
      const b = e.target.closest(".door");
      if (!b) return;
      const d = Number(b.dataset.day);
      const state = stateOf(d);
      if (state === "open") showNote(d); // the icon behind the open door
      else if (state === "today" || state === "unlocked") {
        opened.add(d);
        store();
        paint();
        say(c.opened);
      } else {
        shake(b);
        say(state === "future" ? c.future.replace("{date}", when(d)) : c.locked);
      }
    });
    // Clicking anywhere away from the note closes it; so does Escape
    document.addEventListener("pointerdown", (e) => {
      if (noteFor !== null && !box.contains(e.target)) {
        e.stopPropagation();
        hideNote();
      }
    }, true);
    document.addEventListener("keydown", (e) => e.key === "Escape" && hideNote());

    // ---- Flipping
    const frontParts = () => [...card.children].filter((el) => el !== back);
    let flipped = false;
    const flip = (on) => {
      flipped = on;
      card.classList.toggle("is-flipped", on);
      back.inert = !on;
      frontParts().forEach((el) => (el.inert = on));
      if (!on) hideNote();
      if (on) {
        store();
        setTimeout(() => (buttons.get(today.getDate()) && stateOf(today.getDate()) === "today" ? buttons.get(today.getDate()) : backCorner).focus({ preventScroll: true }), 50);
      } else front.focus({ preventScroll: true });
    };
    front.addEventListener("click", () => flip(true));
    backCorner.addEventListener("click", () => flip(false));
    // A little wiggle of the corner, until the visitor has seen the calendar once
    if (!stored.seen) front.classList.add("card__corner--hint");

    /**
     * talk.js asks first with every chat message: begging for the old doors.
     * @returns {{text: string, mood: string}|null} the elf's answer, or null (not a plea)
     */
    const beg = (text) => {
      const plea = isPlea(text);
      if (!plea) return null;
      const pick = (list) => list[Math.floor(Math.random() * list.length)];
      if (!pastLocked()) {
        // "bitte bitte" about something else is none of the calendar's business
        if (plea === "please") return null;
        return { text: pick(begged ? c.begAgain : c.begNone), mood: "wave" };
      }
      // One plea is enough (beg1/beg2 were the answers to the first two of three)
      begged = true;
      store();
      paint();
      return { text: pick(c.beg3), mood: "cheer" };
    };

    return { flip, beg, get flipped() { return flipped; } };
  };

  const create = ({ date, ui, card, lang = "de" }) => {
    const s = season(date);
    const text = ui.advent || {};

    if (s.wreath && card) {
      const weeksLit = s.sundays.map((sunday) => Math.max(0, Math.floor((atMidnight(date) - sunday) / (7 * DAY)) + 1));
      const wreath = document.createElement("div");
      wreath.className = "wreath";
      wreath.setAttribute("role", "img");
      const label = s.candles === 1 ? text.one : (text.many || "").replace("{n}", s.candles);
      wreath.setAttribute("aria-label", label || "");
      wreath.title = label || "";
      wreath.innerHTML = wreathSvg(s.candles, weeksLit);
      card.append(wreath); // last, so the staggered reveal of the card text keeps its order
    }

    let star = null;
    if (s.star !== null && card) {
      star = document.createElement("div");
      star.className = "advent-star";
      star.setAttribute("aria-hidden", "true");
      star.innerHTML = STAR_SVG;
      document.body.appendChild(star);
      const k = s.star;
      const place = () => {
        const r = card.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const to = { x: r.left + r.width / 2, y: Math.max(24, r.top - 64) }; // just above the wreath
        // Wide screens: it starts low in the open sky right of the card and climbs to the
        // middle; narrow ones (the card fills the width) keep it along the top edge.
        const wide = r.left > 120;
        const from = wide ? { x: vw - (vw - r.right) / 2, y: Math.min(vh * 0.42, r.top + 240) } : { x: vw - 30, y: 30 };
        // two stages: up the open sky beside the card, then along above the card to the middle
        const corner = wide ? { x: r.right + 50, y: Math.max(24, r.top - 58) } : { x: vw * 0.72, y: 24 };
        const turn = 0.75;
        const smooth = (u) => u * u * (3 - 2 * u);
        const [a, b, u] = k < turn ? [from, corner, smooth(k / turn)] : [corner, to, smooth((k - turn) / (1 - turn))];
        const x = a.x + (b.x - a.x) * u;
        const y = a.y + (b.y - a.y) * u;
        const size = 20 + 28 * k * k; // px: far away for long, then quickly closer
        star.style.setProperty("--size", `${size.toFixed(1)}px`);
        star.style.setProperty("--glow", (0.8 + 0.2 * k).toFixed(2));
        star.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      };
      place();
      window.addEventListener("resize", place);
      // the card slides in when it opens: place the star again once it has settled
      card.addEventListener("transitionend", (e) => e.target === card && place());
    }

    const doors = typeof CARD_ADVENT_DOORS !== "undefined" ? CARD_ADVENT_DOORS : null;
    const calendar = card && doors && doors.length === 24 && ui.calendar ? createCalendar({ date, ui, lang, card, doors }) : null;
    return { season: s, calendar };
  };

  window.XmasAdvent = { create, season, adventSundays };
})();
