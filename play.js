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
    },
    en: {
      laserStart: ["A red dot! 🔴", "There! There!", "Get it!"],
      laserDone: ["Phew! 😮‍💨", "Where did it go?", "So close!"],
      sneak: ["Shh … 🤫", "Psst!", "Quietly …"],
      gotCursor: ["Got you! ✨", "Caught it! 🖱️", "Gotcha!"],
      lostCursor: ["Where did it go? 👀", "It's gone!", "Where's the arrow?"],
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
    // While the laser is on, a moving finger steers the dot instead of scrolling the page
    // (a scroll would cancel the pointer and switch the laser off)
    document.addEventListener("touchmove", (e) => laser.active && e.preventDefault(), { passive: false });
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
    let pendingDrop = 0;
    let lastStar = -1e9;
    document.addEventListener("click", (e) => {
      if (!w.running || w.reducedMotion || !inSky(w, e.target, e.clientY)) return;
      if (pendingDrop) {
        clearTimeout(pendingDrop); // second click of a double-click
        pendingDrop = 0;
        return;
      }
      const x = e.clientX;
      const y = e.clientY;
      pendingDrop = setTimeout(() => {
        pendingDrop = 0;
        dropAt(x, y);
      }, DOUBLE_MS);
    });
    document.addEventListener("dblclick", (e) => {
      if (!w.running || w.reducedMotion || !inSky(w, e.target, e.clientY)) return;
      clearTimeout(pendingDrop);
      pendingDrop = 0;
      if (w.time - lastStar < STAR_COOLDOWN) return;
      lastStar = w.time;
      w.action("star", { at: { x: e.clientX, y: e.clientY }, wishes: chance(0.5) ? 3 : 2 });
    });

    // ---- Cursor chase (mouse only) ----
    const cursor = { x: 0, y: 0, restX: 0, restY: 0, restAt: 0, used: true, chaseAt: -1e9 };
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
      }
    });
    w.every(() => {
      if (cursor.used || laser.active || w.reducedMotion) return true;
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
  };

  window.XmasPlay = { settings };
  window.XmasElves.register({ hooks: { start: setup } });
})();
