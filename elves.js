/**
 * Elves – a tiny elf village living on the snow at the bottom of the card.
 *
 * Every elf runs a "script" (a generator function that receives the frame
 * time on each `yield`). A director hands idle elves something to do:
 * wandering, dancing, napping, chatting, high fives, snowball fights,
 * tag, building a snowman, conga lines. A sleigh flies by now and then
 * and drops a present the elves race for. Elves can be tapped, dragged
 * and thrown, and snow piles up on their hats until they shake it off.
 *
 * Exposes window.XmasElves.create(options).
 */
(() => {
  // ---- Constants & helpers ------------------------------------------------
  const ELF_W = 90; // unscaled elf box (px)
  const ELF_H = 178;
  const GRAVITY = 1900; // px/s², elves (y grows upward)
  const BALL_GRAVITY = 900; // px/s², snowballs & gifts (screen y grows downward)
  const HAT_COLORS = ["#c8102e", "#e3600f", "#b3123a", "#d9480f"];
  const TUNIC_COLORS = ["#2f7d4f", "#1f6f5c", "#3f8f3a", "#246a8a"];

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const chance = (p) => Math.random() < p;
  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /** Replaces {placeholders} with values. */
  const fill = (text, vars = {}) => String(text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

  /** Personal scenes, topics and hooks, registered by scenes.js. */
  const registry = { scenes: [], topics: [], hooks: {}, actions: {} };

  /** Key for a pair of elves, independent of order. */
  const pairKey = (a, b) => [a, b].sort().join("|");

  /** Parses a dialogue line "Name[prop]: text" (the [prop] is optional). */
  const parseLine = (raw) => {
    const m = /^([^:[]+?)\s*(?:\[([^\]]*)\])?:\s*(.+)$/.exec(String(raw));
    return m ? { who: m[1].trim(), prop: m[2] || null, text: m[3] } : null;
  };

  /**
   * Fills a dialogue template (dialogues.js) for speakers A and B.
   * @returns {Array|null} parsed lines, or null if someone lacks a needed fact
   */
  const fillTemplate = (template, a, b, grammar) => {
    const people = { A: a, B: b };
    const picked = {};
    let ok = true;
    const fact = (who, field) => {
      const elf = people[who];
      if (!field || field === "name") return elf.name;
      if (field === "prop") return elf.prop || "";
      const key = `${who}.${field}`;
      if (key in picked) return picked[key];
      let value = elf.facts[field];
      if (Array.isArray(value)) value = value.length ? pick(value) : null;
      if (!value) {
        ok = false;
        return "";
      }
      picked[key] = value;
      return value;
    };
    const expand = (text, depth) =>
      text.replace(/\{(?:(A|B)(?:\.(\w+))?|#(\w+))(\^?)\}/g, (m, who, field, rule, cap) => {
        let out = "";
        if (rule) {
          const options = grammar[rule];
          if (depth < 5 && Array.isArray(options) && options.length) out = expand(pick(options), depth + 1);
          else ok = false;
        } else {
          out = fact(who, field);
        }
        return cap && out ? out[0].toUpperCase() + out.slice(1) : out;
      });
    const lines = [];
    for (const raw of template) {
      const m = /^(A|B)(?:\[([^\]]*)\])?:\s*(.+)$/.exec(raw);
      if (!m) return null;
      const prop = m[2] ? expand(m[2], 0) : "";
      lines.push({ who: people[m[1]].name, prop: prop || null, text: expand(m[3], 0) });
    }
    return ok ? lines : null;
  };

  /** Seconds a finished speech bubble keeps drifting upward while it fades. */
  const BUBBLE_DRIFT = 5;

  /** Seconds a bubble stays put at least: enough to read it (~15 characters per second). */
  const readingTime = (text) => 2.6 + String(text).length / 15;

  /** Activities an elf may be pulled out of for a reaction or a scene. */
  const CHILL = new Set(["wander", "look", "dance", "muse", "sneeze", "greet"]);

  /** Lines the elves say during their own adventures. */
  const LINES = {
    de: {
      hit: ["Hey!", "Uff!", "Na warte!", "Treffer!"],
      laugh: ["Haha!", "Daneben!"],
      ready: ["Achtung!", "Schneeball!", "Fang!"],
      tag: ["Fangen!", "Du bist!"],
      caught: ["Hab dich!", "Erwischt!"],
      tagged: ["Menno!", "Nicht fair!"],
      tired: ["Puh …", "Zu schnell!"],
      highFive: ["High five!", "Abklatschen!"],
      snowmanDone: ["Fertig! ⛄", "Unser Schneemann!"],
      conga: ["Polonaise! 🎶", "Alle mitmachen!"],
      acro: ["Hopp!", "Tadaa!", "Olé!", "Kann ich auch!"],
      eat: ["Mmh, lecker! 😋", "Meins! 😋", "Mmh!"],
      pyramidCall: ["Pyramide! Wer macht mit?", "Wir bauen eine Pyramide!"],
      pyramidTop: ["Tadaa! 🙌", "Ich seh den Weihnachtsmann!", "Haltet still!"],
      pyramidBase: ["Uff, schwer!", "Wackel nicht!"],
      pyramidFall: ["Hoppla!", "Waaah!"],
      fling: ["Huiii!", "Hiiilfe!", "Wuuusch!"],
      dizzy: ["Nochmal!", "Mir ist schwindelig …", "Das war toll!"],
      bowled: ["Uff!", "Pass doch auf!"],
      trip: ["Hoppla! 🍄", "Uff – ein Pilz!", "Wer hat den da hingestellt?!", "Huch! 🍄"],
      screenHit: ["Volltreffer auf den Bildschirm! 😆", "Ups – sorry! 😅", "Treffer! ❄️", "Wer putzt das jetzt? 😄"],
      brrr: ["Brrr!", "Kalt!", "Hatschi!"],
      wake: ["Hä? Was?", "Ich war wach!"],
      snore: ["Chrrr … pfffh", "Schnarch …", "Zzz … Kekse … zzz"],
      grumpy: ["Mmpf … fünf Minuten noch!", "Wer stört?", "Ich hab gar nicht geschlafen!", "Ruhe bitte! 😤"],
      santa: ["Tschüss, Weihnachtsmann!", "Ho ho ho!", "Da oben!"],
      gotGift: ["Juhu!", "Meins!"],
      lostGift: ["Menno!", "Och …"],
      giveGift: ["Für dich!", "Teilen ist schöner."],
      thanks: ["Danke! ❤️", "Oh, für mich?"],
      items: ["🧦 Socken!", "🍪 Kekse!", "🦺 Eine Warnweste!", "☕ Kaffee!", "📚 Ein Lehrbuch!", "⌨️ Eine neue Tastatur!"],
      musicOn: ["🎶", "Musik!", "Party!"],
      chat: [
        ["🍪?", "😋 Ja!"],
        ["☕?", "☕☕!"],
        ["Deadline?", "🎄 Ferien!"],
        ["p < 0,05?", "🎉"],
        ["🎁?", "🤫"],
        ["Paper fertig?", "… 🙈"],
        ["⛄?", "❄️❄️❄️"],
      ],
    },
    en: {
      hit: ["Hey!", "Oof!", "You'll see!", "Bullseye!"],
      laugh: ["Haha!", "Missed!"],
      ready: ["Heads up!", "Snowball!", "Catch!"],
      tag: ["Tag!", "You're it!"],
      caught: ["Got you!", "Gotcha!"],
      tagged: ["Aww!", "Not fair!"],
      tired: ["Phew …", "Too fast!"],
      highFive: ["High five!", "Yeah!"],
      snowmanDone: ["Done! ⛄", "Our snowman!"],
      conga: ["Conga line! 🎶", "Everybody join!"],
      acro: ["Hup!", "Ta-da!", "Olé!", "I can do that too!"],
      eat: ["Yum! 😋", "Mine! 😋", "Mmm!"],
      pyramidCall: ["Pyramid! Who's in?", "Let's build a pyramid!"],
      pyramidTop: ["Ta-da! 🙌", "I can see Santa!", "Hold still!"],
      pyramidBase: ["Oof, heavy!", "Don't wobble!"],
      pyramidFall: ["Whoops!", "Waaah!"],
      fling: ["Wheee!", "Heeelp!", "Whoosh!"],
      dizzy: ["Again!", "So dizzy …", "That was fun!"],
      bowled: ["Oof!", "Watch it!"],
      trip: ["Whoops! 🍄", "Oof – a mushroom!", "Who put that there?!", "Eek! 🍄"],
      screenHit: ["Right on the screen! 😆", "Oops – sorry! 😅", "Got you! ❄️", "Who's cleaning that up? 😄"],
      brrr: ["Brrr!", "Cold!", "Achoo!"],
      wake: ["Huh? What?", "I was awake!"],
      snore: ["Snrrk … pfff", "Snore …", "Zzz … cookies … zzz"],
      grumpy: ["Mmpf … five more minutes!", "Who's there?", "I wasn't asleep!", "Quiet, please! 😤"],
      santa: ["Bye, Santa!", "Ho ho ho!", "Up there!"],
      gotGift: ["Yay!", "Mine!"],
      lostGift: ["Aww!", "Oh …"],
      giveGift: ["For you!", "Sharing is nicer."],
      thanks: ["Thank you! ❤️", "For me?"],
      items: ["🧦 Socks!", "🍪 Cookies!", "🦺 A safety vest!", "☕ Coffee!", "📚 A textbook!", "⌨️ A new keyboard!"],
      musicOn: ["🎶", "Music!", "Party!"],
      chat: [
        ["🍪?", "😋 Yes!"],
        ["☕?", "☕☕!"],
        ["Deadline?", "🎄 Holidays!"],
        ["p < .05?", "🎉"],
        ["🎁?", "🤫"],
        ["Paper done?", "… 🙈"],
        ["⛄?", "❄️❄️❄️"],
      ],
    },
  };

  // ---- Elf markup ---------------------------------------------------------
  const ELF_MARKUP = `
    <span class="elf__spin">
      <span class="elf__figure">
        <svg class="elf__body" viewBox="0 0 100 92" aria-hidden="true">
          <g class="elf__arm elf__arm--back">
            <rect x="20" y="4" width="13" height="32" rx="6.5" class="elf__tunic" />
            <line x1="26.5" y1="37" x2="53" y2="51" class="elf__stick" />
            <circle cx="26.5" cy="37" r="6" class="elf__skin" />
          </g>
          <g class="elf__leg elf__leg--l">
            <rect x="35" y="48" width="11" height="30" fill="url(#elf-stripes)" />
            <path d="M46 74 L46 84 L29 84 Q19 84 17 74 Q23 79 31 77 Z" class="elf__shoe" />
            <circle cx="17" cy="73" r="3" class="elf__bell" />
          </g>
          <g class="elf__leg elf__leg--r">
            <rect x="54" y="48" width="11" height="30" fill="url(#elf-stripes)" />
            <path d="M54 74 L54 84 L71 84 Q81 84 83 74 Q77 79 69 77 Z" class="elf__shoe" />
            <circle cx="83" cy="73" r="3" class="elf__bell" />
          </g>
          <path class="elf__tunic" d="M32 2 Q50 -3 68 2 L80 50 L73 57 L66 50 L58 57 L50 50 L42 57 L34 50 L27 57 L20 50 Z" />
          <path class="elf__fur" d="M20 50 L27 57 L34 50 L42 57 L50 50 L58 57 L66 50 L73 57 L80 50" />
          <rect x="24" y="30" width="52" height="8" fill="#23303a" />
          <rect x="44" y="28" width="12" height="12" rx="2" fill="none" stroke="#f5b700" stroke-width="3" />
          <path class="elf__collar" d="M30 0 Q50 -4 70 0 L66 12 L60 4 L54 13 L50 5 L46 13 L40 4 L34 12 Z" />
          <g class="elf__arm elf__arm--front">
            <rect x="67" y="4" width="13" height="32" rx="6.5" class="elf__tunic" />
            <line x1="73.5" y1="37" x2="47" y2="51" class="elf__stick" />
            <circle cx="73.5" cy="37" r="6" class="elf__skin" />
          </g>
          <path class="elf__shoulder-snow" d="M24 4 Q28 -3 35 1 Q41 -4 47 0 Q53 -4 59 0 Q65 -4 70 1 Q76 -2 78 5 Q66 3 50 4 Q36 3 24 4 Z" />
        </svg>
        <span class="elf__face"><img alt="" draggable="false" decoding="async" /><span class="elf__mask"></span></span>
        <svg class="elf__beard" viewBox="0 0 90 140" aria-hidden="true">
          <path d="M15 76 Q22 84 30 85 Q45 97 60 85 Q68 84 75 76 Q79 92 71 104 Q66 121 45 129 Q24 121 19 104 Q11 92 15 76 Z" />
          <path class="elf__beard-curls" d="M28 96 Q32 104 31 111 M39 102 Q42 110 40 118 M51 102 Q48 110 50 118 M62 96 Q58 104 59 111" />
        </svg>
        <span class="elf__top">
          <span class="elf__lid" aria-hidden="true"><img alt="" draggable="false" decoding="async" /></span>
          <svg class="elf__hat" viewBox="0 0 100 64" aria-hidden="true">
            <path class="elf__hat-cone" d="M14 52 C20 30 34 10 56 6 C70 4 82 10 88 22 C80 18 72 18 66 22 C74 32 80 42 86 52 Z" />
            <circle cx="88" cy="24" r="7" fill="#ffffff" />
            <rect x="8" y="46" width="84" height="16" rx="8" fill="#ffffff" />
          </svg>
          <svg class="elf__moustache" viewBox="0 0 90 140" aria-hidden="true">
            <path d="M45 78 Q36 73 29 79 Q25 83 20 81 Q25 90 35 88 Q42 87 45 82 Q48 87 55 88 Q65 90 70 81 Q65 83 61 79 Q54 73 45 78 Z" />
          </svg>
          <span class="elf__snowpile" aria-hidden="true"></span>
        </span>
        <svg class="elf__phones" viewBox="0 0 90 100" aria-hidden="true">
          <path class="elf__phones-band" d="M11 80 C8 30 82 30 79 80" />
          <rect class="elf__phones-cup" x="4" y="66" width="14" height="24" rx="6" />
          <rect class="elf__phones-cup" x="72" y="66" width="14" height="24" rx="6" />
        </svg>
        <span class="elf__stars" aria-hidden="true">✦ ✧ ✦</span>
        <span class="elf__prop" aria-hidden="true"></span>
      </span>
    </span>`;

  // ---- Talking heads -----------------------------------------------------------
  // A mouth line (face-crops.js `mouth: [x1, y1, x2, y2]`, pixels of the original photo)
  // splits the face: while the elf talks, the top of the head (with the hat) flaps open
  // around the line's left end, like a puppet.
  const FACE_PX = 54; // the 60 px face circle minus its 3 px white ring
  const FACE_LEFT = 18; // face content box inside the elf figure (15 px + ring)
  const FACE_TOP = 47; // 44 px + ring
  const JAW_DEG = 20;
  // Seconds before a face photo that failed to load is tried again (see the constructor)
  const PHOTO_RETRY_SECS = [2, 5, 15, 30];

  // Face photos are fetched once and kept in memory (blob: URLs) for the whole visit, so a
  // face swap never asks the server again – it may be busy, e.g. with the chat model. If the
  // fetch fails (or the card runs from file://, where fetch can't read files), the plain
  // address is used and the next request for it fetches again.
  const PHOTOS = new Map(); // absolute address → Promise of the URL to show
  const keepPhoto = (src, again = false) => {
    const address = new URL(src, location.href).href;
    if (location.protocol === "file:") return Promise.resolve(address);
    if (again && PHOTOS.get(address)?.failed) PHOTOS.delete(address);
    if (!PHOTOS.has(address)) {
      const entry = fetch(address)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.blob();
        })
        .then((blob) => URL.createObjectURL(blob))
        .catch(() => {
          entry.failed = true;
          return address;
        });
      PHOTOS.set(address, entry);
    }
    return PHOTOS.get(address);
  };

  /** Mouth line of a crop as fractions of the cropped square, left end first (or null). */
  const mouthOf = (crop) => {
    if (!crop || !Array.isArray(crop.mouth) || crop.mouth.length !== 4 || !crop.r) return null;
    const [x1, y1, x2, y2] = crop.mouth.map(Number);
    const at = (x, y) => ({ x: (x - (crop.cx - crop.r)) / (2 * crop.r), y: (y - (crop.cy - crop.r)) / (2 * crop.r) });
    const a = at(x1, y1);
    const b = at(x2, y2);
    return a.x <= b.x ? { a, b } : { a: b, b: a };
  };

  /** Clip paths and hinge for a mouth (in image coordinates; mirrored elves mirror them). */
  const jawShape = (mouth) => {
    const ax = mouth.a.x * FACE_PX;
    const ay = mouth.a.y * FACE_PX;
    const slope = (mouth.b.y - mouth.a.y) / Math.max(0.01, mouth.b.x - mouth.a.x);
    const yAt = (x) => (ay + slope * (x - ax)).toFixed(1);
    return {
      // the face circle below the line, ring included, so the open head is see-through
      // (the face itself doesn't mirror, so a left-facing elf gets the mirrored line)
      lower: (facing) => {
        const [l, r] = facing < 0 ? [yAt(57), yAt(-3)] : [yAt(-3), yAt(57)];
        return `polygon(0px ${(+l + 3).toFixed(1)}px, 60px ${(+r + 3).toFixed(1)}px, 60px 60px, 0px 60px)`;
      },
      // the lid includes the 3 px ring around the photo
      upper: `polygon(0px 0px, 60px 0px, 60px ${(+yAt(57) + 3).toFixed(1)}px, 0px ${(+yAt(-3) + 3).toFixed(1)}px)`,
      hingeX: ax,
      hingeY: ay,
    };
  };

  // ---- Generator helpers (each `yield` returns dt in seconds) --------------
  function* wait(secs) {
    let t = 0;
    while (t < secs) t += yield;
  }

  function* waitUntil(cond, timeout = 8) {
    let t = 0;
    while (!cond()) {
      t += yield;
      if (t > timeout) return false;
    }
    return true;
  }

  /** Moves one step toward x. Returns true once arrived. */
  const stepToward = (elf, x, speed, dt) => {
    const dx = x - elf.x;
    if (Math.abs(dx) < 3) return true;
    elf.face(x);
    const step = Math.sign(dx) * speed * dt;
    elf.x = Math.abs(step) >= Math.abs(dx) ? x : elf.x + step;
    return false;
  };

  function* walkTo(elf, x, speed = 70, social = null) {
    const world = elf.world;
    const target = world.clampX(x, elf);
    const pace = speed * world.baseScale;
    elf.setAnim(speed > 120 ? "run" : "walk");
    let t = 0;
    while (true) {
      const dt = yield;
      t += dt;
      if (social && social.cancelled) break;
      if (stepToward(elf, target, pace, dt) || t > 14) break;
    }
    elf.setAnim("idle");
  }

  function* hop(elf, v = 520) {
    elf.jump(v);
    yield;
    while (elf.airborne) yield;
  }

  // ---- Elf ------------------------------------------------------------------
  class Elf {
    constructor(world, face, index) {
      this.world = world;
      this.name = face.name;
      this.index = index;
      this.tags = new Set(face.tags || []);
      const own = face.lines || {};
      this.persona = own[world.lang] || own.de || {};
      const facts = face.facts || {};
      this.facts = facts[world.lang] || facts.de || {};
      this.hasFacts = Object.keys(this.facts).length > 0;
      this.prop = face.prop || "";
      this.quoteProp = face.quoteProp || "";
      this.museWeight = face.museWeight ?? 1;
      this.trick = face.trick || ""; // favourite acrobatic move (team.js), a key of ACRO
      this.task = "";
      this.depth = (index % 4) / 3;
      this.x = 0;
      this.y = 0;
      this.vx = 0;
      this.vy = 0;
      this.spin = 0;
      this.facing = 1;
      this.anim = "idle";
      this.script = null;
      this.social = null;
      this.snow = 0;
      this.snowShown = -1;
      this.airborne = false;
      this.flung = false;
      this.dragging = false;
      this.sleeping = false;
      this.snoring = false; // the mouse is over the sleeping elf
      this.costume = null; // see setCostume()
      this.cooldown = rand(0.5, 2.5);
      this.walkPhase = Math.random() * 6;
      this.bowledAt = -10;
      this.lastTransform = "";

      const el = document.createElement("button");
      el.type = "button";
      el.className = "elf is-idle";
      el.setAttribute("aria-label", world.ui.elfLabel.replace("{name}", face.name));
      el.style.setProperty("--hat", HAT_COLORS[index % HAT_COLORS.length]);
      el.style.setProperty("--tunic", TUNIC_COLORS[(index * 3) % TUNIC_COLORS.length]);
      el.innerHTML = ELF_MARKUP;
      // Without a photo (missing file or not uploaded yet) the face shows the initial.
      el.querySelector(".elf__face").dataset.initial = Array.from(face.name)[0] || "";
      const img = el.querySelector("img");
      // Mood faces (team.js `moods`): web/<file name>/<mood>.jpg, preloaded so a swap doesn't flicker.
      // The happy one (else the neutral one) becomes the everyday face, so every swap stays
      // within one photo shoot; neutral is shown for a moment after a scene (scenes.js wrap).
      this.everyday = ["happy", "neutral"].find((m) => (face.moods || []).includes(m)) || "";
      this.img = img;
      this.moodSrc = {};
      this.mood = "";
      this.moodUntil = 0;
      this.moodHeld = false;
      if (face.file) {
        const folder = `./assets/images/faces/web/${face.file.replace(/\.[^.]+$/, "")}/`;
        const plainSrc = `./assets/images/faces/web/${face.file}`;
        // Mood photos are fetched once (keepPhoto) and decoded in advance; a mood counts as
        // available once its photo has loaded. The images are kept, so they stay decoded.
        this.moodImgs = [];
        (face.moods || []).forEach((mood) => {
          const src = `${folder}${mood}.jpg`;
          keepPhoto(src).then((url) => {
            const pre = new Image();
            pre.onload = () => (this.moodSrc[mood] = src);
            pre.src = url;
            this.moodImgs.push(pre);
          });
        });
        this.baseSrc = this.everyday ? `${folder}${this.everyday}.jpg` : plainSrc;
        this.photoRetries = 0;
        // A photo can fail while the server is busy (e.g. the chat model downloading from it).
        // A mood photo falls back to the everyday face; the everyday face shows the initial
        // for a moment and is tried again, and only after the last try the plain photo.
        img.addEventListener("error", () => {
          if (this.wantSrc !== this.baseSrc) return this.showFace(this.baseSrc);
          el.classList.add("elf--no-photo");
          const wait = PHOTO_RETRY_SECS[this.photoRetries++];
          if (wait !== undefined) {
            setTimeout(() => this.wantSrc === this.baseSrc && this.showFace(this.baseSrc, true), wait * 1000);
          } else if (this.baseSrc !== plainSrc) {
            this.baseSrc = plainSrc;
            this.photoRetries = 0;
            this.showFace(plainSrc);
          }
        });
        img.addEventListener("load", () => {
          el.classList.remove("elf--no-photo");
          if (this.wantSrc === this.baseSrc) this.photoRetries = 0;
        });
        this.showFace(this.baseSrc);
      } else {
        el.classList.add("elf--no-photo");
      }
      // Mouth lines for the talking head: "" = everyday face, otherwise per mood
      this.mouths = {};
      const crops = (window.FACE_CROPS || {})[face.file ? face.file.replace(/\.[^.]+$/, "") : ""];
      if (crops) {
        const everyday = this.everyday && crops.moods && crops.moods[this.everyday];
        const base = mouthOf(everyday || crops);
        if (base) this.mouths[""] = base;
        Object.entries(crops.moods || {}).forEach(([mood, crop]) => {
          const m = mouthOf(crop);
          if (m) this.mouths[mood] = m;
        });
      }
      this.jaw = 0;
      this.jawTarget = 0;
      this.jawTimer = 0;
      this.jawing = false;
      this.jawKey = "";
      this.topEl = el.querySelector(".elf__top");
      this.faceEl = el.querySelector(".elf__face");
      this.lidImg = el.querySelector(".elf__lid img");
      // A lid that failed to load is set again the next time the elf talks (updateJaw)
      this.lidImg.addEventListener("error", () => this.lidImg.removeAttribute("src"));
      this.el = el;
      this.spinEl = el.querySelector(".elf__spin");
      this.propEl = el.querySelector(".elf__prop");
      world.container.appendChild(el);
    }

    get scale() {
      return this.world.baseScale * (1 - this.depth * 0.2);
    }

    get groundY() {
      return this.world.groundY(this.depth);
    }

    get busy() {
      return Boolean(this.script) || this.airborne || this.dragging;
    }

    /** True if the elf is around and only doing something it can drop. */
    get available() {
      return (
        this.visible &&
        !this.dragging &&
        !this.airborne &&
        !this.sleeping &&
        (!this.script || (CHILL.has(this.task) && !this.social))
      );
    }

    has(tag) {
      return this.tags.has(tag);
    }

    /**
     * Something nothing else may interrupt: waiting in the water to be rescued,
     * answering the card's recipient, or acting in a scene.
     */
    get protected() {
      // "rescued": just set down by the boat or the NH90, saying thanks (no gift race)
      return this.task === "drowning" || this.task === "rescued" || this.task === "talk" || Boolean(this.social && this.social.kind === "scene");
    }

    /** A random personal line for `key` (from team.js), or null. */
    own(key, vars) {
      const list = this.persona[key];
      if (!Array.isArray(list) || !list.length) return null;
      const line = pick(list);
      return typeof line === "string" ? fill(line, vars) : line;
    }

    /**
     * Holds a prop: an emoji, a drawn prop by name ("streusel", "usb"), or null.
     */
    hold(prop) {
      const drawn = Boolean(prop) && /^[a-z]+$/.test(prop);
      this.propEl.textContent = prop && !drawn ? prop : "";
      this.propEl.className = `elf__prop${drawn ? ` elf__prop--${prop}` : ""}${prop ? " is-visible" : ""}`;
      this.el.classList.toggle("is-holding", Boolean(prop));
    }

    /** Headphones over the ears (the flood drill's elf who misses the warning). */
    setHeadphones(on) {
      this.headphones = on;
      this.el.classList.toggle("has-headphones", on);
    }

    /** Dresses the elf up ("santa": red coat, beard, boots; styles.css .elf--santa), or null for the elf's own clothes. */
    setCostume(name) {
      if (this.costume) this.el.classList.remove(`elf--${this.costume}`);
      this.costume = name;
      if (name) this.el.classList.add(`elf--${name}`);
    }

    setMask(on) {
      this.el.classList.toggle("has-mask", on);
    }

    /** Point in viewport coordinates at the centre of the face. */
    headPoint() {
      return { x: this.x, y: this.groundY - this.y - (ELF_H - 74) * this.scale };
    }

    /** Point in viewport coordinates at the front hand. */
    handPoint() {
      return {
        x: this.x + this.facing * 21 * this.scale,
        y: this.groundY - this.y - 49 * this.scale,
      };
    }

    setAnim(name) {
      if (name === this.anim) return;
      this.el.classList.remove(`is-${this.anim}`);
      this.el.classList.add(`is-${name}`);
      this.anim = name;
      // A held mood (dangling, holding the hat) lingers a moment after the animation ends.
      if (this.moodHeld) {
        this.moodHeld = false;
        this.moodUntil = this.world.time + 1;
      }
      const mood = ANIM_MOODS[name];
      if (mood) this.feel(mood[0], mood[1]);
    }

    /**
     * Shows a mood face for a while (only if this person has a photo for it).
     * A newer reaction replaces the current one.
     * @param {string} mood - e.g. "happy", "sad", "concerned"
     * @param {number} secs - how long; Infinity holds it until the animation changes
     * @returns {boolean} true if the face changed
     */
    feel(mood, secs = 2.5) {
      const src = this.moodSrc[mood];
      if (!src) return false;
      this.mood = mood;
      this.moodHeld = secs === Infinity;
      this.moodUntil = this.moodHeld ? Infinity : this.world.time + secs;
      this.el.dataset.mood = mood;
      this.showFace(src);
      return true;
    }

    /**
     * Shows a face photo (failed loads are handled in the constructor).
     * @param {string} src - photo URL
     * @param {boolean} again - load it again even if it is the current one (a retry)
     */
    showFace(src, again = false) {
      this.wantSrc = src;
      keepPhoto(src, again).then((url) => {
        if (this.wantSrc !== src) return; // another face was asked for meanwhile
        if (again || this.img.src !== url) this.img.src = url;
      });
    }

    /** Flaps the top of the head while a speech bubble of this elf is up. */
    updateJaw(dt) {
      const world = this.world;
      const mouth = this.mouths[this.mood || ""] || null;
      const talking =
        mouth && !world.reducedMotion && !this.sleeping && world.time < (this.talkUntil || 0) && !this.el.classList.contains("elf--no-photo");
      if (talking) {
        const key = `${this.mood}|${this.facing}|${this.img.src}`;
        if (!this.jawing || key !== this.jawKey) {
          this.jawing = true;
          this.jawKey = key;
          const shape = jawShape(mouth);
          this.faceEl.style.clipPath = shape.lower(this.facing);
          this.lidImg.parentElement.style.clipPath = shape.upper;
          if (this.lidImg.src !== this.img.src) this.lidImg.src = this.img.src;
          const hx = FACE_LEFT + (this.facing < 0 ? FACE_PX - shape.hingeX : shape.hingeX);
          this.topEl.style.transformOrigin = `${hx.toFixed(1)}px ${(FACE_TOP + shape.hingeY).toFixed(1)}px`;
          this.el.classList.add("is-jawing");
        }
        this.jawTimer -= dt;
        if (this.jawTimer <= 0) {
          this.jawTarget = this.jawTarget > 0 ? 0 : rand(0.55, 1);
          this.jawTimer = rand(0.07, 0.16);
        }
      } else {
        this.jawTarget = 0;
      }
      if (!this.jawing) return;
      this.jaw += (this.jawTarget - this.jaw) * Math.min(1, dt * 28);
      if (!talking && this.jaw < 0.03) {
        this.jawing = false;
        this.jaw = 0;
        this.el.classList.remove("is-jawing");
        this.faceEl.style.clipPath = "";
        this.topEl.style.transform = "";
        return;
      }
      this.topEl.style.transform = `rotate(${(-this.facing * JAW_DEG * this.jaw).toFixed(1)}deg)`;
    }

    calmDown() {
      this.mood = "";
      this.moodHeld = false;
      delete this.el.dataset.mood;
      if (this.baseSrc) this.showFace(this.baseSrc);
    }

    face(targetX) {
      if (Math.abs(targetX - this.x) < 1) return;
      const facing = targetX > this.x ? 1 : -1;
      if (facing !== this.facing) {
        this.facing = facing;
        this.el.classList.toggle("elf--left", facing < 0);
      }
    }

    /**
     * Shows a speech bubble (it rises slowly above the elf, then fades).
     * @param {string} text
     * @param {number} [secs]
     * @param {string} [name] - Optional bold speaker name
     * @param {boolean} [listen] - Let other elves react to what was said
     */
    say(text, secs = 2.2, name = "", listen = true) {
      if (!text) return;
      this.world.showBubble(this, text, secs, name);
      if (listen) this.world.hear(this, text);
    }

    /** Like say(), but called out loud: a bold bubble for lines the visitor should notice (e.g. the quiz call). */
    shout(text, secs = 2.2, name = "", listen = true) {
      this.shouting = true;
      try {
        this.say(text, secs, name, listen);
      } finally {
        this.shouting = false;
      }
    }

    /** Says a generic line; a personal version from team.js wins now and then. */
    line(key, secs, ownChance = 0.2) {
      const own = chance(ownChance) ? this.own(key) : null;
      this.say(own || pick(this.world.lines[key]), own ? Math.max(secs || 0, 2.8) : secs);
    }

    jump(v) {
      if (this.world.reducedMotion) return;
      this.airborne = true;
      this.vy = v * Math.sqrt(this.world.baseScale);
    }

    /** Starts a new script, replacing the current one. */
    run(script, task = "") {
      this.script = script;
      this.task = task;
      script.next();
    }

    /** Stops whatever the elf is doing (and cancels a shared activity). */
    stop() {
      if (this.social) this.social.cancelled = true;
      this.social = null;
      this.script = null;
      this.task = "";
      this.sleeping = false;
      this.hold(null);
      if (this.responding) this.setResponding(false);
      if (!this.flung) this.spin = 0; // stopped mid-somersault or handstand
      if (this.y > 0 && !this.airborne && !this.dragging) {
        this.airborne = true; // lifted for a move (or on top of a pyramid): drop back down
        this.vy = 0;
      }
      this.setAnim("idle");
    }

    /** Marks the elf as answering the card's recipient (glow, a step forward). */
    setResponding(on) {
      this.responding = on;
      this.el.classList.toggle("is-responding", on);
    }

    shakeOffSnow(count = 26) {
      if (this.snow < 0.12) {
        this.snow = 0;
        return;
      }
      const head = this.headPoint();
      this.world.snow.burst(head.x, head.y - 50 * this.scale, {
        count: Math.round(count * this.snow) + 6,
        speed: 240,
      });
      this.snow = 0;
    }

    update(dt) {
      const world = this.world;
      if (this.mood && world.time >= this.moodUntil) this.calmDown();
      this.updateJaw(dt);

      if (this.stumbling > 0) {
        // Tripped over a mushroom: the activity pauses for a moment, then carries on
        this.stumbling -= dt;
        if (this.stumbling <= 0 && !this.airborne) this.setAnim(this.stumbleResume || "idle");
      } else if (this.script) {
        const current = this.script;
        const step = current.next(dt);
        // (if the script started a new one on its last step, keep the new one)
        if (step.done && this.script === current) {
          this.script = null;
          this.task = "";
          this.social = null;
          this.sleeping = false;
          this.cooldown = Math.max(rand(0.4, 2.2), (this.speakingUntil || 0) - world.time);
          if (!this.airborne && !this.dragging) this.setAnim("idle");
        }
      }

      if (this.airborne && !this.dragging) {
        this.vy -= GRAVITY * dt;
        this.y += this.vy * dt;
        this.x += this.vx * dt;
        if (this.flung) this.spin += this.vx * dt * 0.6;
        const min = world.minX(this);
        const max = world.maxX(this);
        if (this.x < min || this.x > max) {
          this.x = clamp(this.x, min, max);
          this.vx = -this.vx * 0.55;
        }
        if (this.flung) world.checkBowling(this);
        if (this.y <= 0) {
          this.y = 0;
          if (this.flung && this.vy < -650) {
            this.vy = -this.vy * 0.35;
            this.vx *= 0.6;
            world.snow.burst(this.x, this.groundY, { count: 12, speed: 160 });
          } else {
            this.airborne = false;
            this.vx = 0;
            this.vy = 0;
            if (this.flung) {
              this.flung = false;
              this.spin = 0;
              this.el.classList.remove("is-flying");
              world.snow.burst(this.x, this.groundY, { count: 16, speed: 180 });
              this.run(dizzy(this));
              world.emit("fell", this);
            }
          }
        }
      }

      if (this.anim === "walk" || this.anim === "run" || this.anim === "conga") {
        this.walkPhase += dt * (this.anim === "run" ? 16 : 11);
      }

      // Look at the pointer when it comes close
      if (!this.script && !this.airborne && world.pointer) {
        const dx = world.pointer.x - this.x;
        if (Math.abs(dx) < 180 && Math.abs(world.pointer.y - this.groundY) < 260) this.face(world.pointer.x);
      }

      // Too much snow on the head? Shake it off.
      if (this.snow >= 1 && !this.dragging && !this.airborne && (!this.script || this.sleeping)) {
        const asleep = this.sleeping;
        this.stop();
        this.sleeping = asleep;
        this.run(shakeOff(this));
      }
    }

    render() {
      const s = this.scale * (this.responding ? 1.08 : 1); // answering elves step forward a little
      let bob = 0;
      if (!this.airborne && (this.anim === "walk" || this.anim === "run" || this.anim === "conga")) {
        bob = Math.abs(Math.sin(this.walkPhase)) * 5;
      }
      const left = this.x - ELF_W / 2;
      const top = this.groundY - this.y - bob - ELF_H;
      const transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
      if (transform !== this.lastTransform) {
        this.el.style.transform = transform;
        this.lastTransform = transform;
      }
      this.el.style.setProperty("--s", s.toFixed(3));
      this.spinEl.style.transform = this.spin ? `rotate(${this.spin.toFixed(1)}deg)` : "";
      const z = this.airborne || this.dragging ? 60 : this.responding ? 40 : 10 + Math.round((1 - this.depth) * 10);
      this.el.style.zIndex = String(z);
      const snow = Math.round(Math.min(1, this.snow) * 40) / 40;
      if (snow !== this.snowShown) {
        this.el.style.setProperty("--snow", String(snow));
        this.snowShown = snow;
      }
    }
  }

  // ---- Behaviours -----------------------------------------------------------
  function* wander(elf) {
    const w = elf.world;
    // Try a few spots and pick the one with the most elbow room
    let best = elf.x;
    let bestRoom = -1;
    for (let i = 0; i < 6; i++) {
      const x = w.clampX(elf.x + rand(80, 360) * w.baseScale * (chance(0.5) ? -1 : 1), elf);
      const room = Math.min(...w.elves.filter((e) => e !== elf).map((e) => Math.abs(e.x - x)), 9999);
      if (room > bestRoom) {
        bestRoom = room;
        best = x;
      }
    }
    yield* walkTo(elf, best, rand(55, 85));
    if (chance(0.4)) yield* lookAround(elf);
  }

  function* lookAround(elf) {
    elf.setAnim("idle");
    yield* wait(rand(0.6, 1.2));
    elf.face(elf.x - elf.facing * 10);
    yield* wait(rand(0.6, 1.2));
    elf.face(elf.x - elf.facing * 10);
    yield* wait(rand(0.3, 0.8));
  }

  // ---- Acrobatics (elf.spin turns the whole elf around .elf__spin, origin 50% 60%) ----
  /** Height to lift an elf turned by `deg`, so its hat or hands don't sink into the snow. */
  const liftFor = (elf, deg) => ((1 - Math.cos((deg * Math.PI) / 180)) / 2) * 0.2 * ELF_H * elf.scale;

  /** Turns the elf by `deg` (lifted to match), over `secs`. */
  function* turnTo(elf, from, to, secs) {
    let t = 0;
    while (t < secs) {
      t += yield;
      const deg = from + (to - from) * Math.min(1, t / secs);
      elf.spin = deg;
      elf.y = liftFor(elf, deg);
    }
  }

  /** Back on its feet: no turn, no lift. */
  const upright = (elf) => {
    elf.spin = 0;
    if (!elf.airborne) elf.y = 0;
  };

  function* finishMove(elf) {
    upright(elf);
    elf.setAnim("cheer");
    if (chance(0.6)) elf.line("acro", 1.4);
    yield* wait(0.7);
    elf.setAnim("idle");
  }

  /** A somersault in the air (dir 1 forwards, -1 backwards, relative to where it faces). */
  function* somersault(elf, dir = chance(0.7) ? 1 : -1) {
    elf.setAnim("dangle");
    yield* wait(0.15);
    elf.jump(640);
    const airtime = (2 * elf.vy) / GRAVITY || 0.6;
    let t = 0;
    yield;
    while (elf.airborne) {
      t += yield;
      elf.spin = dir * elf.facing * 360 * Math.min(1, t / (airtime * 0.9));
    }
    yield* finishMove(elf);
  }

  /** A cartwheel across the snow. */
  function* cartwheel(elf) {
    const w = elf.world;
    let dir = elf.facing;
    if (Math.abs(w.clampX(elf.x + dir * 150 * w.baseScale, elf) - elf.x) < 60 * w.baseScale) dir = -dir;
    elf.face(elf.x + dir * 10);
    const from = elf.x;
    const to = w.clampX(elf.x + dir * 150 * w.baseScale, elf);
    elf.setAnim("cheer"); // arms up, like hands reaching for the ground
    const secs = 0.95;
    let t = 0;
    while (t < secs) {
      t += yield;
      const k = Math.min(1, t / secs);
      const deg = dir * 360 * k;
      elf.x = from + (to - from) * k;
      elf.spin = deg;
      elf.y = liftFor(elf, deg);
    }
    yield* finishMove(elf);
  }

  /** A handstand, legs kicking, with a little wobble. */
  function* handstand(elf) {
    const side = elf.facing;
    elf.setAnim("handstand");
    yield* turnTo(elf, 0, 180 * side, 0.35);
    const hold = rand(1.6, 2.4);
    let t = 0;
    while (t < hold) {
      t += yield;
      elf.spin = 180 * side + Math.sin(t * 7) * 5;
    }
    yield* turnTo(elf, 180 * side, 360 * side, 0.35);
    yield* finishMove(elf);
  }

  /** Breakdance: spinning on its head. */
  function* headSpin(elf) {
    const side = elf.facing;
    elf.setAnim("dangle");
    yield* turnTo(elf, 0, 180 * side, 0.35);
    elf.setAnim("headspin");
    yield* wait(rand(1.5, 2.5));
    elf.setAnim("dangle");
    yield* turnTo(elf, 180 * side, 0, 0.35);
    yield* finishMove(elf);
  }

  const ACRO = { somersault, cartwheel, handstand, headspin: headSpin };

  // ---- Pyramid: two elves side by side, a third climbs on their shoulders ----
  /** The first base elf runs the whole pyramid; the others follow pyramidMember(). */
  function* pyramidLeader(elf, social) {
    const w = elf.world;
    const [a, b, top] = social.members;
    const s = w.baseScale;
    const middle = (a.x + b.x + top.x) / 3; // meet halfway, so nobody walks across the whole screen
    const x0 = w.clampX(clamp(middle, w.width * 0.15, w.width * 0.85), elf);
    const spots = [w.clampX(x0 - 30 * a.scale, a), w.clampX(x0 + 30 * b.scale, b)];
    const centre = (spots[0] + spots[1]) / 2;
    const side = top.x < centre ? -1 : 1;
    const climbFrom = w.clampX(centre + side * 75 * s, top);
    elf.line("pyramidCall", 2);
    let t = 0;
    for (;;) {
      const dt = yield;
      t += dt;
      if (t > 12) social.cancelled = true; // couldn't get together: release the other two
      if (social.cancelled) return;
      const done = [
        stepToward(a, spots[0], 110 * s, dt),
        stepToward(b, spots[1], 110 * s, dt),
        stepToward(top, climbFrom, 120 * s, dt),
      ];
      [a, b, top].forEach((e, i) => e.setAnim(done[i] ? "idle" : "walk"));
      if (done.every(Boolean)) break;
    }
    a.face(b.x);
    b.face(a.x);
    top.face(centre);
    yield* wait(0.4);
    // Up it goes: a jump towards the middle, landing on the shoulders
    const shoulders = Math.max(a.groundY, b.groundY) - 0.62 * ELF_H * Math.min(a.scale, b.scale);
    const standY = top.groundY - shoulders;
    top.setAnim("dangle");
    top.jump(760);
    t = 0;
    for (;;) {
      const dt = yield;
      t += dt;
      if (social.cancelled) return;
      top.x += (centre - top.x) * Math.min(1, dt * 7);
      top.vx = 0;
      if ((top.vy < 0 && top.y <= standY) || !top.airborne || t > 1.5) break;
    }
    top.airborne = false;
    top.vy = 0;
    top.x = centre;
    top.y = standY;
    [a, b, top].forEach((e) => e.setAnim("cheer"));
    top.line("pyramidTop", 2.2);
    w.later(0.9, () => !social.cancelled && pick([a, b]).line("pyramidBase", 1.8));
    t = 0;
    while (t < 2.6) {
      t += yield;
      if (social.cancelled) return;
      top.x = centre + Math.sin(t * 5) * 1.5; // a little wobble on top
    }
    social.done = true;
    [a, b].forEach((e) => e.setAnim("idle"));
    yield* wait(0.6);
  }

  function* pyramidMember(elf, social) {
    while (!social.done && !social.cancelled) yield;
    if (!(elf.y > 0) || elf.airborne || elf.dragging) return;
    // the one on top comes down: a little flip when it's over, a tumble when someone pulled out
    const side = elf.facing;
    elf.airborne = true;
    if (social.cancelled) {
      elf.vy = 0;
      elf.setAnim("hit");
      elf.line("pyramidFall", 1.4);
    } else {
      elf.vy = 420 * Math.sqrt(elf.world.baseScale);
      elf.vx = side * 140 * elf.world.baseScale;
      elf.setAnim("dangle");
    }
    let t = 0;
    while (elf.airborne) {
      t += yield;
      if (!social.cancelled) elf.spin = side * Math.min(360, t * 720);
    }
    elf.spin = 0;
    elf.vx = 0;
    elf.setAnim("cheer");
    yield* wait(0.6);
  }

  function* dance(elf) {
    const w = elf.world;
    elf.setAnim("dance");
    const length = rand(2.5, 4.5);
    let t = 0;
    let nextNote = 0.3;
    while (t < length) {
      const dt = yield;
      t += dt;
      nextNote -= dt;
      if (nextNote <= 0 && w.isMusicOn()) {
        const head = elf.headPoint();
        w.floater(head.x, head.y - 70 * elf.scale, pick(["🎵", "🎶", "✨"]));
        nextNote = rand(0.6, 1.1);
      }
    }
    elf.setAnim("cheer");
    yield* hop(elf, 480);
    elf.setAnim("idle");
  }

  function* nap(elf) {
    const w = elf.world;
    elf.sleeping = true;
    elf.setAnim("sleep");
    const length = rand(6, 11);
    let t = 0;
    let nextZ = 0.4;
    while (t < length) {
      const dt = yield;
      t += dt;
      nextZ -= dt;
      if (nextZ <= 0) {
        // The mouse over a sleeper makes it snore louder
        const head = elf.headPoint();
        if (elf.snoring) w.floater(head.x + 18 * elf.scale, head.y - 40 * elf.scale, "Z", "floater--z floater--zz");
        else w.floater(head.x + 18 * elf.scale, head.y - 40 * elf.scale, "z", "floater--z");
        nextZ = elf.snoring ? 0.4 : 1.1;
      }
    }
    elf.sleeping = false;
    elf.setAnim("idle");
    if (elf.snow > 0.35) {
      yield* shakeOff(elf);
    } else {
      yield* hop(elf, 300);
      elf.line("wake");
      yield* wait(1);
    }
  }

  /** Woken up by a click: grumbles, and half the time goes back to sleep. */
  // Animations that show a mood face: [mood, seconds] (Infinity = while it lasts).
  const ANIM_MOODS = {
    cheer: ["happy", 2.4],
    dance: ["happy", 3],
    hit: ["sad", 2.4],
    dizzy: ["concerned", 2.6],
    shiver: ["concerned", 2],
    dangle: ["concerned", Infinity],
    holdhat: ["concerned", Infinity],
  };

  function* grumpyWake(elf) {
    const w = elf.world;
    elf.snoring = false;
    const head = elf.headPoint();
    w.floater(head.x + 14 * elf.scale, head.y - 58 * elf.scale, "💢", "floater--big");
    elf.line("grumpy", 2.4);
    elf.setAnim("shiver");
    yield* hop(elf, 260);
    elf.setAnim("idle");
    yield* wait(1.4);
    if (chance(0.5)) yield* nap(elf);
  }

  function* shakeOff(elf) {
    const wasAsleep = elf.sleeping;
    elf.sleeping = false;
    if (wasAsleep) yield* hop(elf, 360);
    elf.setAnim("shiver");
    yield* wait(0.35);
    elf.shakeOffSnow(34);
    elf.line("brrr", 1.6);
    yield* wait(0.6);
    elf.setAnim("idle");
  }

  function* dizzy(elf) {
    elf.setAnim("dizzy");
    yield* wait(2.2);
    elf.line("dizzy", 1.8);
    elf.setAnim("idle");
    yield* wait(0.8);
  }

  function* bowled(elf, direction) {
    elf.setAnim("hit");
    elf.vx = direction * 260;
    elf.jump(380);
    elf.line("bowled", 1.6);
    yield;
    while (elf.airborne) yield;
    elf.vx = 0;
    yield* wait(0.6);
  }

  /** What a tapped elf says: in a costume mostly a line for it (shared `santaTap`), else a personal or general one. */
  const tapLine = (elf) =>
    (elf.costume && chance(0.7) && elf.world.sharedLine(`${elf.costume}Tap`)) ||
    (chance(0.3) && elf.own("tap")) ||
    pick(elf.world.phrases);

  function* poked(elf) {
    const w = elf.world;
    elf.shakeOffSnow();
    elf.setAnim("cheer");
    elf.say(tapLine(elf), 3.2, elf.name);
    yield* hop(elf, 560);
    elf.setAnim("wave");
    yield* wait(1.4);
  }

  function* sidestep(elf, other) {
    const w = elf.world;
    const dir = elf.x === other.x ? (chance(0.5) ? -1 : 1) : Math.sign(elf.x - other.x);
    let target = elf.x + dir * rand(55, 90) * w.baseScale;
    if (w.clampX(target, elf) !== target) target = elf.x - dir * rand(55, 90) * w.baseScale;
    yield* walkTo(elf, target, 60);
  }

  function* greet(elf) {
    elf.setAnim("wave");
    yield* wait(1.2);
  }

  /** Two elves walk toward each other. Returns false if the meeting fails. */
  function* meetUp(elf, partner, social, gap) {
    const side = elf.x <= partner.x ? -1 : 1;
    yield* walkTo(elf, social.meetX + side * gap * elf.world.baseScale * 0.5, 85, social);
    if (social.cancelled) return false;
    elf.face(partner.x);
    social.ready.add(elf);
    const ok = yield* waitUntil(() => social.ready.size >= social.members.length || social.cancelled, 9);
    return ok && !social.cancelled;
  }

  function* chat(elf, partner, social) {
    if (!(yield* meetUp(elf, partner, social, 110))) return;
    const first = social.members[0] === elf;
    const lines = social.lines;
    for (let round = 0; round < 2; round++) {
      if (social.cancelled) return;
      const [a, b] = lines[round % lines.length];
      if (first) {
        elf.setAnim("talk");
        elf.say(a, 1.6);
        yield* wait(1.8);
        elf.setAnim("idle");
        yield* wait(1.8);
      } else {
        yield* wait(1.8);
        elf.setAnim("talk");
        elf.say(b, 1.6);
        yield* wait(1.8);
        elf.setAnim("idle");
      }
    }
    elf.setAnim("cheer");
    yield* wait(0.6);
  }

  /** Two specific elves act out their own dialogue (team.js `pairs`). */
  function* dialogue(elf, partner, social) {
    if (!(yield* meetUp(elf, partner, social, 120))) return;
    for (const line of social.dialogue) {
      if (social.cancelled) return;
      const secs = clamp(1.6 + line.text.length * 0.05, 2.2, 4.6);
      if (line.who === elf.name) {
        elf.face(partner.x);
        if (line.prop) elf.hold(line.prop);
        elf.setAnim("talk");
        elf.say(line.text, secs);
        yield* wait(secs + 0.3);
        elf.hold(null);
        elf.setAnim("idle");
      } else {
        yield* wait(secs + 0.3);
      }
    }
    elf.setAnim("cheer");
    yield* wait(0.8);
  }

  function* highFive(elf, partner, social) {
    if (!(yield* meetUp(elf, partner, social, 64))) return;
    yield* wait(0.2);
    elf.setAnim("cheer");
    elf.jump(560);
    yield* wait(0.22);
    if (social.members[0] === elf) {
      const w = elf.world;
      const mid = (elf.x + partner.x) / 2;
      const y = Math.min(elf.headPoint().y, partner.headPoint().y) - 60 * elf.scale;
      w.floater(mid, y, "✋✨", "floater--big");
      w.snow.burst(mid, y + 20, { count: 18, speed: 200 });
      elf.line("highFive", 1.6);
    }
    yield;
    while (elf.airborne) yield;
    yield* wait(0.5);
  }

  function* throwAt(elf, target, round) {
    const w = elf.world;
    const want = rand(170, 300) * w.baseScale;
    const dx = target.x - elf.x;
    if (Math.abs(dx) < want * 0.7) {
      yield* walkTo(elf, target.x - Math.sign(dx || 1) * want, 120);
    }
    elf.face(target.x);
    elf.setAnim("crouch");
    yield* wait(0.55);
    if (round === 0 && chance(0.6)) elf.line("ready", 1.2, 0.3);
    elf.face(target.x);
    elf.setAnim("throw");
    yield* wait(0.18);
    // Once in a while a snowball goes the other way: right at the visitor's screen
    if (round === 0 && chance(0.05)) w.throwAtScreen(elf);
    else w.throwSnowball(elf, target, round);
    yield* wait(0.5);
    elf.setAnim("idle");
  }

  function* snowballFight(elf, target) {
    yield* throwAt(elf, target, 0);
  }

  function* hitBySnowball(elf, thrower, round) {
    elf.setAnim("hit");
    elf.line("hit", 1.4);
    yield* wait(0.8);
    if (round < 3 && chance(0.7) && !thrower.dragging) {
      yield* throwAt(elf, thrower, round + 1);
    } else {
      elf.setAnim("cheer");
      yield* wait(0.8);
    }
  }

  function* chaser(elf, runner, social) {
    const w = elf.world;
    elf.line("tag", 1.4);
    yield* wait(0.5);
    elf.setAnim("run");
    let t = 0;
    while (!social.cancelled) {
      const dt = yield;
      t += dt;
      stepToward(elf, runner.x, 190 * w.baseScale, dt);
      if (Math.abs(runner.x - elf.x) < 34 * elf.scale) {
        social.caught = true;
        break;
      }
      if (t > 6) {
        social.gaveUp = true;
        break;
      }
    }
    elf.setAnim("idle");
    if (social.caught) {
      elf.setAnim("cheer");
      elf.line("caught", 1.6);
      yield* hop(elf, 460);
    } else if (social.gaveUp) {
      elf.line("tired", 1.6);
      elf.setAnim("idle");
      yield* wait(1.2);
    }
  }

  function* runner(elf, chaserElf, social) {
    const w = elf.world;
    yield* wait(0.5);
    elf.setAnim("run");
    let goal = chaserElf.x < elf.x ? w.maxX(elf) : w.minX(elf);
    while (!social.cancelled && !social.caught && !social.gaveUp) {
      const dt = yield;
      if (stepToward(elf, goal, 170 * w.baseScale, dt)) {
        // Cornered: dash past the chaser
        goal = goal > w.width / 2 ? w.minX(elf) : w.maxX(elf);
      }
    }
    if (social.caught) {
      elf.setAnim("hit");
      elf.line("tagged", 1.6);
      yield* wait(1);
    } else {
      elf.setAnim("cheer");
      elf.line("laugh", 1.4);
      yield* wait(1);
    }
  }

  function* buildSnowman(elf, partner, social) {
    const w = elf.world;
    const lead = social.members[0] === elf;
    const offset = (lead ? -1 : 1) * 58 * w.baseScale;
    yield* walkTo(elf, social.spot + offset, 90, social);
    if (social.cancelled) return;
    elf.face(social.spot);
    social.ready.add(elf);
    if (!(yield* waitUntil(() => social.ready.size >= 2 || social.cancelled, 9))) return;
    if (social.cancelled) return;
    if (lead) social.snowman = w.createSnowman(social.spot, elf.depth);
    elf.setAnim("work");
    if (lead) {
      for (let stage = 1; stage <= 4; stage++) {
        yield* wait(1.5);
        if (social.cancelled) return;
        social.snowman.setStage(stage);
      }
      social.done = true;
    } else {
      yield* waitUntil(() => social.done || social.cancelled, 12);
      if (social.cancelled) return;
    }
    elf.setAnim("cheer");
    if (lead) elf.line("snowmanDone", 2);
    yield* hop(elf, 520);
    yield* wait(0.8);
  }

  /** Leads the polonaise: across the snow, or along `social.path` ({x, depth} points) if drawn. */
  function* congaLeader(elf, social) {
    const w = elf.world;
    w.conga = social;
    elf.line("conga", 2);
    let legs = [w.minX(elf) + 40, w.maxX(elf) - 40, w.width / 2].map((x) => ({ x, depth: elf.depth }));
    if (elf.x > w.width / 2) legs.reverse();
    if (social.path) legs = social.path;
    let nextNote = 0;
    for (const leg of legs) {
      elf.setAnim("conga");
      const target = w.clampX(leg.x, elf);
      while (!social.cancelled) {
        const dt = yield;
        nextNote -= dt;
        if (nextNote <= 0) {
          const head = elf.headPoint();
          w.floater(head.x, head.y - 70 * elf.scale, pick(["🎵", "🎶"]));
          nextNote = 0.8;
        }
        elf.depth += (leg.depth - elf.depth) * Math.min(1, dt * 5);
        if (stepToward(elf, target, 95 * w.baseScale, dt)) break;
      }
      if (social.cancelled) break;
    }
    social.done = true;
    w.conga = null;
    elf.setAnim("cheer");
    yield* hop(elf, 520);
  }

  function* congaFollower(elf, social, delay) {
    const w = elf.world;
    elf.setAnim("conga");
    let still = 0; // how long the follower has stood at its spot
    while (!social.done && !social.cancelled) {
      const dt = yield;
      const x = w.trailAt(w.time - delay);
      if (x === null) continue;
      if (social.path) elf.depth += (w.trailAt(w.time - delay, "depth") - elf.depth) * Math.min(1, dt * 5);
      // Catching up every other frame must not flip the animation each time
      // (that restarts it and looks like shivering): dance only after standing still a while.
      still = stepToward(elf, x, 230 * w.baseScale, dt) ? still + dt : 0;
      elf.setAnim(still > 0.6 ? "dance" : "conga");
    }
    w.conga = null;
    elf.setAnim("cheer");
    yield* wait(rand(0, 0.3));
    yield* hop(elf, 480);
  }

  function* waveAtSanta(elf, sleigh, talk) {
    yield* wait(rand(0, 0.5));
    elf.setAnim("wave");
    if (talk) elf.line("santa", 2.4);
    while (!sleigh.gone) {
      yield;
      elf.face(sleigh.x);
    }
    elf.setAnim("idle");
  }

  function* raceForGift(elf, other, social) {
    const w = elf.world;
    const gift = social.gift;
    yield* wait(rand(0, 0.25));
    elf.setAnim("run");
    let t = 0;
    while (!social.cancelled && !gift.carrier && !gift.removed) {
      const dt = yield;
      t += dt;
      stepToward(elf, gift.x, rand(150, 210) * w.baseScale, dt);
      if (Math.abs(gift.x - elf.x) < 16 * elf.scale) {
        gift.carrier = elf;
        social.winner = elf;
      }
      if (t > 10) return;
    }
    elf.setAnim("idle");
    if (social.cancelled || gift.removed) return;

    if (social.winner === elf && gift.item && gift.item.food) {
      // Something to eat: the winner eats it on the spot
      elf.setAnim("cheer");
      elf.line("eat", 1.8);
      yield* wait(0.9);
      w.removeGift(gift);
      yield* hop(elf, 380);
      return;
    }
    if (social.winner === elf) {
      elf.setAnim("cheer");
      elf.line("gotGift", 1.6);
      if (chance(0.5)) yield* somersault(elf, 1);
      else yield* hop(elf, 500);
      const receiver = other && !other.dragging && !other.airborne ? other : null;
      if (receiver) {
        yield* wait(0.6);
        const side = receiver.x > elf.x ? -1 : 1;
        yield* walkTo(elf, receiver.x + side * 60 * w.baseScale, 80, social);
        if (social.cancelled || gift.removed) return;
        elf.face(receiver.x);
        elf.line("giveGift", 1.8);
        yield* wait(0.8);
        gift.carrier = receiver;
        social.handed = true;
        elf.setAnim("wave");
        yield* wait(1.6);
      } else {
        yield* wait(0.6);
        yield* openGift(elf, gift);
      }
    } else {
      elf.setAnim("hit");
      elf.line("lostGift", 1.6);
      yield* wait(0.8);
      elf.setAnim("idle");
      const ok = yield* waitUntil(() => social.handed || social.cancelled || gift.removed, 12);
      if (!ok || social.cancelled || gift.removed) return;
      if (social.winner) elf.face(social.winner.x);
      elf.setAnim("cheer");
      elf.line("thanks", 1.8);
      yield* hop(elf, 520);
      const heart = elf.headPoint();
      w.floater(heart.x, heart.y - 60 * elf.scale, "❤️", "floater--big");
      yield* wait(1);
      yield* openGift(elf, gift);
    }
  }

  function* openGift(elf, gift) {
    const w = elf.world;
    elf.setAnim("work");
    yield* wait(0.8);
    const p = elf.handPoint();
    w.removeGift(gift);
    w.snow.burst(p.x, p.y, { count: 20, speed: 220 });
    elf.setAnim("cheer");
    elf.line("items", 2.6);
    yield* hop(elf, 420);
    yield* wait(1.2);
  }

  // ---- Props ----------------------------------------------------------------
  /** A snowman built in stages; melts after a while. */
  class Snowman {
    constructor(world, x, depth) {
      this.world = world;
      this.x = x;
      this.depth = depth;
      this.stage = 0;
      this.age = 0;
      this.melting = false;
      this.removed = false;
      const el = document.createElement("div");
      el.className = "snowman";
      el.innerHTML = `<span class="snowman__inner">
        <span class="snowman__ball snowman__ball--1"></span>
        <span class="snowman__ball snowman__ball--2"><i class="snowman__button"></i><i class="snowman__button"></i></span>
        <span class="snowman__ball snowman__ball--3"><i class="snowman__eye"></i><i class="snowman__eye"></i><i class="snowman__nose"></i></span>
        <span class="snowman__hat"></span>
        <span class="snowman__scarf"></span></span>`;
      this.el = el;
      world.container.appendChild(el);
    }

    setStage(stage) {
      this.stage = stage;
      this.el.classList.add(`stage-${stage}`);
      const s = this.world.baseScale;
      this.world.snow.burst(this.x, this.world.groundY(this.depth) - 30 * s * stage, {
        count: 10,
        speed: 140,
      });
    }

    update(dt) {
      this.age += dt;
      if (!this.melting && this.age > 55) {
        this.melting = true;
        this.world.emit("snowmanMelting", this);
        this.el.classList.add("is-melting");
        setTimeout(() => {
          this.removed = true;
          this.el.remove();
        }, 4200);
      }
    }

    render() {
      const s = this.world.baseScale * (1 - this.depth * 0.2);
      const y = this.world.groundY(this.depth);
      this.el.style.transform = `translate3d(${(this.x - 50).toFixed(1)}px, ${(y - 150).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
      this.el.style.zIndex = String(9 + Math.round((1 - this.depth) * 10));
    }
  }

  // ---- World ----------------------------------------------------------------
  class World {
    constructor({ container, faces, pairs, dialogues, ui, phrases, lang, teamLines, snow, isMusicOn, reducedMotion, recipient = "" }) {
      this.container = container;
      this.lang = lang;
      this.shared = teamLines || {};
      this.tickers = [];
      this.topicAt = {};
      this.sceneAt = {};
      this.ui = ui;
      this.phrases = phrases;
      this.lines = LINES[lang] || LINES.de;
      this.snow = snow;
      this.isMusicOn = isMusicOn;
      this.reducedMotion = reducedMotion;
      this.time = 0;
      this.pointer = null;
      this.projectiles = [];
      this.gifts = [];
      this.snowman = null;
      this.conga = null;
      this.trail = [];
      this.sleigh = null;
      this.nextSleigh = rand(16, 22);
      this.nextScene = rand(35, 45);
      this.bubbles = [];
      this.splats = [];
      this.frost = 0; // how white the screen is from snowballs (0–0.5)
      this.frostShown = -1;
      this.frameSkip = 1; // 2 = update and draw every other frame (slow devices)
      this.mushrooms = []; // mushrooms on the ground (scenes.js); running elves trip over them
      // André's mushroom quiz (scenes.js): points per name for this visit, the round running now
      this.quiz = { scores: new Map(), rounds: 0, at: -1e9, active: null, board: null, boardDue: false };
      this.recipient = recipient; // the visitor's name from the link, if any
      this.autoScenes = true;
      this.first = []; // favourite scenes from the link, still to be played before all others (scenes.js)
      this.activeStories = [];
      this.sayListeners = []; // functions(elf, text) called for everything said out loud
      this.bubbleStyles = []; // functions(elf, text) → extra bubble class or "" (e.g. AI lines, talk.js)
      this.recentLines = []; // last things said out loud: {name, text, x, time}
      this.surfaces = []; // extra snow-catching surfaces (functions returning a catcher)
      this.stories = 0;
      this.running = false;
      this.resize();
      this.elves = shuffle(faces).map((face, i) => new Elf(this, face, i));

      // Dialogue templates for any two elves with facts (dialogues.js)
      this.templates = (dialogues && dialogues.templates) || [];
      this.grammar = (dialogues && dialogues.grammar) || {};
      this.recentTemplates = [];
      this.usedDialogues = new Map();

      // Dialogues for specific pairs of elves (several per pair are fine)
      this.dialogues = new Map();
      for (const pair of pairs || []) {
        const lines = pair[lang] || pair.de;
        if (!Array.isArray(pair.names) || pair.names.length !== 2 || !Array.isArray(lines)) continue;
        const parsed = lines.map(parseLine).filter(Boolean);
        if (!parsed.length) continue;
        const key = pairKey(...pair.names);
        if (!this.dialogues.has(key)) this.dialogues.set(key, []);
        this.dialogues.get(key).push(parsed);
      }
      this.elves.forEach((elf) => this.bindPointer(elf));

      window.addEventListener("resize", () => this.resize());
      window.addEventListener(
        "pointermove",
        (e) => {
          this.pointer = { x: e.clientX, y: e.clientY };
        },
        { passive: true }
      );
      snow.setCatchers(() => this.catchers());
      this.bindFloor();
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.baseScale = this.width < 600 ? 0.56 : this.width < 1000 ? 0.72 : 0.86;
      if (this.height < 560) this.baseScale *= 0.85;
    }

    groundY(depth) {
      return this.height - 6 - depth * 30 * this.baseScale;
    }

    minX(elf) {
      return (ELF_W / 2) * elf.scale + 6;
    }

    maxX(elf) {
      return this.width - (ELF_W / 2) * elf.scale - 6;
    }

    clampX(x, elf) {
      const v = clamp(x, this.minX(elf), this.maxX(elf));
      return elf ? this.dryX(v, elf) : v;
    }

    /** A running elf that reaches a mushroom in its own row stumbles over it. */
    checkMushrooms(elf) {
      if (!this.mushrooms.length || elf.anim !== "run" || elf.airborne || elf.dragging || elf.stumbling > 0) return;
      if (this.time - (elf.trippedAt ?? -1e9) < 2.5) return;
      const m = this.mushrooms.find(
        (m) => !m.gone && Math.abs(m.depth - elf.depth) < 0.17 && Math.abs(m.x - elf.x) < 14 * elf.scale
      );
      if (!m) return;
      elf.trippedAt = this.time;
      elf.stumbling = 0.75;
      elf.stumbleResume = elf.anim;
      elf.setAnim("hit");
      elf.vx = elf.facing * 150;
      elf.jump(320);
      elf.line("trip", 1.8, 0.4);
      m.wobble();
      this.snow.burst(m.x, this.groundY(m.depth) - 8, { count: 8, speed: 110 });
    }

    // ---- Floor clicks ----
    bindFloor() {
      document.addEventListener("click", (e) => {
        if (!this.running || this.reducedMotion) return;
        if (e.target.closest(".elf, button, a, input, textarea, select, .card, .talk, .admin, .intro, .sleigh")) return;
        const ground = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ground")) || 120;
        if (e.clientY < this.height - ground) return;
        const depth = clamp((this.height - 6 - e.clientY) / (30 * this.baseScale), 0, 1);
        this.emit("floorClick", e.clientX, depth, e.clientY);
      });
    }

    // ---- Flood water: nobody walks in unless they are going to be rescued ----
    /** Sets the flooded stretch {left, x1, x2} during a flood drill, or null. */
    setWater(zone) {
      this.water = zone;
      if (!zone) this.elves.forEach((e) => (e.wetOk = false));
    }

    inWater(x) {
      return Boolean(this.water) && x > this.water.x1 && x < this.water.x2;
    }

    /** Moves a walking target out of the water (unless the elf is allowed in). */
    dryX(x, elf) {
      if (!this.inWater(x) || elf.wetOk) return x;
      return this.water.left ? this.water.x2 + 4 : this.water.x1 - 4;
    }

    /** Snow-catching surfaces: the top of every elf's hat (incl. snow already there). */
    catchers() {
      const list = [];
      for (const elf of this.elves) {
        if (elf.airborne || elf.dragging || !elf.visible) continue;
        const s = elf.scale;
        const crestX = elf.x + (elf.facing > 0 ? 9 : -9) * s;
        const half = (16 + elf.snow * 10) * s;
        list.push({
          x1: crestX - half,
          x2: crestX + half,
          y: elf.groundY - elf.y - (ELF_H - 8) * s - Math.min(1, elf.snow) * 20 * s,
          onCatch: (r) => {
            elf.snow = Math.min(1.05, elf.snow + r * (elf.sleeping ? 0.05 : 0.026));
          },
        });
      }
      for (const surface of this.surfaces) {
        const c = surface();
        if (c) list.push(c);
      }
      return list;
    }

    // ---- Personal scenes: listening, hooks, per-frame helpers ----
    /** Everything said out loud passes through here, so other elves can react. */
    hear(speaker, text) {
      if (!this.running || this.reducedMotion) return;
      for (const topic of registry.topics) {
        if (!topic.pattern.test(text)) continue;
        if (this.time - (this.topicAt[topic.name] ?? -1e9) < topic.cooldown) continue;
        this.topicAt[topic.name] = this.time;
        topic.react(this, speaker, text);
      }
    }

    emit(name, ...args) {
      if (!this.running || this.reducedMotion) return;
      const hook = registry.hooks[name];
      if (hook) hook(this, ...args);
    }

    /** Calls fn(dt) every frame until it returns false. */
    every(fn) {
      this.tickers.push(fn);
    }

    later(secs, fn) {
      let t = 0;
      this.every((dt) => {
        t += dt;
        if (t < secs) return true;
        fn();
        return false;
      });
    }

    /** Runs a generator (a scene with several elves) until it finishes. */
    story(gen, name = "") {
      this.stories = (this.stories || 0) + 1;
      const entry = { name, since: this.time };
      this.activeStories.push(entry); // what is going on right now (for the AI elves' context)
      gen.next();
      this.every((dt) => {
        if (!gen.next(dt).done) return true;
        this.stories -= 1;
        this.activeStories = this.activeStories.filter((s) => s !== entry);
        return false;
      });
    }

    /** One random shared scene line (team.js `shared`). */
    sharedLine(key, vars) {
      const list = this.shared[key];
      return Array.isArray(list) && list.length ? fill(pick(list), vars) : "";
    }

    // ---- Speech bubbles ----
    /** Adds a bubble; the speaker's previous bubble floats away. */
    showBubble(elf, text, secs, name) {
      this.recentLines.push({ name: elf.name, text, x: elf.x, time: this.time });
      if (this.recentLines.length > 12) this.recentLines.shift();
      for (const listen of this.sayListeners) listen(elf, text); // e.g. AI elves overhearing (talk.js)
      for (const b of this.bubbles) {
        if (b.elf === elf && b.age < b.speak) b.speak = b.age; // drift off now
      }
      const el = document.createElement("div");
      const extra = this.bubbleStyles.map((style) => style(elf, text)).filter(Boolean);
      el.className = ["bubble", text.length > 70 && "bubble--long", elf.responding && "bubble--reply", elf.shouting && "bubble--shout", ...extra].filter(Boolean).join(" ");
      el.setAttribute("aria-hidden", "true");
      if (name) {
        const strong = document.createElement("strong");
        strong.textContent = `${name}: `;
        el.appendChild(strong);
      }
      el.appendChild(document.createTextNode(text));
      this.container.appendChild(el);
      const speak = Math.max(secs || 0, readingTime(text));
      elf.speakingUntil = this.time + speak; // next activity waits, so the bubble can be read
      elf.talkUntil = this.time + clamp(text.length * 0.065, 0.6, speak); // the mouth moves about as long as saying it takes
      this.bubbles.push({ el, elf, age: 0, speak, w: el.offsetWidth, h: el.offsetHeight, bottom: null });
    }

    /**
     * Bubbles rise slowly while the elf speaks, then drift higher and fade
     * for a few more seconds. Newer bubbles sit lowest, right above the
     * speaker; an older bubble that would overlap one is pushed above it.
     */
    updateBubbles(dt) {
      const placed = [];
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        const elf = b.elf;
        b.age += dt;
        const drift = b.age - b.speak; // > 0 once the elf has finished saying it
        if (drift >= BUBBLE_DRIFT || !elf.visible) {
          b.el.remove();
          this.bubbles.splice(i, 1);
          continue;
        }
        const head = elf.groundY - elf.y - ELF_H * elf.scale - 4;
        let rise = 0;
        if (!this.reducedMotion) {
          rise = b.age * 11;
          if (drift > 0) rise += drift * 12 + drift * drift * 3;
        }
        let bottom = head - rise;
        const left = clamp(elf.x - b.w / 2, 6, this.width - b.w - 6);
        for (let pass = 0; pass < 4; pass++) {
          let moved = false;
          for (const p of placed) {
            const overlaps =
              left < p.right + 6 && left + b.w > p.left - 6 && bottom > p.top - 5 && bottom - b.h < p.bottom + 5;
            if (overlaps) {
              bottom = p.top - 5;
              moved = true;
            }
          }
          if (!moved) break;
        }
        // Glide toward the target (no jumps when a bubble gets pushed up)
        b.bottom = b.bottom === null ? bottom : b.bottom + (bottom - b.bottom) * Math.min(1, dt * 9);
        // Fades slowly at first, then faster (still readable while drifting up)
        const fadeOut = drift > 0 ? 0.9 * (1 - (drift / BUBBLE_DRIFT) ** 2) : 1;
        const fade = Math.min(b.age / 0.15, fadeOut);
        const pop = this.reducedMotion ? 1 : 0.7 + 0.3 * Math.min(1, b.age / 0.18);
        const tail = clamp(elf.x - left, 14, b.w - 14);
        b.el.style.transform = `translate3d(${left.toFixed(1)}px, ${(b.bottom - b.h).toFixed(1)}px, 0) scale(${pop.toFixed(3)})`;
        b.el.style.opacity = Math.max(0, fade).toFixed(3);
        b.el.style.setProperty("--tail", `${tail.toFixed(0)}px`);
        b.el.style.setProperty("--tail-o", drift > 0 || head - b.bottom > 26 ? "0" : "1");
        placed.push({ left, right: left + b.w, top: b.bottom - b.h, bottom: b.bottom });
      }
    }

    floater(x, y, text, extraClass = "") {
      const el = document.createElement("span");
      el.className = `floater ${extraClass}`.trim();
      el.textContent = text;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.addEventListener("animationend", () => el.remove());
      this.container.appendChild(el);
    }

    /** Where the polonaise leader was at time `t` (`key` "x" or "depth"). */
    trailAt(t, key = "x") {
      const trail = this.trail;
      if (!trail.length) return null;
      if (t <= trail[0].t) return trail[0][key];
      for (let i = trail.length - 1; i >= 0; i--) {
        if (trail[i].t <= t) return trail[i][key];
      }
      return trail[0][key];
    }

    /**
     * A polonaise along a drawn line: `path` is a list of {x, depth} points;
     * `leader` walks it, `followers` step in its footsteps.
     */
    congaAlong(leader, followers, path) {
      if (!this.running || this.reducedMotion || this.conga || !leader || path.length < 2) return false;
      const members = [leader, ...followers];
      const social = { kind: "conga", members, ready: new Set(), cancelled: false, done: false, path };
      members.forEach((e) => e.stop());
      this.trail = [];
      members.forEach((e) => (e.social = social));
      leader.run(congaLeader(leader, social), "conga");
      followers.forEach((f, i) => f.run(congaFollower(f, social, 0.75 * (i + 1)), "conga"));
      return social;
    }

    // ---- Pointer: tap, drag & throw ----
    bindPointer(elf) {
      const el = elf.el;
      let drag = null;
      let suppressClick = false;

      el.addEventListener("pointerdown", (e) => {
        if (this.reducedMotion || e.button > 0) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        drag = {
          id: e.pointerId,
          sx: e.clientX,
          sy: e.clientY,
          dx: e.clientX - elf.x,
          dy: e.clientY - (elf.groundY - elf.y),
          active: false,
          samples: [],
        };
      });

      el.addEventListener("pointermove", (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.active && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 7) {
          drag.active = true;
          elf.stop();
          elf.dragging = true;
          elf.airborne = false;
          elf.flung = false;
          elf.spin = 0;
          elf.setAnim("dangle");
          elf.shakeOffSnow();
          if (chance(0.5)) elf.line("fling", 1.4);
        }
        if (!drag.active) return;
        elf.x = this.clampX(e.clientX - drag.dx, elf);
        elf.y = Math.max(0, elf.groundY - (e.clientY - drag.dy));
        const now = performance.now();
        drag.samples.push({ t: now, x: elf.x, y: elf.y });
        while (drag.samples.length > 2 && now - drag.samples[0].t > 120) drag.samples.shift();
      });

      const release = (e, cancelled) => {
        if (!drag || e.pointerId !== drag.id) return;
        if (drag.active) {
          suppressClick = true;
          let vx = 0;
          let vy = 0;
          const first = drag.samples[0];
          const last = drag.samples[drag.samples.length - 1];
          if (!cancelled && first && last && last.t > first.t) {
            const secs = (last.t - first.t) / 1000;
            vx = clamp((last.x - first.x) / secs, -2400, 2400);
            vy = clamp((last.y - first.y) / secs, -1200, 2600);
          }
          elf.dragging = false;
          elf.airborne = true;
          elf.flung = true;
          elf.vx = vx;
          elf.vy = vy;
          elf.el.classList.add("is-flying");
          if (Math.hypot(vx, vy) > 500) elf.line("fling", 1.2);
        }
        drag = null;
      };
      el.addEventListener("pointerup", (e) => release(e, false));
      el.addEventListener("pointercancel", (e) => release(e, true));

      el.addEventListener("click", (e) => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        if (elf.dragging || elf.airborne) return;
        // During André's mushroom quiz a tap on a mushroom behind this elf is an answer
        if (this.quizTap && this.quizTap(e.clientX, e.clientY)) return;
        const wasAsleep = elf.sleeping;
        elf.stop();
        if (this.reducedMotion) {
          elf.say(tapLine(elf), 3.2, elf.name);
          return;
        }
        elf.run(wasAsleep ? grumpyWake(elf) : poked(elf));
      });

      el.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" || this.reducedMotion) return;
        if (elf.sleeping && !elf.snoring) {
          elf.snoring = true;
          elf.line("snore", 1.8);
        } else if (!elf.busy) elf.run(greet(elf), "greet");
      });
      el.addEventListener("pointerleave", () => (elf.snoring = false));
    }

    /** A thrown elf knocks over the grounded elves it flies into. */
    checkBowling(flyer) {
      if (flyer.y > 130 * flyer.scale) return;
      for (const other of this.elves) {
        if (other === flyer || other.airborne || other.dragging) continue;
        if (this.time - other.bowledAt < 1.5) continue;
        if (Math.abs(other.x - flyer.x) < 44 * flyer.scale) {
          other.bowledAt = this.time;
          other.stop();
          other.shakeOffSnow();
          other.run(bowled(other, Math.sign(flyer.vx) || 1));
          this.emit("fell", other);
        }
      }
    }

    // ---- Snowballs ----
    throwSnowball(from, target, round) {
      const start = from.handPoint();
      start.y -= 34 * from.scale;
      const aim = target.headPoint();
      const miss = chance(0.22);
      if (miss) aim.x += (chance(0.5) ? -1 : 1) * rand(50, 90) * this.baseScale;
      const distance = Math.hypot(aim.x - start.x, aim.y - start.y);
      const T = 0.6 + distance / 1600;
      const el = document.createElement("span");
      el.className = "snowball";
      el.style.setProperty("--s", String(from.scale));
      this.container.appendChild(el);
      this.projectiles.push({
        el,
        from,
        target,
        round,
        x: start.x,
        y: start.y,
        vx: (aim.x - start.x) / T,
        vy: (aim.y - start.y - 0.5 * BALL_GRAVITY * T * T) / T,
        t: 0,
        T,
        checked: false,
        floor: target.groundY - 4,
      });
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.t += dt;
        p.vy += BALL_GRAVITY * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        let done = false;
        if (!p.checked && p.t >= p.T) {
          p.checked = true;
          const head = p.target.headPoint();
          const hit =
            !p.target.dragging &&
            Math.hypot(head.x - p.x, head.y - p.y) < 46 * p.target.scale;
          if (hit) {
            done = true;
            this.snow.burst(p.x, p.y, { count: 22, speed: 230 });
            const target = p.target;
            target.snow = Math.min(1.05, target.snow + 0.3);
            // Elves in a scene or answering the recipient just get snowy
            const acting = target.protected;
            if (!target.airborne && !target.dragging && !acting) {
              target.stop();
              target.run(hitBySnowball(target, p.from, p.round));
            }
            const brag = chance(0.3) && p.from.own("throwHit");
            if (brag) p.from.say(brag, 2.6);
          } else {
            const sigh = chance(0.3) && p.from.own("throwMiss");
            if (sigh) p.from.say(sigh, 2.6);
            else if (p.round === 0 && !p.from.script && chance(0.5)) p.from.line("laugh", 1.2);
          }
        }
        if (!done && p.y >= p.floor) {
          done = true;
          this.snow.burst(p.x, p.floor, { count: 12, speed: 150 });
          if (!p.from.busy) p.from.line("laugh", 1.2);
        }
        if (done || p.x < -50 || p.x > this.width + 50) {
          p.el.remove();
          this.projectiles.splice(i, 1);
        } else {
          p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        }
      }
    }

    // ---- Snowman ----
    createSnowman(x, depth) {
      if (this.snowman && !this.snowman.removed) this.snowman.el.remove();
      this.snowman = new Snowman(this, x, depth);
      return this.snowman;
    }

    // ---- Gifts ----
    /** Drops a present (or `item`: {emoji, food}) at x, y; elves race for it once it lands. */
    dropGift(x, y, item = null) {
      const el = document.createElement("span");
      el.className = "gift";
      el.textContent = item ? item.emoji : "🎁";
      this.container.appendChild(el);
      const gift = {
        el,
        x,
        y,
        vy: 0,
        landed: false,
        carrier: null,
        claimed: false,
        removed: false,
        age: 0,
        depth: 0.5,
        item,
      };
      this.gifts.push(gift);
      return gift;
    }

    removeGift(gift) {
      gift.removed = true;
      gift.el.remove();
      this.gifts = this.gifts.filter((g) => g !== gift);
    }

    updateGifts(dt) {
      for (const gift of this.gifts.slice()) {
        gift.age += dt;
        if (gift.carrier) {
          const c = gift.carrier;
          const p = c.handPoint();
          gift.x = p.x;
          gift.y = p.y - 6 * c.scale;
          if (c.dragging || c.airborne) {
            // Dropped it!
            gift.carrier = null;
            gift.landed = false;
            gift.claimed = false;
            gift.vy = -200;
          }
        } else if (!gift.landed) {
          gift.vy += BALL_GRAVITY * dt;
          gift.y += gift.vy * dt;
          const floor = this.groundY(gift.depth) - 14 * this.baseScale;
          if (gift.y >= floor) {
            gift.y = floor;
            gift.landed = true;
            this.snow.burst(gift.x, floor + 10, { count: 14, speed: 160 });
            if (this.inWater(gift.x)) {
              this.removeGift(gift); // floats away in the flood
              continue;
            }
          }
        } else if (!gift.claimed) {
          this.startGiftRush(gift);
        }
        if (!gift.carrier && gift.landed && gift.age > 40) this.removeGift(gift);
        const s = this.baseScale;
        gift.el.style.transform = `translate3d(${gift.x.toFixed(1)}px, ${gift.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(3)})`;
      }
    }

    startGiftRush(gift) {
      const free = this.elves
        .filter(
          (e) =>
            !e.dragging &&
            !e.airborne &&
            !e.protected && // in a rescue, a scene or answering the recipient
            !(e.social && e.social.kind === "gift")
        )
        .sort((a, b) => Math.abs(a.x - gift.x) - Math.abs(b.x - gift.x))
        .slice(0, 2);
      if (!free.length) return;
      gift.claimed = true;
      const social = { kind: "gift", gift, members: free, ready: new Set(), cancelled: false };
      free.forEach((e, i) => {
        e.stop();
        e.social = social;
        e.run(raceForGift(e, free[1 - i] || null, social));
      });
    }

    // ---- Santa's sleigh ----
    launchSleigh() {
      const dir = chance(0.5) ? 1 : -1;
      const el = document.createElement("button");
      el.type = "button";
      el.className = `sleigh${dir < 0 ? " sleigh--left" : ""}`;
      el.setAttribute("aria-label", "Ho ho ho!");
      el.innerHTML = SLEIGH_SVG;
      this.container.appendChild(el);
      const s = this.baseScale * 0.9;
      const sleigh = {
        el,
        dir,
        x: dir > 0 ? -260 * s : this.width + 260 * s,
        baseY: Math.max(60, this.height * 0.1),
        y: 0,
        t: 0,
        speed: (this.width + 520 * s) / 11,
        s,
        drops: 0,
        dropAt: rand(0.3, 0.7) * this.width,
        gone: false,
        sparkle: 0,
      };
      el.addEventListener("click", () => {
        this.floater(sleigh.x, sleigh.y - 30, "Ho ho ho!", "floater--santa");
        if (sleigh.drops < 3) this.dropFromSleigh(sleigh);
      });
      this.sleigh = sleigh;

      // Everyone runs out to wave
      const watchers = this.elves.filter(
        (e) =>
          !e.dragging &&
          !e.airborne &&
          !e.sleeping &&
          !e.protected && // in a rescue, a scene or answering the recipient
          !(e.social && e.social.kind === "gift")
      );
      const talker = pick(watchers);
      watchers.forEach((e) => {
        e.stop();
        e.run(waveAtSanta(e, sleigh, e === talker));
      });
      this.emit("sleigh", sleigh, talker);
    }

    dropFromSleigh(sleigh) {
      sleigh.drops += 1;
      this.dropGift(sleigh.x, sleigh.y + 20 * sleigh.s);
    }

    updateSleigh(dt) {
      const sl = this.sleigh;
      if (!sl) {
        this.nextSleigh -= dt;
        if (this.nextSleigh <= 0) {
          this.launchSleigh();
          this.nextSleigh = rand(45, 70);
        }
        return;
      }
      sl.t += dt;
      sl.x += sl.dir * sl.speed * dt;
      sl.y = sl.baseY + Math.sin(sl.t * 1.8) * 14;
      sl.sparkle -= dt;
      if (sl.sparkle <= 0) {
        this.floater(sl.x - sl.dir * 120 * sl.s, sl.y + 10, pick(["✨", "✦", "⋆"]), "floater--sparkle");
        sl.sparkle = 0.12;
      }
      if (sl.drops === 0 && (sl.dir > 0 ? sl.x > sl.dropAt : sl.x < sl.dropAt)) this.dropFromSleigh(sl);
      sl.el.style.transform = `translate3d(${(sl.x - 110).toFixed(1)}px, ${(sl.y - 35).toFixed(1)}px, 0) scale(${sl.s.toFixed(3)})`;
      if ((sl.dir > 0 && sl.x > this.width + 280) || (sl.dir < 0 && sl.x < -280)) {
        sl.gone = true;
        sl.el.remove();
        this.sleigh = null;
      }
    }

    // ---- Director: hands out activities ----
    direct(elf, forced = null) {
      const free = this.elves.filter((e) => e !== elf && !e.busy && e.visible);
      const music = this.isMusicOn();
      const options = [
        ["wander", 3],
        ["look", 1],
        ["dance", music ? 4 : 1.2],
        ["nap", 0.6],
        ["chat", free.length ? 1.6 : 0],
        ["highFive", free.length ? 1.3 : 0],
        ["snowball", 1.7],
        ["chase", free.length ? 1 : 0],
        ["snowman", free.length && !(this.snowman && !this.snowman.removed) ? 0.7 : 0],
        ["conga", free.length >= 2 && !this.conga ? (music ? 1.6 : 0.35) : 0],
        ["acro", (music ? 1.4 : 0.9) * (ACRO[elf.trick] ? 1.6 : 1)],
        ["pyramid", free.length >= 2 ? 0.25 : 0],
      ];
      // Solo personal scenes (musing, sneezing); group scenes come from directScene()
      for (const scene of registry.scenes) {
        if (!scene.solo) continue;
        const last = this.sceneAt[scene.name] ?? (scene.warmup ?? 20) - scene.cooldown;
        if (this.time - last < scene.cooldown) continue;
        const weight = scene.weight(elf, this);
        if (weight > 0) options.push([scene, weight]);
      }
      const total = options.reduce((sum, [, w]) => sum + w, 0);
      let roll = Math.random() * total;
      let choice = "wander";
      if (forced) {
        choice = forced;
      } else {
        for (const [name, w] of options) {
          roll -= w;
          if (roll <= 0) {
            choice = name;
            break;
          }
        }
      }
      if (typeof choice === "object") {
        this.sceneAt[choice.name] = this.time;
        if (choice.start(elf, this) !== false) return;
        choice = "wander";
      }

      const nearest = () =>
        free.slice().sort((a, b) => Math.abs(a.x - elf.x) - Math.abs(b.x - elf.x))[0];

      const pair = (kind, extra = {}) => {
        const partner = extra.partner || (chance(0.7) ? nearest() : pick(free));
        const social = {
          kind,
          members: [elf, partner],
          ready: new Set(),
          cancelled: false,
          meetX: this.width / 2,
          ...extra,
        };
        const mid = (elf.x + partner.x) / 2;
        social.meetX = clamp(mid, this.width * 0.08, this.width * 0.92);
        elf.social = partner.social = social;
        return { partner, social };
      };

      switch (choice) {
        case "look":
          elf.run(lookAround(elf), "look");
          break;
        case "dance":
          elf.run(dance(elf), "dance");
          break;
        case "acro":
          elf.run((ACRO[elf.trick] && chance(0.7) ? ACRO[elf.trick] : pick(Object.values(ACRO)))(elf), "acro");
          break;
        case "nap":
          elf.run(nap(elf));
          break;
        case "chat": {
          const known = free.filter((e) => this.canDialogue(elf, e));
          if (known.length && chance(0.45) && this.startDialogue(elf, pick(known))) break;
          const first = (chance(0.25) && elf.own("chat")) || pick(this.lines.chat);
          const { partner, social } = pair("chat", { lines: [first, pick(this.lines.chat)] });
          elf.run(chat(elf, partner, social));
          partner.run(chat(partner, elf, social));
          break;
        }
        case "highFive": {
          const { partner, social } = pair("highFive");
          elf.run(highFive(elf, partner, social));
          partner.run(highFive(partner, elf, social));
          break;
        }
        case "snowball": {
          const others = this.elves.filter((e) => e !== elf && !e.dragging);
          const calm = others.filter((e) => !e.protected);
          const target = pick(calm.length ? calm : others);
          if (target) elf.run(snowballFight(elf, target));
          break;
        }
        case "chase": {
          const { partner, social } = pair("chase", { partner: pick(free) });
          elf.run(chaser(elf, partner, social));
          partner.run(runner(partner, elf, social));
          break;
        }
        case "snowman": {
          const { partner, social } = pair("snowman", {
            spot: rand(0.15, 0.85) * this.width,
            done: false,
          });
          elf.run(buildSnowman(elf, partner, social));
          partner.run(buildSnowman(partner, elf, social));
          break;
        }
        case "conga": {
          const followers = free.slice(0, 4);
          const social = { kind: "conga", members: [elf, ...followers], ready: new Set(), cancelled: false, done: false };
          this.trail = [];
          elf.social = social;
          elf.run(congaLeader(elf, social));
          followers.forEach((f, i) => {
            f.social = social;
            f.run(congaFollower(f, social, 0.75 * (i + 1)));
          });
          break;
        }
        case "pyramid": {
          const partners = free.slice().sort((p, q) => Math.abs(p.x - elf.x) - Math.abs(q.x - elf.x)).slice(0, 2);
          if (partners.length < 2) {
            elf.run(wander(elf), "wander");
            break;
          }
          const [base, top] = shuffle(partners);
          const social = { kind: "pyramid", members: [elf, base, top], ready: new Set(), cancelled: false, done: false };
          social.members.forEach((e) => {
            if (e !== elf) e.stop();
            e.social = social;
          });
          elf.run(pyramidLeader(elf, social), "pyramid");
          base.run(pyramidMember(base, social), "pyramid");
          top.run(pyramidMember(top, social), "pyramid");
          break;
        }
        default:
          elf.run(wander(elf), "wander");
      }
    }

    /**
     * About once a minute a personal group scene starts (one at a time),
     * picked from those that are off cooldown and can be cast right now.
     */
    directScene() {
      this.nextScene = rand(45, 70);
      if (this.stories > 0) {
        this.nextScene = 5;
        return;
      }
      const options = [];
      for (const scene of registry.scenes) {
        if (scene.solo || scene.auto === false) continue;
        if (this.time - (this.sceneAt[scene.name] ?? -1e9) < scene.cooldown) continue;
        const leads = this.elves
          .filter((e) => e.available)
          .map((e) => [e, scene.weight(e, this)])
          .filter(([, w]) => w > 0);
        if (leads.length) options.push([scene, leads, Math.max(...leads.map(([, w]) => w))]);
      }
      if (!options.length) {
        this.nextScene = 4;
        return;
      }
      let roll = Math.random() * options.reduce((sum, o) => sum + o[2], 0);
      const [scene, leads] = options.find((o) => (roll -= o[2]) <= 0) || options[0];
      this.sceneAt[scene.name] = this.time;
      if (scene.start(pick(leads)[0], this) === false) this.nextScene = 4;
    }

    /** True if the two can have a dialogue of their own (hand-written or from a template). */
    canDialogue(a, b) {
      return this.dialogues.has(pairKey(a.name, b.name)) || (this.templates.length > 0 && a.hasFacts && b.hasFacts);
    }

    /** A filled template for the two, avoiding the most recently used templates. */
    templateDialogue(a, b) {
      const [first, second] = chance(0.5) ? [a, b] : [b, a];
      const recent = this.recentTemplates;
      const ids = shuffle(this.templates.map((_, i) => i)).sort((x, y) => recent.includes(x) - recent.includes(y));
      for (const i of ids) {
        const lines = fillTemplate(this.templates[i], first, second, this.grammar);
        if (!lines) continue;
        this.recentTemplates = [i, ...recent].slice(0, Math.max(1, Math.floor(this.templates.length / 2)));
        return lines;
      }
      return null;
    }

    /**
     * Picks what the two will say: their hand-written dialogue (least recently
     * used first) or a filled template. `source` "pair" / "template" forces one.
     */
    pickDialogue(a, b, source = "any") {
      const key = pairKey(a.name, b.name);
      const own = this.dialogues.get(key);
      if (own && source !== "template" && (source === "pair" || chance(0.5))) {
        const used = this.usedDialogues.get(key) || new Set();
        let fresh = own.filter((d) => !used.has(d));
        if (!fresh.length) {
          used.clear();
          fresh = own;
        }
        const choice = pick(fresh);
        used.add(choice);
        this.usedDialogues.set(key, used);
        return choice;
      }
      if (source === "pair") return null;
      return this.templateDialogue(a, b) || (own && source !== "template" ? pick(own) : null);
    }

    /** Starts a dialogue between two elves; false if they have nothing of their own. */
    startDialogue(a, b, source) {
      const lines = this.pickDialogue(a, b, source);
      if (!lines) return false;
      const social = {
        kind: "dialogue",
        members: [a, b],
        ready: new Set(),
        cancelled: false,
        meetX: clamp((a.x + b.x) / 2, this.width * 0.08, this.width * 0.92),
        dialogue: lines,
      };
      a.social = b.social = social;
      a.run(dialogue(a, b, social));
      b.run(dialogue(b, a, social));
      return true;
    }

    /**
     * Starts one of the elves' own activities on request (nap, conga, snowman,
     * snowball, dance, chat, highFive, chase …). Elves that are only watching
     * the chat are freed up to join in.
     */
    startActivity(name, elf) {
      if (!this.running || this.reducedMotion || !elf || elf.dragging || elf.airborne) return false;
      for (const e of this.elves) if (e !== elf && e.task === "talk" && !e.responding) e.stop();
      elf.stop();
      this.direct(elf, name);
      return true;
    }

    /** A few free elves start throwing snowballs at each other. */
    /**
     * A few free elves start throwing snowballs at each other; `atScreen`
     * of the throws go at the visitor's screen instead.
     */
    snowballFight(count = 3, atScreen = 0) {
      if (!this.running || this.reducedMotion) return 0;
      for (const e of this.elves) if (e.task === "talk" && !e.responding) e.stop();
      const fighters = shuffle(this.elves.filter((e) => e.visible && !e.busy && !e.airborne && !e.dragging)).slice(0, count);
      fighters.forEach((e) => this.direct(e, "snowball"));
      let t = 0.8;
      for (let i = 0; i < atScreen; i++) {
        t += rand(0.7, 1.6);
        this.later(t, () => {
          const thrower = pick(fighters.filter((e) => e.visible && !e.dragging && !e.airborne && !e.sleeping));
          if (!thrower) return;
          thrower.setAnim("throw");
          this.throwAtScreen(thrower);
          if (chance(0.35)) thrower.line("screenHit", 1.8);
        });
      }
      return fighters.length;
    }

    // ---- Snowballs at the visitor's screen ----
    /** A snowball flies out of the card towards the visitor and splats on the "glass". */
    throwAtScreen(elf) {
      if (this.reducedMotion) return;
      const from = elf.handPoint();
      const to = { x: rand(0.12, 0.88) * this.width, y: rand(0.12, 0.7) * this.height };
      const ball = document.createElement("div");
      ball.className = "viewer-ball";
      document.body.appendChild(ball);
      const flight = ball.animate(
        [
          { transform: `translate(${from.x}px, ${from.y}px) scale(0.35)` },
          { transform: `translate(${(from.x + to.x) / 2}px, ${Math.min(from.y, to.y) - 120}px) scale(1.6)`, offset: 0.55 },
          { transform: `translate(${to.x}px, ${to.y}px) scale(4)` },
        ],
        { duration: 650, easing: "ease-in" }
      );
      flight.onfinish = () => {
        ball.remove();
        this.splat(to.x, to.y);
      };
    }

    /** A splat that slides down and melts; every hit frosts the screen a little more. */
    splat(x, y) {
      const el = document.createElement("div");
      el.className = "viewer-splat";
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--rot", `${rand(-40, 40).toFixed(0)}deg`);
      el.style.setProperty("--sc", rand(0.75, 1.35).toFixed(2));
      el.addEventListener("animationend", () => {
        el.remove();
        this.splats = this.splats.filter((s) => s !== el);
      });
      document.body.appendChild(el);
      this.splats.push(el);
      if (this.splats.length > 14) this.splats.shift().remove();
      this.frost = Math.min(0.5, this.frost + 0.075);
      if (!this.frostEl) {
        this.frostEl = document.createElement("div");
        this.frostEl.className = "screen-frost";
        document.body.appendChild(this.frostEl);
      }
    }

    // ---- Admin mode: start things by hand ----
    /** Runs a registered action (e.g. "star") with extra arguments; false if there is none. */
    action(name, ...args) {
      if (!this.running || this.reducedMotion || !registry.actions[name]) return false;
      return registry.actions[name](this, ...args) !== false;
    }

    /** Names that trigger() accepts: scenes, sky actions and the sleigh. */
    triggerNames() {
      return ["pair", "template", ...registry.scenes.map((s) => s.name), ...Object.keys(registry.actions), ...Object.keys(ACRO), "pyramid", "sleigh", "moods"];
    }

    /**
     * Starts a scene or action now, ignoring cooldowns. Elves that are only
     * pottering about are freed up first (nappers keep sleeping).
     * @returns {boolean} false if it could not be cast right now
     */
    trigger(name) {
      if (!this.running || this.reducedMotion) return false;
      if (name === "sleigh") {
        if (this.sleigh) return false;
        this.launchSleigh();
        this.nextSleigh = rand(45, 70);
        return true;
      }
      if (registry.actions[name]) return registry.actions[name](this) !== false;
      if (name === "moods") {
        // Plays every mood face, one after the other, on the elves that have them.
        const feelers = this.elves.filter((e) => e.visible && Object.keys(e.moodSrc).length);
        if (!feelers.length) return false;
        feelers.forEach((e) => {
          Object.keys(e.moodSrc)
            .filter((m) => m !== e.everyday)
            .forEach((m, i) => this.later(i * 1.6, () => e.feel(m, 1.5)));
        });
        return true;
      }
      if (ACRO[name]) {
        const ok = (e) => e.visible && !e.airborne && !e.dragging && !e.sleeping && !e.protected && !e.responding;
        const elf =
          this.elves.find((e) => ok(e) && e.trick === name) ||
          pick(this.elves.filter((e) => ok(e) && e.available)) ||
          pick(this.elves.filter(ok));
        if (!elf) return false;
        elf.stop();
        elf.run(ACRO[name](elf), "acro");
        return true;
      }
      const scene = registry.scenes.find((s) => s.name === name);
      const talk = name === "pair" || name === "template";
      if (!scene && !talk && name !== "pyramid") return false;
      for (const e of this.elves) {
        const acting = e.social && e.social.kind === "scene";
        if (e.visible && e.script && !e.airborne && !e.dragging && !e.sleeping && !acting && !e.responding && e.task !== "drowning") e.stop();
      }
      if (name === "pyramid") {
        const lead = pick(this.elves.filter((e) => e.visible && !e.busy && !e.protected));
        if (!lead) return false;
        this.direct(lead, "pyramid");
        return lead.task === "pyramid";
      }
      if (talk) {
        const ready = shuffle(this.elves.filter((e) => e.available));
        for (const a of ready) {
          for (const b of ready) {
            if (b !== a && this.canDialogue(a, b) && this.startDialogue(a, b, name)) return true;
          }
        }
        return false;
      }
      const tryLeads = () => {
        for (const lead of shuffle(this.elves.filter((e) => e.available && scene.weight(e, this) > 0))) {
          this.sceneAt[scene.name] = this.time;
          if (scene.start(lead, this) !== false) return true;
        }
        return false;
      };
      if (tryLeads()) return true;
      // Still nobody? Wake up the nappers and try once more.
      for (const e of this.elves) if (e.sleeping && !e.airborne && !e.dragging) e.stop();
      return tryLeads();
    }

    /** Idle elves standing on top of each other step aside. */
    keepPersonalSpace() {
      for (const elf of this.elves) {
        if (elf.busy || !elf.visible) continue;
        for (const other of this.elves) {
          if (other === elf || !other.visible || other.airborne || other.dragging) continue;
          if (Math.abs(other.x - elf.x) < 40 * Math.min(elf.scale, other.scale)) {
            elf.run(sidestep(elf, other));
            break;
          }
        }
      }
    }

    // ---- Main loop ----
    update(dt) {
      this.time += dt;
      if (this.tickers.length) {
        // Tickers may add new tickers while running; keep those too.
        const current = this.tickers;
        this.tickers = [];
        const keep = current.filter((fn) => fn(dt) !== false);
        this.tickers = keep.concat(this.tickers);
      }

      if (this.conga && !this.conga.done && !this.conga.cancelled) {
        const leader = this.conga.members[0];
        this.trail.push({ t: this.time, x: leader.x, depth: leader.depth });
        while (this.trail.length > 2 && this.time - this.trail[0].t > 6) this.trail.shift();
      } else if (this.conga) {
        this.conga = null;
      }

      for (const elf of this.elves) {
        if (!elf.visible) continue;
        if (!elf.busy) {
          elf.cooldown -= dt;
          if (elf.cooldown <= 0) this.direct(elf);
        }
        const before = elf.x;
        elf.update(dt);
        this.checkMushrooms(elf);
        // Behaviours that chase a moving target (tag, conga, gift race) stop at the water's edge
        if (this.water && !elf.wetOk && !elf.dragging && !elf.airborne && !this.inWater(before) && this.inWater(elf.x)) {
          elf.x = before;
        }
      }

      this.nextScene -= dt;
      if (this.nextScene <= 0 && this.autoScenes) this.directScene();

      this.keepPersonalSpace();
      this.updateProjectiles(dt);
      this.updateGifts(dt);
      if (this.snowman) {
        this.snowman.update(dt);
        if (this.snowman.removed) this.snowman = null;
      }
      this.updateSleigh(dt);
      this.updateBubbles(dt);
      if (this.frostEl) {
        this.frost = Math.max(0, this.frost - dt * 0.014); // thaws in about half a minute
        if (Math.abs(this.frost - this.frostShown) > 0.004) {
          this.frostEl.style.opacity = this.frost.toFixed(3);
          this.frostEl.hidden = this.frost < 0.005;
          this.frostShown = this.frost;
        }
      }
    }

    render() {
      for (const elf of this.elves) if (elf.visible) elf.render();
      if (this.snowman) this.snowman.render();
    }

    frame(now) {
      requestAnimationFrame((t) => this.frame(t));
      // frameSkip 2 (set by the frame-rate watchdog in card.js): the village is drawn every
      // other frame; it still moves in steps of at most 0.05 s, so hits and bowling stay exact
      this.skipped = (this.skipped || 0) + 1;
      if (this.skipped < this.frameSkip) return;
      this.skipped = 0;
      const steps = this.frameSkip;
      const dt = Math.min(0.05 * steps, (now - this.last) / 1000 || 0) / steps;
      this.last = now;
      for (let i = 0; i < steps; i++) this.update(dt);
      this.render();
    }

    /** Elves run in from both sides, then the village comes alive. */
    start() {
      if (this.running) return;
      this.running = true;

      if (this.reducedMotion) {
        const gap = this.width / (this.elves.length + 1);
        this.elves.forEach((elf, i) => {
          elf.visible = true;
          elf.x = gap * (i + 1);
          elf.el.classList.add("is-visible");
          elf.render();
        });
        // Only the speech bubbles need a loop here (they fade, but do not rise).
        let last = performance.now();
        const loop = (now) => {
          this.updateBubbles(Math.min(0.05, (now - last) / 1000 || 0));
          last = now;
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
        return;
      }

      this.elves.forEach((elf, i) => {
        const fromLeft = i % 2 === 0;
        elf.visible = true;
        elf.el.classList.add("is-visible");
        elf.x = fromLeft ? -60 : this.width + 60;
        elf.facing = fromLeft ? 1 : -1;
        elf.el.classList.toggle("elf--left", !fromLeft);
        elf.run(
          (function* enter() {
            yield* wait(i * 0.35);
            yield* walkTo(elf, rand(0.08, 0.92) * elf.world.width, 150);
            if (i === 1) {
              elf.setAnim("wave");
              elf.say(elf.world.ui.elfHint, 3.5);
              yield* wait(2.5);
            }
          })()
        );
      });
      this.last = performance.now();
      requestAnimationFrame((t) => this.frame(t));
      this.emit("start");
    }

    /** Called when the music is switched on or off. */
    onMusicChange(on) {
      if (!on || this.reducedMotion) return;
      shuffle(this.elves.filter((e) => !e.busy && e.visible))
        .slice(0, 3)
        .forEach((e) => {
          e.line("musicOn", 1.4);
          e.run(dance(e), "dance");
        });
    }
  }

  // Simple sleigh with two reindeer (faces right; mirrored via CSS when flying left).
  const SLEIGH_SVG = `
    <svg viewBox="0 0 220 70" aria-hidden="true">
      <g class="sleigh__reindeer">
        <g transform="translate(128 0)">
          <ellipse cx="0" cy="34" rx="16" ry="7" />
          <path d="M10 30 L20 18" stroke-width="5" stroke-linecap="round" />
          <ellipse cx="23" cy="17" rx="6.5" ry="4" />
          <path d="M20 13 l-3 -9 m1.4 4.5 l-5 -2 M24 13 l2 -9 m-1 4.5 l4 -3" fill="none" stroke-width="1.8" stroke-linecap="round" />
          <path class="sleigh__legs" d="M-10 38 l-5 12 M-5 39 l3 11 M6 39 l-3 11 M11 38 l6 10" fill="none" stroke-width="2.4" stroke-linecap="round" />
        </g>
        <g transform="translate(176 -2)">
          <ellipse cx="0" cy="34" rx="16" ry="7" />
          <path d="M10 30 L20 18" stroke-width="5" stroke-linecap="round" />
          <ellipse cx="23" cy="17" rx="6.5" ry="4" />
          <path d="M20 13 l-3 -9 m1.4 4.5 l-5 -2 M24 13 l2 -9 m-1 4.5 l4 -3" fill="none" stroke-width="1.8" stroke-linecap="round" />
          <path class="sleigh__legs" d="M-10 38 l-5 12 M-5 39 l3 11 M6 39 l-3 11 M11 38 l6 10" fill="none" stroke-width="2.4" stroke-linecap="round" />
          <circle class="sleigh__nose" cx="29.5" cy="17" r="2.6" />
        </g>
      </g>
      <path class="sleigh__reins" d="M90 30 Q120 40 140 32 M140 32 Q165 40 188 30" fill="none" stroke-width="1.2" />
      <circle cx="32" cy="20" r="10" fill="#8b5a2b" />
      <circle cx="54" cy="20" r="10" fill="#c8102e" />
      <circle cx="56" cy="8" r="6" fill="#f2c9a0" />
      <path d="M50 10 Q56 20 62 10 Q60 16 56 17 Q52 16 50 10 Z" fill="#ffffff" />
      <path d="M50 6 Q56 -6 66 2 L62 5 Q57 2 50 6 Z" fill="#c8102e" />
      <circle cx="66" cy="2" r="2.4" fill="#ffffff" />
      <path d="M20 26 L78 26 Q92 26 92 40 L92 46 L30 46 Q18 46 18 34 Z" fill="#c8102e" />
      <path d="M24 30 L84 30" stroke="#f5b700" stroke-width="2" />
      <path class="sleigh__runner" d="M12 56 L94 56 Q104 56 104 46 M34 46 L34 56 M80 46 L80 56" fill="none" stroke-width="3" stroke-linecap="round" />
    </svg>`;

  /**
   * Creates the elf village.
   * @param {Object} options - See World constructor
   * @returns {World}
   */
  const create = (options) => new World(options);

  /** Building blocks for scenes.js. */
  const kit = { wait, waitUntil, walkTo, hop, stepToward, lookAround, somersault, cartwheel, handstand, headSpin, rand, pick, clamp, chance, shuffle, fill, ELF_W, ELF_H };

  /**
   * Adds personal scenes, topics and hooks.
   * @param {{scenes?: Array, topics?: Array, hooks?: Object, actions?: Object}} extra
   */
  const register = ({ scenes = [], topics = [], hooks = {}, actions = {} }) => {
    registry.scenes.push(...scenes);
    registry.topics.push(...topics);
    // several files may hook the same moment (scenes.js and play.js both use "start")
    for (const [name, fn] of Object.entries(hooks)) {
      const before = registry.hooks[name];
      registry.hooks[name] = before ? (...args) => (before(...args), fn(...args)) : fn;
    }
    Object.assign(registry.actions, actions);
  };

  window.XmasElves = { create, kit, register };
})();
