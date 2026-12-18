/**
 * Decorations in the snow world: Christmas trees with fairy lights, presents, lanterns,
 * candy canes and a signpost. Everything is drawn (inline SVG) and stands behind the elves.
 *
 * What the visitor can do
 *   tree      a click switches its lights to the next pattern (PATTERNS: twinkle, chase,
 *             blink, rainbow, warm); an elf nearby comments. Eight clicks within four
 *             seconds blow the fuse: every tree goes dark until an elf has fixed it
 *   present   before December 24 it only wiggles ("not before Christmas Eve!"); in
 *             Christmas mode it opens and something comes out (GIFTS). One present under
 *             the first tree is for the visitor (name from the link)
 *   lantern   a click blows the candle out or lights it again
 *   cane      wobbles
 *   signpost  three boards: North Pole, Aachen, and the days until Christmas Eve
 *
 * What the season does (world.xmas from scenes.js: "before" | "xmas" | "after")
 *   before    November 1 – December 23: the trees get fuller day by day (baubles, presents),
 *             and now and then an elf hangs another bauble
 *   xmas      December 24 – January 6: every bauble hangs, the stars glow, the presents
 *             can be opened; while the band plays, the lights blink on the beat
 *   after     January 7 – October 31: no presents, the lights are off until someone clicks,
 *             and the elves take the baubles down into a box, one at a time
 *
 * Admin buttons (actions): lights, fuse, decorHang, decorPack, decorAdmire.
 * The lines live in TEXT below (de/en), as in play.js.
 */
