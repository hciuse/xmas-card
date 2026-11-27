/**
 * Play – more things to do with the mouse (or a finger):
 *   - click the sky: something drops at the pointer (a present or a treat);
 *     the nearest elves race for it, treats get eaten on the spot
 *   - press and hold on the empty scene: a laser dot follows the pointer and
 *     up to four elves chase it like cats (the click after a hold does nothing)
 *   - rest the mouse low over the scene: one or two elves sneak up and jump for
 *     the cursor (mouse only – touch has no hovering pointer)
 *
 * window.XmasPlay.settings can be tuned (e.g. by tests).
 *
 * Hooks into the elf world via XmasElves.register (like scenes.js).
 */
(() => {
  const { clamp, pick, chance, rand, stepToward, wait, lookAround } = window.XmasElves.kit;

  const settings = {
    chaseChance: 0.6, // when the cursor rests low over the scene
    chaseRest: 2.5, // seconds the cursor has to rest
    chaseCooldown: 20, // seconds between two chases
  };

  const TEXT = {
    de: {
      laserStart: ["Ein roter Punkt! 🔴", "Da! Da!", "Fang ihn!"],
      laserDone: ["Puh! 😮‍💨", "Wo ist er hin?", "Fast gehabt!"],
      sneak: ["Psst … 🤫", "Pssst!", "Ganz leise …"],
      gotCursor: ["Hab dich! ✨", "Erwischt! 🖱️", "Gefangen!"],
      lostCursor: ["Wo ist er hin? 👀", "Weg ist er!", "Wohin ist der Pfeil?"],
      storm: ["Mein Hut! 🎩", "Festhalten!", "Huiii! 🌬️", "Was für ein Sturm!"],
      stormDone: ["Puh, vorbei!", "Hut noch da? ✅", "Das war windig!"],
      mistletoe: ["Oh … ein Mistelzweig! 😳", "Huch, Mistelzweig!", "Äh … Mistelzweig? 😳"],
      mistletoeFive: ["High five statt Küsschen! ✋", "Kollegial abklatschen!", "Abklatschen! ✋"],
    },
    en: {
      laserStart: ["A red dot! 🔴", "There! There!", "Get it!"],
      laserDone: ["Phew! 😮‍💨", "Where did it go?", "So close!"],
      sneak: ["Shh … 🤫", "Psst!", "Quietly …"],
      gotCursor: ["Got you! ✨", "Caught it! 🖱️", "Gotcha!"],
      lostCursor: ["Where did it go? 👀", "It's gone!", "Where's the arrow?"],
      storm: ["My hat! 🎩", "Hold on!", "Whoooa! 🌬️", "What a storm!"],
      stormDone: ["Phew, it's over!", "Hat still there? ✅", "That was windy!"],
      mistletoe: ["Oh … mistletoe! 😳", "Whoa, mistletoe!", "Uh … mistletoe? 😳"],
      mistletoeFive: ["High five instead! ✋", "A colleague-style high five!", "Up top! ✋"],
    },
  };

  /** What can drop from the sky; `food` gets eaten by whoever gets there first. */
  const ITEMS = [
    { emoji: "🎁" },
    { emoji: "🍪", food: true }, // Printe, at a pinch
    { emoji: "🥨", food: true },
    { emoji: "🥯", food: true }, // Streuselbrötchen
    { emoji: "🍫", food: true },
    { emoji: "🍬", food: true },
    { emoji: "🍊", food: true },
    { emoji: "🐷", food: true }, // Marzipanschwein
  ];
  const MAX_DROPPED = 3; // things from the sky lying around (or falling) at once
  const DROP_COOLDOWN = 0.4; // seconds
  const HOLD_MS = 350; // press this long for the laser
  const MAX_CHASERS = 4;
  const DOUBLE_MS = 280; // a sky click waits this long in case it is a double-click
  const STAR_COOLDOWN = 3; // seconds between two shooting stars
  const SHAKE = { turns: 5, within: 1, minSwing: 30 }; // direction changes of the mouse that make a shake
  const STORM_SECS = 6;
  const STORM_COOLDOWN = 15;
  const PATH = { startAfter: 24, step: 12, min: 120 }; // px: move before it draws, point spacing, shortest path
  const SVG_NS = "http://www.w3.org/2000/svg";
  const MISTLETOE = { rest: 0.8, cooldown: 12, apart: 110, reach: 260 };

  /** Clicks on these do what they always did. */
  const UI = ".elf, button, a, input, textarea, select, label, .card, .talk, .admin, .intro, .sleigh, .logo";

  /** Height of the snowy ground at the bottom of the screen (CSS --ground). */
  const groundHeight = () =>
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ground")) || 120;

  /** Is (x, y) above the ground, on nothing clickable? */
  const inSky = (w, target, y) => !target.closest(UI) && y < w.height - groundHeight();

  /**
   * Could this elf drop what it's doing to play? Not in a rescue, a scene, a shared
   * activity (a present race would leave the present unclaimed) or answering the visitor.
   */
  const playful = (e) =>
    e.visible && !e.airborne && !e.dragging && !e.sleeping && !e.protected && !e.responding && !e.social &&
    (e.available || !e.busy || e.task === "");

  /** Runs after the laser dot like a cat: jumps when it's just above, cheers when it's caught up. */
  function* chaseLaser(elf, laser) {
    const w = elf.world;
    const speed = rand(200, 260) * w.baseScale;
    let jumpIn = rand(0.2, 0.6);
    elf.setAnim("run");
    while (laser.active) {
      const dt = yield;
      jumpIn -= dt;
      if (elf.airborne) continue;
      const arrived = stepToward(elf, w.clampX(laser.x, elf), speed, dt);
      elf.setAnim(arrived ? "cheer" : "run");
      const head = elf.headPoint().y;
      const close = Math.abs(laser.x - elf.x) < 90 * elf.scale;
      if (close && jumpIn <= 0 && laser.y < head && head - laser.y < 220 * elf.scale) {
        elf.jump(rand(520, 640));
        jumpIn = rand(0.7, 1.2);
      }
    }
    while (elf.airborne) yield;
    elf.setAnim("idle");
    if (laser.talker === elf) elf.say(pick(TEXT[w.lang] ? TEXT[w.lang].laserDone : TEXT.de.laserDone), 2);
    yield* wait(0.6);
  }

  /**
   * Sneaks up on the resting cursor, then runs and jumps for it. If the cursor
   * gets away (moves far from where it rested), the elf looks around for it.
   */
  function* chaseCursor(elf, cursor, talks) {
    const w = elf.world;
    const text = TEXT[w.lang] || TEXT.de;
    const fled = () => Math.hypot(cursor.x - cursor.restX, cursor.y - cursor.restY) > 120;
    if (talks) elf.say(pick(text.sneak), 1.6);
    let t = 0;
    let jumped = false;
    elf.setAnim("walk");
    while (t < 7) {
      const dt = yield;
      t += dt;
      if (fled()) {
        while (elf.airborne) yield;
        if (talks) elf.say(pick(text.lostCursor), 2);
        yield* lookAround(elf);
        return;
      }
      if (elf.airborne) continue;
      if (jumped) break; // landed after the jump
      const dx = Math.abs(cursor.x - elf.x);
      const sneaking = t < 2.5 && dx > 120 * elf.scale;
      elf.setAnim(sneaking ? "walk" : "run");
      stepToward(elf, w.clampX(cursor.x, elf), (sneaking ? 55 : 180) * w.baseScale, dt);
      if (dx < 40 * elf.scale) {
        elf.jump(rand(600, 700));
        jumped = true;
      }
    }
    elf.setAnim("cheer");
    if (talks) elf.say(pick(jumped ? text.gotCursor : text.lostCursor), 2);
    if (jumped) w.floater(cursor.x, cursor.y - 10, "✨");
    yield* wait(0.9);
    elf.setAnim("idle");
  }

  /** Holds on to its hat until the storm has passed. */
  function* holdHat(elf, storm, talks) {
    const w = elf.world;
    const text = TEXT[w.lang] || TEXT.de;
    elf.setAnim("holdhat");
    if (talks) elf.say(pick(text.storm), 2);
    while (storm.active) yield;
    elf.setAnim("idle");
    if (talks) elf.say(pick(text.stormDone), 2);
    yield* wait(0.6);
  }

  /** Under the mistletoe: the two turn to each other, blush, then high-five. */
  function* underMistletoe(elf, other, social, lead) {
    const w = elf.world;
    const text = TEXT[w.lang] || TEXT.de;
    elf.face(other.x);
    elf.setAnim("idle");
    yield* wait(0.3);
    if (social.cancelled) return;
    elf.el.classList.add("is-blush");
    if (lead) elf.say(pick(text.mistletoe), 2.2);
    yield* wait(1.6);
    if (social.cancelled) return;
    elf.setAnim("cheer");
    elf.jump(560);
    yield* wait(0.22);
    if (lead) {
      const mid = (elf.x + other.x) / 2;
      const y = Math.min(elf.headPoint().y, other.headPoint().y) - 60 * elf.scale;
      w.floater(mid, y, "✋✨", "floater--big");
      w.snow.burst(mid, y + 20, { count: 18, speed: 200 });
    } else elf.say(pick(text.mistletoeFive), 2);
    yield;
    while (elf.airborne) yield;
    elf.el.classList.remove("is-blush");
    elf.setAnim("idle");
    yield* wait(0.6);
  }

  /** Set up in the start hook: what the admin actions call. */
  let api = null;

  const setup = (w) => {
    let lastDrop = -1e9;
    let deck = [];

    const dropAt = (x, y) => {
      if (w.time - lastDrop < DROP_COOLDOWN) return null;
      if (w.gifts.filter((g) => g.dropped && !g.carrier).length >= MAX_DROPPED) return null;
      lastDrop = w.time;
      if (!deck.length) deck = ITEMS.slice().sort(() => Math.random() - 0.5);
      const gift = w.dropGift(clamp(x, 20, w.width - 20), y, deck.pop());
      gift.dropped = true;
      return gift;
    };

    // ---- Laser pointer ----
    const text = TEXT[w.lang] || TEXT.de;
    const dot = document.createElement("div");
    dot.className = "laser";
    dot.setAttribute("aria-hidden", "true");
    document.body.appendChild(dot);
    const laser = { active: false, x: 0, y: 0, talker: null, pointer: null, timer: 0, swallowClick: false };

    const placeDot = () => {
      dot.style.transform = `translate3d(${laser.x.toFixed(1)}px, ${laser.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    };
    const recruit = () => {
      const chasers = w.elves.filter((e) => e.task === "laser");
      const free = w.elves
        .filter((e) => e.task !== "laser" && playful(e))
        .sort((a, b) => Math.abs(a.x - laser.x) - Math.abs(b.x - laser.x))
        .slice(0, MAX_CHASERS - chasers.length);
      free.forEach((e) => {
        e.stop();
        e.run(chaseLaser(e, laser), "laser");
      });
      if (!laser.talker && free.length) {
        laser.talker = free[0];
        free[0].say(pick(text.laserStart), 1.6);
      }
    };
    const start = () => {
      laser.active = true;
      laser.swallowClick = true; // the click that ends the hold mustn't drop or sprout anything
      dot.classList.add("is-on");
      placeDot();
      recruit();
      let t = 0;
      w.every((dt) => {
        if (!laser.active) return false;
        t += dt;
        if (t > 1) {
          t = 0;
          recruit(); // elves that were busy may join later
        }
        return true;
      });
    };
    const end = () => {
      clearTimeout(laser.timer);
      laser.pointer = null;
      if (!laser.active) return;
      laser.active = false;
      laser.talker = laser.talker && laser.talker.task === "laser" ? laser.talker : null;
      dot.classList.remove("is-on");
      setTimeout(() => (laser.swallowClick = false), 400);
    };

    // ---- Drawing a path on the snow: a polonaise follows it ----
    // A press on the snow that moves before the laser would start draws instead.
    const draw = { pointer: null, sx: 0, sy: 0, active: false, points: [], svg: null, line: null };
    const fadePath = (svg) => {
      svg.classList.add("is-leaving");
      setTimeout(() => svg.remove(), 900);
    };
    const beginDrawing = () => {
      clearTimeout(laser.timer);
      laser.pointer = null; // no laser for this press
      draw.active = true;
      draw.points = [{ x: draw.sx, y: draw.sy }];
      draw.svg = document.createElementNS(SVG_NS, "svg");
      draw.svg.setAttribute("class", "path");
      draw.svg.setAttribute("aria-hidden", "true");
      draw.line = document.createElementNS(SVG_NS, "polyline");
      draw.svg.appendChild(draw.line);
      w.container.appendChild(draw.svg);
    };
    const addPoint = (x, y) => {
      const last = draw.points[draw.points.length - 1];
      if (Math.hypot(x - last.x, y - last.y) < PATH.step) return;
      draw.points.push({ x, y });
      draw.line.setAttribute("points", draw.points.map((q) => `${q.x.toFixed(0)},${q.y.toFixed(0)}`).join(" "));
    };
    const finishDrawing = (cancelled) => {
      const { svg, points } = draw;
      draw.pointer = null;
      draw.active = false;
      laser.swallowClick = true; // the click that ends the drawing mustn't sprout a mushroom
      setTimeout(() => (laser.swallowClick = false), 400);
      let length = 0;
      for (let i = 1; i < points.length; i++) length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      const free = w.elves.filter(playful).sort((a, b) => Math.abs(a.x - points[0].x) - Math.abs(b.x - points[0].x));
      const path = points.map((q) => ({ x: q.x, depth: clamp((w.height - 6 - q.y) / (30 * w.baseScale), 0, 1) }));
      const social = !cancelled && length >= PATH.min && free.length >= 2 && w.congaAlong(free[0], free.slice(1, 5), path);
      if (!social) {
        fadePath(svg);
        return;
      }
      let t = 0;
      w.every((dt) => {
        t += dt;
        if (!social.done && !social.cancelled && t < 60) return true;
        fadePath(svg);
        return false;
      });
    };
    document.addEventListener("pointerdown", (e) => {
      if (!w.running || w.reducedMotion || e.button > 0 || e.target.closest(UI)) return;
      if (e.clientY < w.height - groundHeight()) return; // only on the snow
      draw.pointer = e.pointerId;
      draw.sx = e.clientX;
      draw.sy = e.clientY;
    });
    document.addEventListener("pointermove", (e) => {
      if (e.pointerId !== draw.pointer) return;
      if (!draw.active) {
        if (laser.active || Math.hypot(e.clientX - draw.sx, e.clientY - draw.sy) < PATH.startAfter) return;
        beginDrawing();
      }
      addPoint(e.clientX, e.clientY);
    });
    const endPress = (e, cancelled) => {
      if (e.pointerId !== draw.pointer) return;
      if (draw.active) finishDrawing(cancelled);
      else draw.pointer = null;
    };
    document.addEventListener("pointerup", (e) => endPress(e, false));
    document.addEventListener("pointercancel", (e) => endPress(e, true));

    document.addEventListener("pointerdown", (e) => {
      if (!w.running || w.reducedMotion || e.button > 0 || e.target.closest(UI)) return;
      laser.pointer = e.pointerId;
      laser.x = e.clientX;
      laser.y = e.clientY;
      laser.timer = setTimeout(() => laser.pointer === e.pointerId && start(), HOLD_MS);
    });
    document.addEventListener("pointermove", (e) => {
      if (e.pointerId !== laser.pointer) return;
      laser.x = e.clientX;
      laser.y = e.clientY;
      if (laser.active) placeDot();
    });
    document.addEventListener("pointerup", (e) => e.pointerId === laser.pointer && end());
    document.addEventListener("pointercancel", (e) => e.pointerId === laser.pointer && end());
    document.addEventListener("contextmenu", (e) => laser.pointer !== null && e.preventDefault()); // long press on touch
    // While the laser is on (or a finger draws on the snow), a moving finger steers instead of scrolling the page
    // (a scroll would cancel the pointer and switch the laser off)
    document.addEventListener("touchmove", (e) => (laser.active || draw.pointer !== null) && e.preventDefault(), { passive: false });
    // Capture phase: runs before the floor click (mushroom) and the sky click below
    document.addEventListener(
      "click",
      (e) => {
        if (!laser.swallowClick) return;
        laser.swallowClick = false;
        e.stopPropagation();
      },
      true
    );

    // A sky click drops something a moment later, unless it turns out to be a
    // double-click: that sends a shooting star instead.
    let pendingDrop = null; // { timer, x, y }
    let lastStar = -1e9;
    const cancelDrop = () => {
      if (pendingDrop) clearTimeout(pendingDrop.timer);
      pendingDrop = null;
    };
    document.addEventListener("click", (e) => {
      if (!w.running || w.reducedMotion || !inSky(w, e.target, e.clientY)) return;
      if (e.detail >= 2) {
        cancelDrop(); // part of a double (or triple) click: the star, not a drop
        return;
      }
      if (pendingDrop) {
        // a new single click elsewhere: the earlier one drops now
        const { x, y } = pendingDrop;
        cancelDrop();
        dropAt(x, y);
      }
      const x = e.clientX;
      const y = e.clientY;
      pendingDrop = { x, y, timer: setTimeout(() => {
        pendingDrop = null;
        dropAt(x, y);
      }, DOUBLE_MS) };
    });
    document.addEventListener("dblclick", (e) => {
      if (!w.running || w.reducedMotion || !inSky(w, e.target, e.clientY)) return;
      cancelDrop();
      if (w.time - lastStar < STAR_COOLDOWN) return;
      lastStar = w.time;
      w.action("star", { at: { x: e.clientX, y: e.clientY }, wishes: chance(0.5) ? 3 : 2 });
    });

    // ---- Snowstorm: shake the mouse ----
    const storm = { active: false, at: -1e9 };
    const startStorm = (dir = chance(0.5) ? 1 : -1) => {
      if (!w.running || w.reducedMotion || storm.active || w.time - storm.at < STORM_COOLDOWN) return false;
      storm.active = true;
      storm.at = w.time;
      w.snow.setIntensity(2.2);
      w.snow.setWind(dir * 260);
      w.elves.forEach((e) => e.visible && e.shakeOffSnow(30)); // the wind blows the hats clean
      const holders = w.elves.filter(playful);
      holders.forEach((e, i) => {
        e.stop();
        e.run(holdHat(e, storm, i === 0), "storm");
      });
      let t = 0;
      w.every((dt) => {
        t += dt;
        w.elves.forEach((e) => (e.snow = 0)); // no snow stays on a hat in this wind
        if (t < STORM_SECS) return true;
        storm.active = false;
        w.snow.setIntensity(1);
        w.snow.setWind(0);
        return false;
      });
      return true;
    };
    const shake = { x: null, dir: 0, from: 0, turns: [] };
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || e.buttons) return;
      const x = e.clientX;
      const prev = shake.x;
      shake.x = x;
      if (prev === null) return;
      const dir = Math.sign(x - prev);
      if (!dir) return;
      const now = performance.now();
      if (dir !== shake.dir) {
        // `prev` is where the mouse turned; a swing counts if it was wide enough
        if (shake.dir && Math.abs(prev - shake.from) >= SHAKE.minSwing) shake.turns.push(now);
        shake.from = prev;
        shake.dir = dir;
      }
      shake.turns = shake.turns.filter((t) => now - t < SHAKE.within * 1000);
      if (shake.turns.length >= SHAKE.turns) {
        shake.turns = [];
        startStorm(dir);
      }
    });

    // ---- Mistletoe: the mouse rests above two elves standing close ----
    let lastMistletoe = -1e9;
    const pairBelow = (x, y) => {
      const free = w.elves.filter(playful).sort((a, b) => a.x - b.x);
      let best = null;
      for (let i = 0; i + 1 < free.length; i++) {
        const [a, b] = [free[i], free[i + 1]];
        const gap = b.x - a.x;
        const mid = (a.x + b.x) / 2;
        const head = Math.min(a.headPoint().y, b.headPoint().y);
        if (gap > MISTLETOE.apart * w.baseScale || Math.abs(x - mid) > 70 * w.baseScale) continue;
        if (y > head + 20 || head - y > MISTLETOE.reach * w.baseScale) continue;
        if (!best || Math.abs(x - mid) < best.off) best = { a, b, off: Math.abs(x - mid), head };
      }
      return best;
    };
    const mistletoe = (x, y) => {
      if (!w.running || w.reducedMotion || w.time - lastMistletoe < MISTLETOE.cooldown) return false;
      const pair = pairBelow(x, y);
      if (!pair) return false;
      lastMistletoe = w.time;
      const { a, b } = pair;
      const sprig = document.createElement("div");
      sprig.className = "mistletoe";
      sprig.setAttribute("aria-hidden", "true");
      sprig.textContent = "🌿";
      sprig.style.left = `${((a.x + b.x) / 2).toFixed(1)}px`;
      sprig.style.top = `${Math.min(y, pair.head - 40 * w.baseScale).toFixed(1)}px`;
      w.container.appendChild(sprig);
      w.later(4.5, () => {
        sprig.classList.add("is-leaving");
        w.later(0.6, () => sprig.remove());
      });
      const social = { kind: "mistletoe", members: [a, b], ready: new Set(), cancelled: false };
      [a, b].forEach((e, i) => {
        e.stop();
        e.social = social;
        e.run(underMistletoe(e, i ? a : b, social, i === 0), "mistletoe");
      });
      w.later(5, () => [a, b].forEach((e) => e.el.classList.remove("is-blush"))); // also if interrupted
      return true;
    };

    // ---- Cursor chase (mouse only) ----
    const cursor = { x: 0, y: 0, restX: 0, restY: 0, restAt: 0, used: true, mistled: true, chaseAt: -1e9 };
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      const chasing = w.elves.some((el) => el.task === "chaseCursor");
      if (!chasing && Math.hypot(cursor.x - cursor.restX, cursor.y - cursor.restY) > 6) {
        cursor.restX = cursor.x;
        cursor.restY = cursor.y;
        cursor.restAt = w.time;
        cursor.used = false;
        cursor.mistled = false;
      }
    });
    w.every(() => {
      if (cursor.used || laser.active || storm.active || w.reducedMotion) return true;
      if (!cursor.mistled && w.time - cursor.restAt >= MISTLETOE.rest) {
        cursor.mistled = true; // one look per rest
        const over = document.elementFromPoint(cursor.x, cursor.y);
        const onUI = over && !over.closest(".elf") && over.closest(UI); // reading the card, typing in the chat
        if (!onUI && mistletoe(cursor.x, cursor.y)) {
          cursor.used = true; // no cursor chase on top
          return true;
        }
      }
      if (w.time - cursor.restAt < settings.chaseRest) return true;
      cursor.used = true; // one roll per rest
      if (w.time - cursor.chaseAt < settings.chaseCooldown || !chance(settings.chaseChance)) return true;
      if (cursor.y < w.height - groundHeight() - 220) return true; // too high to reach
      const over = document.elementFromPoint(cursor.x, cursor.y);
      if (over && !over.closest(".elf") && over.closest(UI)) return true; // resting on the card or the chat
      const hunters = w.elves
        .filter((e) => playful(e) && Math.abs(e.x - cursor.x) < 420 * w.baseScale)
        .sort((a, b) => Math.abs(a.x - cursor.x) - Math.abs(b.x - cursor.x))
        .slice(0, chance(0.5) ? 2 : 1);
      if (!hunters.length) return true;
      cursor.chaseAt = w.time;
      hunters.forEach((e, i) => {
        e.stop();
        e.run(chaseCursor(e, cursor, i === 0), "chaseCursor");
      });
      return true;
    });

    api = {
      storm: () => startStorm(),
      mistletoe: () => {
        const free = w.elves.filter(playful).sort((a, b) => a.x - b.x);
        for (let i = 0; i + 1 < free.length; i++) {
          const [a, b] = [free[i], free[i + 1]];
          if (b.x - a.x > MISTLETOE.apart * w.baseScale) continue;
          lastMistletoe = -1e9;
          return mistletoe((a.x + b.x) / 2, Math.min(a.headPoint().y, b.headPoint().y) - 60 * w.baseScale);
        }
        return false;
      },
    };
  };

  window.XmasPlay = { settings };
  window.XmasElves.register({
    hooks: { start: setup },
    actions: {
      storm: () => Boolean(api && api.storm()),
      mistletoe: () => Boolean(api && api.mistletoe()),
    },
  });
})();