(() => {
  const { wait, walkTo, hop, rand, pick, clamp } = window.XmasElves.kit;

  const TEXT = {
    de: {
      twinkle: ["Funkel, funkel! ✨", "Oh, es glitzert! ✨"],
      chase: ["Lauflicht! 🏃", "Die Lichter rennen um den Baum! 💡"],
      blink: ["Disco! 🕺", "Blinklicht – Party! 🎉"],
      rainbow: ["Regenbogen! 🌈", "Alle Farben auf einmal! 🌈"],
      warm: ["Ah, gemütlich. 🕯️", "Warmweiß – ganz klassisch. 🕯️"],
      lightsAgain: ["Na gut, noch einmal Lichter! ✨", "Ein bisschen Weihnachten geht immer. ✨"],
      fuseOut: ["Huch – dunkel! 🙈", "Sicherung raus! ⚡", "Wer hat so oft geklickt? ⚡"],
      fuseFix: ["Sicherung wieder drin! 🔌", "Zu viel geklickt … läuft wieder! 🔌"],
      giftWait: ["Finger weg – erst an Heiligabend! 😄", "Nicht schütteln! 🫣", "Pssst, noch nicht aufmachen! 🤫", "Erst am 24.! 🎁"],
      giftDone: ["Schon ausgepackt! 😄", "Leer – aber schön war's!"],
      giftYou: ["Frohe Weihnachten, {name}! 🎄 Das ist für dich!"],
      giftYouNoName: ["Frohe Weihnachten! 🎄 Das ist für dich!"],
      giftCheer: ["Frohe Weihnachten! 🎅", "Juhu! 🎉", "Auspacken! 🎁"],
      tagFor: "Für {name}",
      tagForYou: "Für dich",
      lanternOn: ["Danke fürs Anzünden! 🕯️", "Schön hell! 🕯️"],
      lanternOff: ["Huch, ausgepustet! 💨", "Wer hat das Licht ausgemacht? 👀"],
      cane: ["Nicht anknabbern! 🍬", "Die Zuckerstange bleibt stecken! 🍬", "Pfefferminz! 🍬"],
      signPole: ["Zum Nordpol? Da wohnt der Chef. 🎅", "4017 km bis zum Nordpol – zu Fuß eher nicht. 🥾"],
      signAachen: ["465 km bis Aachen … und zu den Streuselbrötchen! 🥯", "Aachen! Da gibt's Printen. 🍪"],
      signEve: ["Nur noch {n} Tage bis Heiligabend! 🎄", "Noch {n} Mal schlafen! 😴🎄"],
      signEveTomorrow: ["Morgen ist Heiligabend! 🎄"],
      signEveNow: ["Wir sind schon da: Weihnachten! 🎄"],
      signEveAfter: ["Noch {n} Tage bis Heiligabend. Ich freu mich schon! 🎄"],
      hang: ["Noch eine Kugel! ✨", "Die kommt nach ganz oben! ✨", "Ein bisschen weiter links … passt! 👌"],
      admire: ["Schön, unser Baum! 🎄", "Ich könnte stundenlang zugucken. ✨", "O Tannenbaum … 🎶"],
      pack: ["Bis nächstes Jahr, Kugel! 👋", "Vorsichtig einpacken … 📦", "Die Kugeln kommen in die Kiste. 📦"],
      boardPole: "Nordpol 4017 km",
      boardAachen: "Aachen 465 km",
      boardEve: "Heiligabend: {n} Tage",
      boardEveTomorrow: "Heiligabend: morgen!",
      boardEveNow: "Weihnachten: hier!",
      box: "DEKO",
    },
    en: {
      twinkle: ["Twinkle, twinkle! ✨", "Oh, it sparkles! ✨"],
      chase: ["Running lights! 🏃", "The lights are racing round the tree! 💡"],
      blink: ["Disco! 🕺", "Blinking lights – party! 🎉"],
      rainbow: ["Rainbow! 🌈", "Every colour at once! 🌈"],
      warm: ["Ah, cosy. 🕯️", "Warm white – a classic. 🕯️"],
      lightsAgain: ["All right, lights once more! ✨", "A little Christmas never hurts. ✨"],
      fuseOut: ["Whoa – dark! 🙈", "The fuse is gone! ⚡", "Who clicked that often? ⚡"],
      fuseFix: ["Fuse is back in! 🔌", "Too many clicks … it's running again! 🔌"],
      giftWait: ["Hands off – not before Christmas Eve! 😄", "Don't shake it! 🫣", "Shh, don't open it yet! 🤫", "Not before the 24th! 🎁"],
      giftDone: ["Already unwrapped! 😄", "Empty – but it was lovely!"],
      giftYou: ["Merry Christmas, {name}! 🎄 This one is for you!"],
      giftYouNoName: ["Merry Christmas! 🎄 This one is for you!"],
      giftCheer: ["Merry Christmas! 🎅", "Hooray! 🎉", "Unwrap it! 🎁"],
      tagFor: "For {name}",
      tagForYou: "For you",
      lanternOn: ["Thanks for lighting it! 🕯️", "Nice and bright! 🕯️"],
      lanternOff: ["Oops, blown out! 💨", "Who switched off the light? 👀"],
      cane: ["No nibbling! 🍬", "The candy cane stays where it is! 🍬", "Peppermint! 🍬"],
      signPole: ["To the North Pole? That's where the boss lives. 🎅", "4,017 km to the North Pole – not on foot. 🥾"],
      signAachen: ["465 km to Aachen … and to the Streuselbrötchen! 🥯", "Aachen! That's where the Printen are. 🍪"],
      signEve: ["Only {n} days until Christmas Eve! 🎄", "{n} more sleeps! 😴🎄"],
      signEveTomorrow: ["Christmas Eve is tomorrow! 🎄"],
      signEveNow: ["We're there already: Christmas! 🎄"],
      signEveAfter: ["{n} days until Christmas Eve. I'm looking forward to it already! 🎄"],
      hang: ["One more bauble! ✨", "This one goes right at the top! ✨", "A little to the left … perfect! 👌"],
      admire: ["What a lovely tree! 🎄", "I could watch it for hours. ✨", "O Christmas tree … 🎶"],
      pack: ["See you next year, bauble! 👋", "Wrap it carefully … 📦", "The baubles go into the box. 📦"],
      boardPole: "North Pole 4,017 km",
      boardAachen: "Aachen 465 km",
      boardEve: "Christmas Eve: {n} days",
      boardEveTomorrow: "Christmas Eve: tomorrow!",
      boardEveNow: "Christmas: here!",
      box: "XMAS",
    },
  };

  /** What comes out of a present, and what the elf next to it says. */
  const GIFTS = [
    { emoji: "🧦", de: "Socken! Der Klassiker. 🧦", en: "Socks! A classic. 🧦" },
    { emoji: "🧣", de: "Ein Schal – selbst gestrickt! 🧣", en: "A scarf – hand-knitted! 🧣" },
    { emoji: "🍫", de: "Schokolade! Die teilen wir … vielleicht. 🍫", en: "Chocolate! We'll share it … maybe. 🍫" },
    { emoji: "📚", de: "Ein Buch! Endlich Zeit zum Lesen. 📚", en: "A book! Time to read at last. 📚" },
    { emoji: "🎧", de: "Kopfhörer! 🎧 Bei der nächsten Übung setz ich sie ab.", en: "Headphones! 🎧 I'll take them off for the next drill." },
    { emoji: "💾", de: "Ein USB-Stick? Den stecke ich nirgends rein! 💾", en: "A USB stick? I'm not plugging that in anywhere! 💾" },
    { emoji: "🧺", de: "Ein Pilzkorb! 🍄 Der Herbst kann kommen.", en: "A mushroom basket! 🍄 Roll on autumn." },
    { emoji: "🥯", de: "Streuselbrötchen! Wie in Aachen. 🥯", en: "Streuselbrötchen! Just like in Aachen. 🥯" },
    { emoji: "🎳", de: "Eine Bowlingkugel! 🎳", en: "A bowling ball! 🎳" },
    { emoji: "🧩", de: "Ein Puzzle mit 1000 Teilen! 🧩", en: "A jigsaw with 1,000 pieces! 🧩" },
    { emoji: "☕", de: "Eine Tasse! Für den Kaffee im Labor. ☕", en: "A mug! For the coffee in the lab. ☕" },
  ];

  const PATTERNS = ["twinkle", "chase", "blink", "rainbow", "warm"];
  const FUSE = { clicks: 8, within: 4, back: 14 }; // clicks on trees within seconds; seconds until the lights return by themselves
  const BULB_COLOURS = ["#ff5252", "#ffd23f", "#4fc3ff", "#ff8ad8", "#b6ff6e", "#fff3c4"];
  const BAUBLE_COLOURS = ["#e63946", "#ffd23f", "#4fc3ff", "#dfe7ec"];
  const BAUBLE_EMOJI = ["🔴", "🟡", "🔵", "⚪"];
  // Three garlands across the tree: start, control point, end (quadratic curve) and the bulbs on each
  const GARLANDS = [
    [[60, 50], [75, 60], [91, 53], 3],
    [[49, 96], [75, 112], [102, 100], 5],
    [[37, 150], [75, 172], [116, 156], 7],
  ];
  const BAUBLE_SLOTS = [[75, 120], [58, 139], [92, 138], [63, 66], [40, 177], [111, 176], [52, 117], [98, 116], [86, 65], [64, 180], [88, 180]];
  const GIFT_LOOKS = [
    ["#c8102e", "#a50d26", "#ffd23f"],
    ["#1f6f8b", "#185a72", "#fff3c4"],
    ["#2e8b57", "#256f46", "#e63946"],
    ["#f2c14e", "#d9a93a", "#c8102e"],
    ["#7b4bb7", "#653c98", "#ffd23f"],
    ["#f7f3e8", "#e7dfcc", "#c8102e"],
  ];
  // Presents around a tree: sideways offset from the trunk (tree px), size, and the row
  // (depth 1 = at the trunk, behind the elves; 0 = right at the front)
  const GIFT_SPOTS = [[-50, 1, 0.9], [46, 0.9, 0.2], [-36, 0.8, 0.1], [62, 1.05, 0.85], [-78, 0.85, 0.3], [18, 0.75, 0.95]];

  const onCurve = ([a, c, b], t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * c[k] + t * t * b[k]);

  const starPath = (r1, r2) =>
    Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? r2 : r1;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      return `${i ? "L" : "M"}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    }).join(" ") + "Z";

  let treeCount = 0;

  /** A fir in three tiers with snow, three garlands of bulbs, bauble slots and a star (150 × 210). */
  const treeArt = () => {
    const id = `decorTree${++treeCount}`;
    const tiers = [
      "M75 18 L103 72 Q96 77 89 71 Q82 78 75 72 Q68 78 61 71 Q54 77 47 72 Z",
      "M75 38 L117 124 Q108 131 99 123 Q91 132 83 124 Q75 132 67 124 Q59 132 51 123 Q42 131 33 124 Z",
      "M75 70 L133 186 Q122 194 112 185 Q103 195 94 186 Q84 195 75 186 Q66 195 56 186 Q47 195 38 185 Q28 194 17 186 Z",
    ];
    let i = 0;
    const bulbs = GARLANDS.flatMap((garland) =>
      Array.from({ length: garland[3] }, (_, k) => {
        const [x, y] = onCurve(garland, (k + 0.5) / garland[3]);
        const colour = BULB_COLOURS[i % BULB_COLOURS.length];
        const g = `<g class="decor-tree__bulb" style="--i:${i};--r:${(((i * 37) % 17) / 17).toFixed(2)};--c:${colour}" transform="translate(${x.toFixed(1)} ${(y + 2.5).toFixed(1)})"><circle class="decor-tree__halo" r="7" /><circle class="decor-tree__lamp" r="2.7" /></g>`;
        i += 1;
        return g;
      })
    ).join("");
    const wires = GARLANDS.map(([a, c, b]) => `<path class="decor-tree__wire" d="M${a} Q${c} ${b}" />`).join("");
    const baubles = BAUBLE_SLOTS.map(
      ([x, y], n) =>
        `<g transform="translate(${x} ${y})"><g class="decor-tree__bauble"><rect x="-1.3" y="-7.4" width="2.6" height="3.2" rx="0.8" fill="#d8b24a" /><circle r="5.2" fill="${BAUBLE_COLOURS[n % BAUBLE_COLOURS.length]}" /><circle cx="-1.7" cy="-1.9" r="1.5" fill="#fff" opacity="0.75" /></g></g>`
    ).join("");
    const snow = [
      [47, 72, 1], [103, 72, -1], [33, 124, 1], [117, 124, -1], [17, 186, 1], [133, 186, -1],
    ].map(([x, y, d]) => `<path d="M${x} ${y} q${5 * d} -10 ${15 * d} -11 q${-3 * d} 6 ${1 * d} 10 q${-9 * d} 4 ${-16 * d} 1 Z" fill="#fff" />`).join("");
    return {
      w: 150,
      h: 210,
      svg: `<svg viewBox="0 0 150 210">
        <defs>
          <clipPath id="${id}b"><path d="${tiers[1]}" /></clipPath>
          <clipPath id="${id}c"><path d="${tiers[2]}" /></clipPath>
        </defs>
        <g data-hit>
          <rect x="68" y="184" width="14" height="24" fill="#6b4226" />
          <path d="${tiers[2]}" fill="#1e7d4f" />
          <path d="${tiers[1]}" transform="translate(0 10)" fill="#12553a" opacity="0.55" clip-path="url(#${id}c)" />
          <path d="${tiers[1]}" fill="#22895a" />
          <path d="${tiers[0]}" transform="translate(0 10)" fill="#12553a" opacity="0.55" clip-path="url(#${id}b)" />
          <path d="${tiers[0]}" fill="#27965f" />
          ${snow}
          <ellipse cx="75" cy="206" rx="44" ry="6.5" fill="#fff" />
          ${wires}
          ${baubles}
          <g class="decor-tree__lights">${bulbs}</g>
          <g transform="translate(75 15)">
            <circle class="decor-tree__star-halo" r="19" />
            <path d="${starPath(13, 5.4)}" fill="#ffd23f" stroke="#e0a800" stroke-width="1" stroke-linejoin="round" />
          </g>
        </g>
      </svg>`,
    };
  };

  /** A wrapped present (48 × 46); the lid and its bow come off when it is opened. */
  const giftArt = ([box, lid, ribbon]) => ({
    w: 48,
    h: 46,
    svg: `<svg viewBox="0 0 48 46"><g data-hit>
      <rect x="6" y="18" width="36" height="27" rx="2" fill="${box}" />
      <rect x="21" y="18" width="6" height="27" fill="${ribbon}" />
      <rect class="decor-gift__inside" x="7.5" y="15.5" width="33" height="6" rx="1.5" fill="#33241b" />
      <g class="decor-gift__lid">
        <rect x="3" y="11" width="42" height="9" rx="2" fill="${lid}" />
        <rect x="21" y="11" width="6" height="9" fill="${ribbon}" />
        <path d="M24 11 C17 -2 5 3 11 9 C14 11.5 20 11 24 11 C28 11 34 11.5 37 9 C43 3 31 -2 24 11 Z" fill="${ribbon}" />
        <circle cx="24" cy="10.5" r="2.7" fill="${ribbon}" stroke="#00000033" stroke-width="0.8" />
      </g>
    </g></svg>`,
  });

  const lanternArt = () => ({
    w: 34,
    h: 60,
    svg: `<svg viewBox="0 0 34 60"><g data-hit>
      <circle class="decor-lantern__glow" cx="17" cy="36" r="27" />
      <path d="M11 12 a6 6 0 0 1 12 0" fill="none" stroke="#2c2f33" stroke-width="2" />
      <path d="M7 21 L17 11 L27 21 Z" fill="#2c2f33" />
      <rect x="7" y="20" width="20" height="31" rx="2" fill="#2c2f33" />
      <rect class="decor-lantern__glass" x="10" y="23" width="14" height="25" rx="1" />
      <rect x="15" y="39" width="4" height="9" fill="#f6efe0" />
      <path class="decor-lantern__flame" d="M17 29 C20.2 33 19.6 37.5 17 39 C14.4 37.5 13.8 33 17 29 Z" />
      <path d="M17 23 V48 M10 35 H24" stroke="#2c2f33" stroke-width="1" />
      <rect x="5" y="50" width="24" height="5" rx="2" fill="#2c2f33" />
      <path d="M6 21 Q10 13 17 10.5 Q24 13 28 21 Q22 17 17 18 Q12 17 6 21 Z" fill="#fff" />
      <ellipse cx="17" cy="57" rx="16" ry="3.5" fill="#fff" />
    </g></svg>`,
  });

  const caneArt = () => ({
    w: 30,
    h: 56,
    svg: `<svg viewBox="0 0 30 56"><g data-hit>
      <path d="M10 53 V17 a7.5 7.5 0 0 1 15 0 v5" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" />
      <path d="M10 53 V17 a7.5 7.5 0 0 1 15 0 v5" fill="none" stroke="#d81e3a" stroke-width="7" stroke-dasharray="5 7" />
      <ellipse cx="11" cy="53" rx="11" ry="3" fill="#fff" />
    </g></svg>`,
  });

  /** A signpost with three boards, tall enough to show above the elves' hats (150 × 230); `texts` = [pole, aachen, eve]. */
  const signArt = (texts) => ({
    w: 150,
    h: 230,
    svg: `<svg viewBox="0 0 150 230">
      <g data-hit>
        <rect x="72" y="12" width="6" height="216" fill="#7a4e2d" />
        <ellipse cx="75" cy="12" rx="8" ry="4" fill="#fff" />
        <ellipse cx="75" cy="227" rx="24" ry="4.5" fill="#fff" />
      </g>
      <g class="decor-sign__board" data-hit data-sign="pole">
        <path d="M6 30 L18 18 H128 V42 H18 Z" fill="#f3e6c8" stroke="#7a4e2d" stroke-width="1.5" stroke-linejoin="round" />
        <path d="M18 18 Q60 12 128 18 Q70 21 18 18 Z" fill="#fff" />
        <text x="72" y="34.5" text-anchor="middle">${texts[0]}</text>
      </g>
      <g class="decor-sign__board" data-hit data-sign="aachen">
        <path d="M144 60 L132 48 H22 V72 H132 Z" fill="#f3e6c8" stroke="#7a4e2d" stroke-width="1.5" stroke-linejoin="round" />
        <text x="78" y="64.5" text-anchor="middle">${texts[1]}</text>
      </g>
      <g class="decor-sign__board decor-sign__board--eve" data-hit data-sign="eve">
        <rect x="13" y="78" width="124" height="24" rx="4" fill="#c8102e" stroke="#8f0c21" stroke-width="1.5" />
        <text x="75" y="94.5" text-anchor="middle">${texts[2]}</text>
      </g>
    </svg>`,
  });

  /** The cardboard box the baubles go into after Christmas (64 × 46). */
  const boxArt = (label) => ({
    w: 64,
    h: 46,
    svg: `<svg viewBox="0 0 64 46"><g data-hit>
      <g class="decor-box__baubles">
        <circle cx="22" cy="15" r="5.5" fill="#e63946" /><circle cx="33" cy="12.5" r="5.5" fill="#ffd23f" /><circle cx="43" cy="15" r="5.5" fill="#4fc3ff" />
      </g>
      <path d="M8 16 L1 9 L15 6 L20 16 Z M56 16 L63 9 L49 6 L44 16 Z" fill="#b58350" />
      <rect x="8" y="16" width="48" height="27" fill="#c79a63" />
      <rect x="29" y="16" width="6" height="27" fill="#e9d7b5" opacity="0.7" />
      <rect x="17" y="24" width="30" height="12" rx="1.5" fill="#fff8e7" />
      <text x="32" y="33.2" text-anchor="middle">${label}</text>
      <ellipse cx="32" cy="43.5" rx="30" ry="3.5" fill="#fff" />
    </g></svg>`,
  });

  // ---- The scene -------------------------------------------------------------------
  const setup = (w) => {
    const season = w.xmas || "before";
    const lang = TEXT[w.lang] ? w.lang : "de";
    const days = w.daysToEve ?? 0;
    const date = w.today || new Date();
    // December 1 → 0, December 23 → 1 (November: 0): how far the decorating has come
    const progress = season === "before" && date.getMonth() === 11 ? clamp((date.getDate() - 1) / 22, 0, 1) : 0;

    const fillIn = (text, vars) => Object.entries(vars || {}).reduce((s, [k, v]) => s.split(`{${k}}`).join(v), text);
    const line = (key, vars) => {
      const list = TEXT[lang][key];
      return fillIn(Array.isArray(list) ? pick(list) : list || "", vars);
    };

    const items = [];
    /** Adds a piece; `spot(L)` returns { x, ground, k, z } for the layout L, or null to hide it. */
    const add = (kind, art, spot, extra = "") => {
      const el = document.createElement("div");
      el.className = `decor decor-${kind} ${extra}`.trim();
      el.setAttribute("aria-hidden", "true");
      el.style.width = `${art.w}px`;
      el.style.height = `${art.h}px`;
      el.innerHTML = `<div class="decor__in">${art.svg}</div>`;
      w.container.appendChild(el);
      const item = { kind, el, art, spot, x: 0, top: 0, k: 1, shown: false };
      items.push(item);
      return item;
    };

    /** Clicks on a piece are its own: no mushroom, no dropped treat, no laser. */
    const bind = (item, onClick) => {
      const stop = (e) => e.stopPropagation();
      item.el.addEventListener("pointerdown", stop);
      item.el.addEventListener("dblclick", stop);
      item.el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (w.running && item.shown) onClick(e);
      });
    };

    const wiggle = (item) => {
      item.el.classList.remove("is-wiggling");
      void item.el.offsetWidth; // restart the animation
      item.el.classList.add("is-wiggling");
    };

    // ---- Elves reacting ----
    let saidAt = -1e9;
    function* reaction(elf, x, text, anim, secs) {
      elf.face(x);
      if (anim) elf.setAnim(anim);
      elf.say(text, 2.6, "", false);
      if (anim === "cheer") yield* hop(elf, 380);
      yield* wait(secs);
      elf.setAnim("idle");
    }
    const canSpeak = (e) =>
      e.visible && !e.dragging && !e.airborne && !e.sleeping && !e.protected && !e.responding && !(e.social && e.social.kind === "scene");
    const nearest = (x, ok = canSpeak, except = []) =>
      w.elves.filter((e) => ok(e) && !except.includes(e)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] || null;
    /** The nearest elf says `text` (and plays `anim` if it has nothing else to do). */
    const comment = (x, text, { anim = null, secs = 1.5, pause = 2.2, except = [] } = {}) => {
      if (!text || w.time - saidAt < pause) return null;
      const elf = nearest(x, canSpeak, except);
      if (!elf) return null;
      saidAt = w.time;
      if (elf.available) {
        elf.stop();
        elf.run(reaction(elf, x, text, anim, secs), "react");
      } else {
        elf.say(text, 2.4, "", false);
      }
      return elf;
    };
    const freeElf = (x) => nearest(x, (e) => e.available && e.visible && !e.dragging && !e.airborne);

    // ---- Trees ----
    const trees = [];
    const fuse = { clicks: [], out: false };

    const setBaubles = (tree, n) => {
      tree.on = clamp(n, 0, tree.baubles.length);
      tree.baubles.forEach((b, i) => b.classList.toggle("is-on", i < tree.on));
    };
    const setPattern = (tree, pattern) => {
      tree.pattern = pattern;
      tree.item.el.dataset.lights = pattern;
    };
    const nextPattern = (tree) => {
      const wasOff = tree.pattern === "off";
      setPattern(tree, PATTERNS[(PATTERNS.indexOf(tree.pattern) + 1) % PATTERNS.length]);
      return wasOff;
    };

    const restoreFuse = () => {
      if (!fuse.out) return;
      fuse.out = false;
      fuse.clicks = [];
      trees.forEach((t) => t.item.el.classList.remove("is-dark"));
      const first = trees.find((t) => t.item.shown);
      if (first) w.floater(first.item.x, first.item.top + 10, "💡", "floater--big");
    };

    function* fixFuse(elf, tree) {
      const side = elf.x < tree.item.x ? -1 : 1;
      yield* walkTo(elf, tree.item.x + side * 46 * tree.item.k, 150);
      elf.face(tree.item.x);
      yield* wait(0.3);
      yield* hop(elf, 360);
      restoreFuse();
      elf.setAnim("cheer");
      elf.say(line("fuseFix"), 2.6, "", false);
      yield* wait(1.6);
      elf.setAnim("idle");
    }

    const blowFuse = (tree = trees.find((t) => t.item.shown)) => {
      if (fuse.out || !tree) return false;
      fuse.out = true;
      trees.forEach((t) => t.item.el.classList.add("is-dark"));
      w.floater(tree.item.x, tree.item.top + 10, "⚡", "floater--big");
      saidAt = -1e9;
      comment(tree.item.x, line("fuseOut"), { anim: "hit" });
      // an elf comes to fix it; if nobody can, the lights come back by themselves
      let t = 0;
      let fixer = null;
      w.every((dt) => {
        if (!fuse.out) return false;
        t += dt;
        if (t > FUSE.back) {
          restoreFuse();
          return false;
        }
        if (t > 1.8 && (!fixer || fixer.task !== "fuse")) {
          fixer = freeElf(tree.item.x);
          if (fixer) {
            fixer.stop();
            fixer.run(fixFuse(fixer, tree), "fuse");
          }
        }
        return true;
      });
      return true;
    };

    const clickTree = (tree) => {
      if (fuse.out) {
        w.floater(tree.item.x, tree.item.top + 30, "⚡");
        return;
      }
      fuse.clicks = fuse.clicks.filter((t) => w.time - t < FUSE.within);
      fuse.clicks.push(w.time);
      if (fuse.clicks.length >= FUSE.clicks) {
        blowFuse(tree);
        return;
      }
      const wasOff = nextPattern(tree);
      w.snow.burst(tree.item.x, tree.item.top + 40 * tree.item.k, { count: 6, speed: 90 });
      const dancing = tree.pattern === "blink";
      comment(tree.item.x, line(wasOff ? "lightsAgain" : tree.pattern), { anim: dancing ? "dance" : "cheer", secs: dancing ? 3 : 1.5, pause: 3.5 });
    };

    const addTree = (name, pattern) => {
      const item = add("tree", treeArt(), (L) => L[name] || null, season === "xmas" ? "is-xmas" : "");
      const tree = { name, item, pattern, on: 0, baubles: [...item.el.querySelectorAll(".decor-tree__bauble")], busyUntil: 0 };
      trees.push(tree);
      setPattern(tree, season === "after" ? "off" : pattern);
      const total = tree.baubles.length;
      setBaubles(tree, season === "xmas" ? total : season === "after" ? 5 : clamp(Math.round(total * progress), 2, total - 2));
      bind(item, () => clickTree(tree));
      return tree;
    };
    addTree("treeA", "twinkle");
    addTree("treeB", "warm");
    addTree("treeC", "rainbow");

    // ---- Presents ----
    const gifts = [];
    const openGift = (gift) => {
      const { item } = gift;
      if (season !== "xmas") {
        wiggle(item);
        comment(item.x, line("giftWait"), { anim: "wave" });
        return;
      }
      if (gift.open) {
        wiggle(item);
        comment(item.x, line("giftDone"));
        return;
      }
      gift.open = true;
      item.el.classList.add("is-open");
      w.snow.burst(item.x, item.top, { count: gift.yours ? 40 : 14, speed: gift.yours ? 300 : 170 });
      if (gift.yours) {
        w.floater(item.x, item.top - 14, "💝", "floater--big");
        saidAt = -1e9;
        const name = w.recipient;
        const caller = comment(item.x, name ? line("giftYou", { name }) : line("giftYouNoName"), { anim: "cheer", secs: 2.2 });
        // two more cheer along
        [0.9, 1.6].forEach((delay, i) =>
          w.later(delay, () => {
            saidAt = -1e9;
            comment(item.x + (i ? 160 : -160) * w.baseScale, line("giftCheer"), { anim: "cheer", except: caller ? [caller] : [] });
          })
        );
        return;
      }
      const inside = gift.inside || (gift.inside = pick(GIFTS));
      w.floater(item.x, item.top - 10, inside.emoji, "floater--big");
      saidAt = -1e9;
      comment(item.x, inside[lang], { anim: "cheer" });
    };

    const addGift = (treeName, index, look, yours = false) => {
      const [dx, size, depth] = yours ? [8, 1.45, 0.02] : GIFT_SPOTS[index];
      const item = add("gift", giftArt(look), (L) => {
        const t = L[treeName];
        if (!t || (L.fewGifts && index > 1 && !yours)) return null;
        // like the mushrooms: the row decides who stands in front
        return { x: t.x + dx * t.k, ground: L.ground(depth), k: L.s * size * 1.25, z: 9 + Math.round((1 - depth) * 10) };
      }, yours ? "decor-gift--yours" : "");
      const gift = { item, open: false, yours, inside: null };
      if (yours) {
        const tag = document.createElement("span");
        tag.className = "decor-gift__tag";
        const name = w.recipient ? String(w.recipient).trim() : "";
        tag.textContent = name ? line("tagFor", { name: name.length > 14 ? `${name.slice(0, 13)}…` : name }) : line("tagForYou");
        item.el.querySelector(".decor__in").appendChild(tag);
      }
      gifts.push(gift);
      bind(item, () => openGift(gift));
      return gift;
    };
    if (season !== "after") {
      const full = season === "xmas";
      const counts = full ? { treeA: 6, treeB: 5, treeC: 2 } : { treeA: 1 + Math.round(3 * progress), treeB: 1 + Math.round(2 * progress), treeC: progress > 0.5 ? 1 : 0 };
      let look = 0;
      for (const [name, n] of Object.entries(counts)) {
        for (let i = 0; i < n; i++) addGift(name, i, GIFT_LOOKS[look++ % GIFT_LOOKS.length]);
      }
      if (full) addGift("treeA", 0, ["#c8102e", "#a50d26", "#ffd23f"], true);
    }

    // ---- Lanterns, candy canes, signpost ----
    const addLantern = (name) => {
      const item = add("lantern", lanternArt(), (L) => L[name] || null);
      let lit = true;
      bind(item, () => {
        lit = !lit;
        item.el.classList.toggle("is-out", !lit);
        w.floater(item.x, item.top, lit ? "🔥" : "💨");
        comment(item.x, line(lit ? "lanternOn" : "lanternOff"), { anim: lit ? "cheer" : null });
      });
    };
    addLantern("lanternL");
    addLantern("lanternR");

    ["cane1", "cane2", "cane3"].forEach((name, i) => {
      const item = add("cane", caneArt(), (L) => L[name] || null, i === 1 ? "decor-cane--left" : "");
      bind(item, () => {
        wiggle(item);
        comment(item.x, line("cane"));
      });
    });

    const eveBoard = season === "xmas" ? line("boardEveNow") : days === 1 ? line("boardEveTomorrow") : line("boardEve", { n: days });
    const sign = add("sign", signArt([line("boardPole"), line("boardAachen"), eveBoard]), (L) => L.sign || null);
    bind(sign, (e) => {
      const board = e.target.closest("[data-sign]");
      const which = board ? board.dataset.sign : "eve";
      wiggle(sign);
      const key =
        which === "pole" ? "signPole" : which === "aachen" ? "signAachen" : season === "xmas" ? "signEveNow" : season === "after" ? "signEveAfter" : days === 1 ? "signEveTomorrow" : "signEve";
      comment(sign.x, line(key, { n: days }));
    });

    // ---- After Christmas: the box the baubles go into ----
    const box = season === "after" ? add("box", boxArt(line("box")), (L) => L.box || null) : null;
    let packed = 0;
    if (box) {
      bind(box, () => {
        wiggle(box);
        comment(box.x, line("pack"));
      });
    }

    // ---- Where everything stands ----
    const BOARD_MIN_WIDTH = 900; // the quiz chalkboard (scenes.js) takes the far left from this width on
    const card = document.getElementById("card");
    const layout = () => {
      const s = w.baseScale;
      const W = w.width;
      const half = (k) => 75 * k * s;
      const L = { s, ground: (depth) => w.groundY(depth) + 3, fewGifts: W < 600 };
      const tree = (x, k) => ({ x, ground: w.groundY(1) + 3, k: k * s, z: 7 });
      const back = (x, k = 1) => ({ x, ground: w.groundY(1) + 4, k: k * s, z: 8 });
      const front = (x, k = 1, depth = 0.15) => ({ x, ground: w.groundY(depth) + 3, k: k * s, z: 9 + Math.round((1 - depth) * 10) });
      if (W < 600) {
        // phones: one tree at the right edge, a lantern at the left
        L.treeA = tree(W - half(1.3) - 2, 1.3);
        L.lanternL = back(20 * s + 8, 1.15);
        L.box = front(L.treeA.x - half(1.3) - 26 * s, 1.1, 0.5);
      } else if (W < BOARD_MIN_WIDTH) {
        L.treeA = tree(half(1.35) + 8, 1.35);
        L.treeB = tree(W - half(1.2) - 8, 1.2);
        L.lanternL = back(L.treeA.x + half(1.35) + 26 * s, 1.15);
        L.box = front(L.lanternL.x + 62 * s, 1.1, 0.5);
      } else {
        const wide = W >= 1200;
        L.treeA = tree(276 * s + half(1.4), 1.4);
        L.lanternL = back(L.treeA.x + half(1.4) + 26 * s, 1.2);
        if (wide) {
          L.cane1 = front(L.lanternL.x + 40 * s, 1.1, 0.2);
          L.cane2 = front(L.lanternL.x + 62 * s, 0.9, 0.05);
        }
        L.box = front(L.lanternL.x + (wide ? 118 : 64) * s, 1.15, 0.5);
        L.treeC = tree(W - 118 * s, 0.9);
        if (wide) L.sign = back(L.treeC.x - half(0.9) - 74 * s, 1.05);
        L.treeB = tree(wide ? L.sign.x - 68 * s - half(1.25) + 12 * s : L.treeC.x - half(0.9) - half(1.25) + 20 * s, 1.25);
        L.lanternR = back(L.treeB.x - half(1.25) - 24 * s, 1.2);
        if (wide) L.cane3 = front(L.lanternR.x - 30 * s, 1, 0.1);
      }
      // Nothing may reach up in front of the card (its folded corner must stay clickable):
      // a tree below the card is no taller than the snowy ground, a signpost there is left out
      const cardWidth = card ? card.offsetWidth : Math.min(W, 600);
      const beside = (x, reach) => x + reach < (W - cardWidth) / 2 - 4 || x - reach > (W + cardWidth) / 2 + 4;
      const ground = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ground")) || 120;
      for (const name of ["treeA", "treeB", "treeC"]) {
        const t = L[name];
        if (t && !beside(t.x, 37 * t.k)) t.k = Math.min(t.k, (ground + 8) / 210); // the upper half of a tree is half as wide
      }
      if (L.sign && !beside(L.sign.x, 72 * L.sign.k)) delete L.sign;
      return L;
    };

    let placedFor = "";
    const place = () => {
      const L = layout();
      for (const item of items) {
        const p = item.spot(L);
        item.shown = Boolean(p);
        item.el.hidden = !p;
        if (!p) continue;
        item.x = p.x;
        item.k = p.k;
        item.top = p.ground - item.art.h * p.k;
        item.el.style.transform = `translate3d(${(p.x - item.art.w / 2).toFixed(1)}px, ${(p.ground - item.art.h).toFixed(1)}px, 0) scale(${p.k.toFixed(3)})`;
        item.el.style.zIndex = String(p.z);
      }
      placedFor = `${w.width}x${w.height}`;
    };
    place();
    items.filter((i) => i.shown && i.kind === "tree").forEach((i) => w.snow.burst(i.x, i.top + 60 * i.k, { count: 14, speed: 130 }));

    // ---- Elves at the trees: hanging baubles, packing them away, admiring ----
    const shownTrees = () => trees.filter((t) => t.item.shown && w.time >= t.busyUntil);
    const beside = (elf, tree) => tree.item.x + (elf.x < tree.item.x ? -1 : 1) * 44 * tree.item.k;

    function* hangBauble(elf, tree) {
      const emoji = BAUBLE_EMOJI[tree.on % BAUBLE_EMOJI.length];
      elf.hold(emoji);
      yield* walkTo(elf, beside(elf, tree), 100);
      elf.face(tree.item.x);
      yield* wait(0.35);
      yield* hop(elf, 420);
      elf.hold(null);
      setBaubles(tree, tree.on + 1);
      elf.setAnim("cheer");
      elf.say(line("hang"), 2.6, "", false);
      yield* wait(1.7);
      elf.setAnim("idle");
    }

    function* packBauble(elf, tree) {
      yield* walkTo(elf, beside(elf, tree), 100);
      elf.face(tree.item.x);
      yield* wait(0.35);
      yield* hop(elf, 420);
      setBaubles(tree, tree.on - 1);
      elf.hold(BAUBLE_EMOJI[tree.on % BAUBLE_EMOJI.length]);
      yield* wait(0.4);
      if (box && box.shown) {
        yield* walkTo(elf, box.x + (elf.x < box.x ? -1 : 1) * 30 * box.k, 100);
        elf.face(box.x);
        yield* wait(0.3);
      }
      elf.hold(null);
      if (box) {
        packed += 1;
        box.el.classList.add("has-baubles");
        wiggle(box);
      }
      elf.say(line("pack"), 2.6, "", false);
      yield* wait(1.7);
      elf.setAnim("idle");
    }

    function* admireTree(elf, tree) {
      yield* walkTo(elf, tree.item.x + (elf.x < tree.item.x ? -1 : 1) * 70 * tree.item.k, 80);
      elf.face(tree.item.x);
      yield* wait(0.5);
      elf.say(line("admire"), 2.8, "", false);
      yield* wait(2.6);
      elf.setAnim("idle");
    }

    const send = (script, pickTree, task) => {
      const tree = pickTree();
      const elf = tree && freeElf(tree.item.x);
      if (!elf) return false;
      tree.busyUntil = w.time + 9;
      elf.stop();
      elf.run(script(elf, tree), task);
      return true;
    };
    const decorHang = () =>
      send(hangBauble, () => {
        const open = shownTrees().filter((t) => t.on < t.baubles.length);
        if (open.length) return pick(open);
        // asked for by hand on a full tree: one comes off first, so there is something to hang
        const full = pick(shownTrees());
        if (full) setBaubles(full, full.on - 1);
        return full;
      }, "decorate");
    const decorPack = () => send(packBauble, () => pick(shownTrees().filter((t) => t.on > 0)), "decorate");
    const decorAdmire = () => send(admireTree, () => pick(shownTrees()), "decorate");

    // ---- Every frame: now and then an elf at a tree, lights on the beat while the band plays ----
    let visitIn = rand(50, 80);
    let concert = false;
    let phased = false;
    w.every((dt) => {
      if (placedFor !== `${w.width}x${w.height}`) place();
      visitIn -= dt;
      if (visitIn <= 0) {
        const quiet = w.stories === 0 && w.autoScenes && !fuse.out;
        const done =
          quiet &&
          (season === "before"
            ? shownTrees().some((t) => t.on < t.baubles.length) && Math.random() < 0.7
              ? decorHang()
              : decorAdmire()
            : season === "after" && shownTrees().some((t) => t.on > 0)
              ? decorPack()
              : decorAdmire());
        visitIn = done ? rand(80, 130) : 3;
      }
      // the band (scenes.js): all lights blink in its tempo, and on its beat once the music runs
      const playing = Boolean(w.band && w.band.playing);
      if (playing !== concert) {
        concert = playing;
        phased = false;
        trees.forEach((t) => {
          t.item.el.toggleAttribute("data-concert", playing);
          t.item.el.style.removeProperty("--phase");
        });
      }
      const song = w.band && w.band.song;
      if (concert && !phased && song && w.music && w.music.moving()) {
        phased = true;
        const into = (((w.music.time() - song.first) % (2 * song.beat)) + 2 * song.beat) % (2 * song.beat);
        trees.forEach((t) => {
          t.item.el.removeAttribute("data-concert");
          t.item.el.style.setProperty("--phase", `${(-into).toFixed(3)}s`);
          void t.item.el.offsetWidth; // restart the animation on the beat
          t.item.el.setAttribute("data-concert", "");
        });
      }
      return true;
    });

    w.decor = {
      lights: () => {
        const shown = trees.filter((t) => t.item.shown);
        shown.forEach((t) => nextPattern(t));
        return shown.length > 0;
      },
      fuse: () => blowFuse(),
      decorHang,
      decorPack,
      decorAdmire,
      // for tests and the admin panel
      state: () => ({ season, trees: trees.map((t) => ({ name: t.name, shown: t.item.shown, pattern: t.pattern, baubles: t.on })), gifts: gifts.length, opened: gifts.filter((g) => g.open).length, packed, fuseOut: fuse.out }),
    };
  };

  const act = (name) => (w) => Boolean(w.decor) && w.decor[name]() !== false;

  window.XmasElves.register({
    hooks: { start: setup },
    actions: {
      lights: act("lights"),
      fuse: act("fuse"),
      decorHang: act("decorHang"),
      decorPack: act("decorPack"),
      decorAdmire: act("decorAdmire"),
    },
  });
})();
