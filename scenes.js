/**
 * Scenes – the team's personalities on the snow.
 *
 * Elves are cast by the `tags` in team.js, and their lines come from their
 * own `lines` (falling back to `shared`). Nothing here names a person, so the
 * scenes keep working when the team changes. Solo scenes (muse, sneeze) are
 * picked by each elf; about once a minute the world starts one group
 * scene that is off cooldown and can be cast.
 *
 *   muse        anyone with `musing` lines says one now and then, holding their prop
 *   rwth        anything said about the RWTH → the `aachen` elves agree (agreeRwth),
 *               someone else may sigh (rwthSigh)
 *   streusel    an `aachen` elf calls a Streuselbrötchen break (streuselCall,
 *               agreeStreusel, streuselWhat, streuselAnswer)
 *   sneeze      someone sneezes → the `epidemic` elf hands out masks
 *               (mask, encourage, compliance, maskOff); `abm` and `disinfo` chime in
 *               (outbreak, maskMyth), and a `flood` elf with `jointModel` too
 *   bake        the `baker` bakes and hands out cookies (bake, cookieThanks)
 *   help        the `helper` runs over when an elf falls or is knocked over (help, helped)
 *   sar         two `sar` elves search with AI highlighting; the `ai` one runs the model
 *               (search, detect, found, falseAlarm, rescueDone, retrain)
 *   rumour      a rumour spreads from elf to elf until `disinfo` debunks it and
 *               `factcheck` checks it (rumours, whisper, believe, debunk, factcheck,
 *               corrected, explain)
 *   lecture     the `teacher` quizzes a few students (quiz, quizRight, quizWrong)
 *   calibrate   the `abm` elf calibrates a model with the others
 *               (calibrate, feedbackAsk, feedbackGood, feedbackBad)
 *   flood       the `flood` elf runs an evacuation drill (also when a snowman melts);
 *               the `vis` elf shows the dashboard; a `sar` elf fetches whoever is missing
 *               (drill, melt, dashStart, dashboard, missing, floodSar, stock, dashDone, done)
 *   santa       when the sleigh flies by, the `ai` elf's model sometimes detects it with an
 *               AI box – right or wrong; a `sar` elf corrects a wrong label (objectDetect,
 *               santaCheck, shared santaLabel / santaWrong). Otherwise the `security`
 *               elf may have concerns (santa)
 *   sky         birds, drones and shooting stars fly by; elves comment (shared birds,
 *               drone, star; personal drone, wish); the `ai` elf sometimes boxes a drone
 *               (objectDetect, shared droneLabel / droneWrong)
 *   heli/boat   during a flood drill someone misses the warning and stands in the water;
 *               the `sar` elves on dry ground call 124 124 (DGzRS) – if they are in the
 *               water themselves, whoever is dry calls. Nobody walks into the water
 *               except the elf who misses the warning. Either a DGzRS rescue boat comes, or the NH90 of MFG 5 winches
 *               the elf out (mayday {name}, maydaySelf, boatCall, heliCall, boatThanks,
 *               heliThanks; shared help, aboard, savedBoat, winched, saved). The admin
 *               buttons "heli" and "boat" force one of them.
 *   usb         an elf finds a USB stick and wants to see what's on it; the `security`
 *               elf stops it (shared usbFind, usbLabel, usbSorry, usbOops; usbStop,
 *               usbExplain, usbAway)
 *   heliRide    the `ride` elf with rideCall and another `ride` elf take a lap in the NH90 of
 *               MFG 5: winched aboard, a flight over the village, set down again (rideCall
 *               {name}, rideYes, rideSky, rideThanks; shared winched)
 *   sarex       a SAREX: the NH90 turns up for the `ride` elf with a `sarex` line and another
 *               `ride` elf, winches both aboard, flies once around the card and sets them
 *               down again (sarex, sarexYes, rideSky, rideThanks; shared winched)
 *   bowling     the `bowl` elf with bowlCall is the ball: 3–5 others line up as pins, it rolls
 *               into them (strike, or a second roll; bowlCall, bowlRoll, bowlStrike, bowlSpare,
 *               bowlLeft {n}, bowlMiss; shared bowlPins, bowlStand)
 *   quidditch   the `ladybug` elf with ladybugCall and another `ladybug` elf turn into a
 *               ladybug and fly to the `bats` elf, who hands out bats; extreme Quidditch
 *               (ball through a ring, 10 points); on each point the `dj` elf plays the
 *               spinning cat and the others cheer on a stand (ladybugCall {name},
 *               ladybugYes, ladybugFly, batsHandout, quidditchStart, quidditchHit,
 *               quidditchScore, quidditchMiss, djDrop, tribuneCheer, tribuneCongrats,
 *               quidditchWait, quidditchEnd {points}); wide screens only
 *   band        Christmas mode (December 24 to January 6 of the card's date; on the days
 *               after the 24th the call is bandCallXmas): half a minute in, the `drums`
 *               elf calls the band together; piano (`piano`, else anyone), plucked double
 *               bass (`bass`, else anyone) and drums pop out of the snow, everybody else is
 *               the choir; the music starts again from the top and all sing "Jingle Bells"
 *               in time with it (SONG); an encore every few minutes (shared bandCall,
 *               bandPiano, bandBass, bandChoir, bandMuted, bandCount, bandEnd, bandEncore,
 *               bandBravo, bandThanks). Other days: admin button "band"
 *   eveHint     November 1 to December 23: now and then a free elf wonders what happens here
 *               on Christmas Eve, the nearest one guesses a surprise (shared eveWonder,
 *               eveMaybe); an action, not a scene: admin button "eveHint"
 *   calendarTug 9–13 s after the card opens (not after January 6): an elf walks under the
 *               card's folded corner, jumps up and dangles from it (calPeek, calTug); a
 *               neighbour calls it off, the calendar is the visitor's (shared calHands
 *               {name}, calHandsNoName), and it lets go (calSorry {name}, calSorryNoName);
 *               an action: admin button "calendarTug"
 *   santa suit  December 24 of the card's date: soon after the card opens the `santa` elf
 *               excuses itself, vanishes in a puff of snow and is Santa Claus for the rest of
 *               the visit; the neighbours have their suspicions, and it leaves a present
 *               (shared santaBrb, santaHo {name}, santaHoNoName, santaSpot {name}, santaDeny,
 *               santaTap, santaColleague when the sleigh flies by); an action: admin button
 *               "santaSuit" dresses it up on any day and changes it back
 *   favourites  scenes named in the link (`first`, picked in url-generator.html) play one
 *               after the other before any random scene (favouritesFirst)
 *   afterXmas   January 7 to October 31: now and then two elves look back on Christmas and
 *               count the days to the next (shared afterXmas, "line | answer | line" with
 *               {days}); an action: admin button "afterXmas"
 *   mushroom    an elf with `mushroom` lines finds a mushroom in the snow (one of
 *               MUSHROOMS) and photographs it (mushroom, mushroomPhoto with {name}
 *               and {latin}; shared mushroomWarn for the fly agaric, mushroomSafe)
 */
(() => {
  const { wait, waitUntil, walkTo, hop, stepToward, lookAround, rand, pick, clamp, chance, shuffle, ELF_W, ELF_H } =
    window.XmasElves.kit;

  // ---- Helpers ------------------------------------------------------------------
  /** A personal line, or the shared default. */
  const L = (elf, key, vars) => elf.own(key, vars) || elf.world.sharedLine(key, vars);

  const nearestTo = (list, x) => list.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));

  /** A random available elf with this tag. */
  const withTag = (world, tag, except = []) =>
    shuffle(world.elves.filter((e) => e.has(tag) && e.available && !except.includes(e)))[0] || null;

  const othersAvailable = (world, except) => world.elves.filter((e) => e.available && !except.includes(e));

  // An actor is an elf taken over by a scene. It runs a "puppet" script that
  // works through the jobs the scene gives it. Dragging, tapping or hitting
  // an actor takes it out of the scene ("lost"); the scene carries on without it.
  function* puppet(elf, tie) {
    while (!tie.cancelled && !tie.over) {
      const job = elf.jobs.shift();
      if (job) {
        elf.jobBusy = true;
        yield* job;
        elf.jobBusy = false;
      } else {
        yield;
      }
    }
  }

  const enlist = (elves) => {
    for (const elf of elves) {
      elf.stop();
      const tie = { kind: "scene", cancelled: false, over: false };
      elf.social = tie;
      elf.tie = tie;
      elf.jobs = [];
      elf.jobBusy = false;
      elf.run(puppet(elf, tie), "scene");
    }
  };

  const lost = (elf) => !elf.tie || elf.tie.cancelled || elf.tie.over || elf.social !== elf.tie;

  /** Ends the scene for every actor still in it. */
  const wrap = (elves) => {
    for (const elf of elves) {
      if (lost(elf)) continue;
      elf.hold(null);
      elf.setAnim("idle");
      elf.feel("neutral", 4); // a short pause after the scene, then the happy everyday face again
      elf.tie.over = true;
    }
  };

  const go = (elf, job) => {
    if (!lost(elf)) elf.jobs.push(job);
  };

  const idle = (elf) => lost(elf) || (!elf.jobs.length && !elf.jobBusy);

  function* sync(elves, timeout = 12) {
    yield* waitUntil(() => elves.every(idle), timeout);
  }

  /** An actor speaks (nothing happens if it left the scene or has no line). */
  const speak = (elf, text, secs = 2.6, listen = false) => {
    if (text && !lost(elf)) elf.say(text, secs, "", listen);
  };

  /** Like speak(), in a bold bubble: a call the visitor should notice. */
  const shout = (elf, text, secs = 2.6, listen = false) => {
    if (text && !lost(elf)) elf.shout(text, secs, "", listen);
  };

  const anim = (elf, name) => {
    if (!lost(elf)) elf.setAnim(name);
  };

  /** A bystander says something without stopping what it does. */
  const remark = (elf, text, secs = 2.6) => {
    if (elf && text && elf.visible && !elf.dragging) elf.say(text, secs, "", false);
  };

  const emojiAbove = (elf, emoji) => {
    const head = elf.headPoint();
    elf.world.floater(head.x, head.y - 62 * elf.scale, emoji, "floater--big");
  };

  /** A short reaction: face the speaker, say the line, maybe cheer. */
  function* reaction(elf, speaker, line, mood, emoji) {
    elf.face(speaker.x);
    if (mood) elf.setAnim(mood);
    elf.say(line, 2.6, "", false);
    if (emoji) emojiAbove(elf, emoji);
    if (mood === "cheer") yield* hop(elf, 380);
    yield* wait(1.4);
    elf.setAnim("idle");
  }

  const respond = (elf, speaker, line, mood, emoji) => {
    if (!line || !elf.visible || elf.dragging || elf.airborne) return;
    if (elf.available) {
      elf.stop();
      elf.run(reaction(elf, speaker, line, mood, emoji), "react");
    } else {
      elf.say(line, 2.4, "", false);
    }
  };

  /** Wakes an elf up and brushes the snow off ("Rescued!"). */
  function* rescued(elf) {
    elf.sleeping = false;
    elf.setAnim("idle");
    yield* hop(elf, 380);
    elf.shakeOffSnow();
    elf.setAnim("cheer");
    elf.say(elf.world.sharedLine("rescued"), 2.4, "", false);
    yield* wait(1.4);
  }

  /** Safe again: whoever missed the warning takes the headphones off and owns up. */
  function* phonesOff(elf) {
    if (!elf.headphones) return;
    yield* wait(1.2);
    elf.setHeadphones(false);
    elf.hold("🎧");
    elf.setAnim("talk");
    elf.say(elf.world.sharedLine("headphones"), 2.8, "", false);
    yield* wait(2.4);
    elf.hold(null);
    elf.setAnim("idle");
  }

  const canBeRescued = (elf) =>
    elf.visible && !elf.dragging && !elf.airborne && !(elf.social && elf.social.kind === "scene");

  // ---- Visual effects ------------------------------------------------------------
  /** A pulsing AI detection box that follows `frame()` ({x, bottom, w, h}). */
  const highlight = (world, frame, label) => {
    const el = document.createElement("div");
    el.className = "ai-box";
    const tag = document.createElement("span");
    tag.className = "ai-box__label";
    tag.textContent = label;
    el.appendChild(tag);
    world.container.appendChild(el);
    let removed = false;
    world.every(() => {
      if (removed) return false;
      const f = frame();
      if (f) {
        el.style.width = `${f.w.toFixed(0)}px`;
        el.style.height = `${f.h.toFixed(0)}px`;
        el.style.transform = `translate3d(${(f.x - f.w / 2).toFixed(1)}px, ${(f.bottom - f.h).toFixed(1)}px, 0)`;
      }
      return true;
    });
    return {
      remove() {
        removed = true;
        el.remove();
      },
    };
  };

  const elfFrame = (elf) => () => {
    const s = elf.scale;
    return { x: elf.x, bottom: elf.groundY - elf.y + 6, w: ELF_W * s + 16, h: ELF_H * s + 14 };
  };

  /** Water rising on one side of the screen. */
  const makeWater = (world, left) => {
    const el = document.createElement("div");
    el.className = `flood flood--${left ? "left" : "right"}`;
    world.container.appendChild(el);
    return {
      rise() {
        requestAnimationFrame(() => {
          el.classList.add("is-up");
          el.style.height = `${(22 + 34 * world.baseScale).toFixed(0)}px`;
        });
      },
      recede() {
        el.style.height = "0px";
      },
      remove() {
        el.classList.remove("is-up");
        el.classList.add("is-gone");
        setTimeout(() => el.remove(), 3200);
      },
    };
  };

  // ---- Solo ------------------------------------------------------------------------
  /** A quote (meme, mushroom fact, game line …) by elves tagged "quotes", holding their quoteProp. */
  function* quote(elf) {
    const line = elf.own("quote");
    if (!line) return;
    elf.hold(elf.quoteProp || elf.prop || null);
    elf.setAnim("talk");
    elf.say(line, 3.4);
    yield* wait(2.4);
    elf.setAnim("cheer");
    yield* wait(0.8);
    elf.setAnim("idle");
    elf.hold(null);
  }

  function* muse(elf) {
    const line = elf.own("musing");
    if (!line) return;
    if (elf.prop) elf.hold(elf.prop);
    elf.setAnim("talk");
    elf.say(line, 3.6);
    yield* wait(2.6);
    elf.setAnim("idle");
    yield* wait(1.2);
    elf.hold(null);
  }

  function* sneeze(elf) {
    elf.setAnim("shiver");
    yield* wait(0.5);
    const head = elf.headPoint();
    elf.world.snow.burst(head.x + elf.facing * 24 * elf.scale, head.y, { count: 8, speed: 120 });
    elf.say(elf.world.sharedLine("sneeze"), 1.8);
    elf.world.elves
      .filter((e) => e !== elf && e.visible && Math.abs(e.x - elf.x) < 130 * elf.world.baseScale)
      .forEach((e) => e.feel("concerned", 2.2));
    elf.setAnim("idle");
    yield* wait(1);
  }

  // ---- Streuselbrötchen ------------------------------------------------------------
  function* streuselStory(w, lead, guests) {
    const cast = [lead, ...guests];
    enlist(cast);
    try {
      lead.hold("streusel");
      lead.setAnim("cheer");
      speak(lead, L(lead, "streuselCall"), 2.8);
      yield* wait(0.8);
      guests.forEach((g, i) => {
        const side = i % 2 ? 1 : -1;
        const x = lead.x + side * (58 + Math.floor(i / 2) * 46) * w.baseScale;
        go(
          g,
          (function* join() {
            yield* wait(i * 0.3);
            yield* walkTo(g, x, 150);
            g.face(lead.x);
          })()
        );
      });
      yield* sync(guests, 10);
      for (const g of guests) {
        if (lost(g)) continue;
        g.hold("streusel");
        g.setAnim("cheer");
        speak(g, L(g, "agreeStreusel"), 2.4);
        yield* wait(0.8);
      }
      cast.forEach((e) => anim(e, "talk"));
      for (const e of cast) {
        if (lost(e)) continue;
        const hand = e.handPoint();
        w.snow.burst(hand.x, hand.y, { count: 4, speed: 60 });
      }
      yield* wait(0.8);
      const outsider = shuffle(w.elves.filter((e) => e.available && !e.has("aachen") && !cast.includes(e)))[0];
      if (outsider) {
        outsider.face(lead.x);
        remark(outsider, w.sharedLine("streuselWhat"), 2.6);
        yield* wait(2.4);
        const local = pick(cast.filter((e) => !lost(e)));
        if (local) {
          local.face(outsider.x);
          speak(local, L(local, "streuselAnswer"), 2.8);
        }
      }
      yield* wait(2);
      cast.forEach((e) => anim(e, "cheer"));
      yield* wait(0.8);
    } finally {
      wrap(cast);
    }
  }

  // ---- Masks -----------------------------------------------------------------------
  function* maskStory(w, lead, sneezer) {
    const targets = nearestTo(othersAvailable(w, [lead]), sneezer.x).slice(0, 3);
    const cast = [lead, ...targets];
    enlist(cast);
    const masked = [];
    try {
      yield* wait(0.5);
      lead.face(sneezer.x);
      lead.setMask(true);
      masked.push(lead);
      lead.setAnim("talk");
      speak(lead, L(lead, "mask"), 3);
      yield* wait(2.6);
      let yes = 0;
      let asked = 0;
      for (const t of targets) {
        if (lost(lead)) return;
        if (lost(t)) continue;
        const side = t.x > lead.x ? -1 : 1;
        go(lead, walkTo(lead, t.x + side * 62 * w.baseScale, 110));
        yield* sync([lead], 8);
        if (lost(lead)) return;
        if (lost(t)) continue;
        lead.face(t.x);
        t.face(lead.x);
        lead.setAnim("talk");
        speak(lead, L(lead, "encourage"), 2.2);
        yield* wait(1.7);
        lead.setAnim("idle");
        if (lost(t)) continue;
        asked += 1;
        if (chance(0.7)) {
          yes += 1;
          t.setMask(true);
          masked.push(t);
          t.setAnim("cheer");
          speak(t, w.sharedLine("maskYes"), 2);
        } else {
          speak(t, w.sharedLine("maskNo"), 2);
          const myth = w.elves.find((e) => e.has("disinfo") && e.own("maskMyth") && !cast.includes(e) && e.visible);
          if (myth && chance(0.7)) w.later(1.2, () => remark(myth, L(myth, "maskMyth"), 3));
        }
        yield* wait(1.6);
        anim(t, "idle");
      }
      if (asked && !lost(lead)) {
        lead.setAnim("talk");
        speak(lead, L(lead, "compliance", { p: Math.round((yes / asked) * 100) }), 3.2);
        yield* wait(2.8);
        const modeller = w.elves.find((e) => e.has("abm") && !cast.includes(e) && e.visible);
        if (modeller) w.later(0.2, () => remark(modeller, L(modeller, "outbreak"), 3));
        const partner = w.elves.find((e) => e.own("jointModel") && !cast.includes(e) && e.visible);
        if (partner) w.later(2.8, () => remark(partner, L(partner, "jointModel"), 3));
      }
    } finally {
      wrap(cast);
      if (masked.length) {
        w.later(14, () => {
          masked.forEach((e) => e.setMask(false));
          remark(lead, L(lead, "maskOff"), 2.8);
        });
      }
    }
  }

  // ---- Baking & helping ------------------------------------------------------------
  function* bakeStory(w, baker, guests) {
    const cast = [baker, ...guests];
    enlist(cast);
    try {
      baker.hold("🥣");
      baker.setAnim("work");
      for (let i = 0; i < 3; i++) {
        yield* wait(0.8);
        if (lost(baker)) return;
        const hand = baker.handPoint();
        w.floater(hand.x, hand.y - 20 * baker.scale, pick(["♨️", "✨", "🧈", "🥚"]));
      }
      baker.hold(chance(0.6) ? "🍪" : "🍰");
      baker.setAnim("cheer");
      speak(baker, L(baker, "bake"), 3);
      yield* hop(baker, 420);
      guests.forEach((g, i) => {
        const side = i % 2 ? 1 : -1;
        go(g, walkTo(g, baker.x + side * (60 + Math.floor(i / 2) * 46) * w.baseScale, 160));
      });
      yield* sync(guests, 10);
      for (const g of guests) {
        if (lost(baker)) return;
        if (lost(g)) continue;
        baker.face(g.x);
        g.face(baker.x);
        g.hold("🍪");
        g.setAnim("cheer");
        speak(g, L(g, "cookieThanks", { name: baker.name }), 2.8, true);
        yield* wait(1.2);
        anim(g, "talk");
      }
      yield* wait(2);
      cast.forEach((e) => anim(e, "cheer"));
      yield* wait(0.8);
    } finally {
      wrap(cast);
    }
  }

  function* helpStory(w, helper, fallen) {
    enlist([helper]);
    try {
      yield* wait(0.5);
      const side = fallen.x > helper.x ? -1 : 1;
      go(helper, walkTo(helper, fallen.x + side * 58 * w.baseScale, 170));
      yield* sync([helper], 8);
      if (lost(helper)) return;
      helper.face(fallen.x);
      helper.setAnim("talk");
      speak(helper, L(helper, "help"), 2.6);
      yield* wait(1.3);
      if (fallen.visible && !fallen.dragging) {
        fallen.shakeOffSnow();
        fallen.face(helper.x);
        remark(fallen, w.sharedLine("helped"), 2.2);
      }
      anim(helper, "cheer");
      yield* wait(1.2);
    } finally {
      wrap([helper]);
    }
  }

  // ---- Search and rescue with AI highlighting ------------------------------------
  function* sarStory(w, spotter, model) {
    const cast = [spotter, model];
    enlist(cast);
    let box = null;
    try {
      spotter.hold("🔭");
      speak(spotter, L(spotter, "search"), 2.4);
      go(spotter, lookAround(spotter));
      yield* wait(1.2);
      model.hold("💻");
      model.setAnim("work");
      speak(model, L(model, "search"), 2.4);
      yield* wait(2.4);
      if (lost(spotter) || lost(model)) return;

      const others = w.elves.filter((e) => !cast.includes(e) && e.visible && !e.airborne && !e.dragging);
      const sleepers = others.filter((e) => e.sleeping);
      const target = sleepers.length ? pick(sleepers) : pick(others);
      const real = Boolean(target) && chance(sleepers.length ? 0.85 : 0.6);
      const conf = Math.round(real ? rand(81, 97) : rand(52, 71));
      if (real) {
        box = highlight(w, elfFrame(target), `${conf} %`);
      } else {
        // A false positive: the snowman, or just a lumpy bit of snow
        const sm = w.snowman && !w.snowman.removed ? w.snowman : null;
        const spotX = sm ? sm.x : rand(0.15, 0.85) * w.width;
        const frame = () => {
          const s = w.baseScale * (sm ? 1 - sm.depth * 0.2 : 0.9);
          const bottom = sm ? w.groundY(sm.depth) + 4 : w.groundY(0.5) + 4;
          return { x: spotX, bottom, w: (sm ? 110 : 80) * s, h: (sm ? 160 : 60) * s };
        };
        box = highlight(w, frame, `${conf} %`);
      }
      model.setAnim("cheer");
      speak(model, L(model, "detect", { c: conf }), 2.6);
      yield* wait(2.2);
      if (lost(spotter)) return;

      if (real) {
        speak(spotter, L(spotter, "found"), 2.2);
        const side = spotter.x < target.x ? -1 : 1;
        go(spotter, walkTo(spotter, target.x + side * 62 * w.baseScale, 160));
        go(model, walkTo(model, target.x + side * 110 * w.baseScale, 150));
        yield* sync(cast, 9);
        if (lost(spotter)) return;
        spotter.face(target.x);
        if (!lost(model)) model.face(target.x);
        if (canBeRescued(target)) {
          target.stop();
          target.run(rescued(target), "react");
        }
        yield* wait(1.6);
        box.remove();
        box = null;
        spotter.setAnim("cheer");
        speak(spotter, L(spotter, "rescueDone"), 2.8);
        yield* wait(1.8);
      } else {
        yield* wait(0.4);
        if (!lost(model)) spotter.face(model.x);
        spotter.setAnim("talk");
        speak(spotter, L(spotter, "falseAlarm"), 3.6);
        yield* wait(3.2);
        box.remove();
        box = null;
        anim(spotter, "idle");
        anim(model, "work");
        speak(model, L(model, "retrain"), 2.6);
        yield* wait(2.2);
      }
    } finally {
      if (box) box.remove();
      wrap(cast);
    }
  }

  // ---- A rumour spreads ------------------------------------------------------------
  function* rumourStory(w, spreader, believers, debunker, checker) {
    const chain = [spreader, ...believers];
    const cast = [...chain, debunker, ...(checker ? [checker] : [])];
    enlist(cast);
    const fooled = [];
    const fool = (e) => {
      e.el.classList.add("is-misinformed");
      e.feel("concerned", 3);
      fooled.push(e);
      emojiAbove(e, "❗");
    };
    try {
      debunker.hold("📰");
      spreader.setAnim("talk");
      speak(spreader, w.sharedLine("rumours"), 3.4);
      fool(spreader);
      yield* wait(3);
      for (let i = 1; i < chain.length; i++) {
        const from = chain[i - 1];
        const to = chain[i];
        if (lost(from) || lost(to)) break;
        from.setAnim("idle");
        const side = from.x < to.x ? -1 : 1;
        go(from, walkTo(from, to.x + side * 58 * w.baseScale, 100));
        yield* sync([from], 9);
        if (lost(from) || lost(to)) break;
        from.face(to.x);
        to.face(from.x);
        from.setAnim("talk");
        speak(from, w.sharedLine("whisper"), 1.6);
        yield* wait(1.5);
        anim(from, "idle");
        if (lost(to)) break;
        to.setAnim("cheer");
        speak(to, w.sharedLine("believe"), 2.2);
        fool(to);
        yield* wait(1.9);
        anim(to, "idle");
        if (i === 1) {
          const modeller = w.elves.find((e) => e.has("abm") && !cast.includes(e) && e.visible);
          if (modeller && chance(0.6)) remark(modeller, L(modeller, "outbreak"), 3);
        }
      }

      if (lost(debunker)) return;
      const group = chain.filter((e) => !lost(e));
      if (!group.length) return;
      const cx = group.reduce((sum, e) => sum + e.x, 0) / group.length;
      const side = debunker.x < cx ? -1 : 1;
      const edge = side < 0 ? Math.min(...group.map((e) => e.x)) : Math.max(...group.map((e) => e.x));
      go(debunker, walkTo(debunker, edge + side * 62 * w.baseScale, 150));
      if (checker) go(checker, walkTo(checker, edge + side * 112 * w.baseScale, 140));
      yield* sync(checker ? [debunker, checker] : [debunker], 10);
      if (lost(debunker)) return;
      debunker.face(cx);
      group.forEach((e) => !lost(e) && e.face(debunker.x));
      debunker.setAnim("talk");
      speak(debunker, L(debunker, "debunk"), 3);
      yield* wait(2.8);
      anim(debunker, "idle");
      if (checker && !lost(checker)) {
        checker.face(cx);
        checker.hold("💻");
        checker.setAnim("work");
        yield* wait(1.3);
        checker.setAnim("cheer");
        speak(checker, L(checker, "factcheck"), 3);
        fooled.forEach((e) => !lost(e) && emojiAbove(e, "✅"));
        yield* wait(2.4);
      }
      for (const e of fooled) {
        e.el.classList.remove("is-misinformed");
        if (lost(e)) continue;
        speak(e, w.sharedLine("corrected"), 2.2);
        yield* wait(0.7);
      }
      yield* wait(1.4);
      anim(debunker, "talk");
      speak(debunker, L(debunker, "explain"), 3.2);
      yield* wait(2.8);
    } finally {
      fooled.forEach((e) => e.el.classList.remove("is-misinformed"));
      wrap(cast);
    }
  }

  // ---- Lecture & model calibration -------------------------------------------------
  function* lectureStory(w, teacher, students, quiz) {
    const cast = [teacher, ...students];
    enlist(cast);
    try {
      const [intro, question] = quiz;
      teacher.hold("📋");
      teacher.setAnim("wave");
      speak(teacher, intro, 3);
      const dir = teacher.x < w.width / 2 ? 1 : -1; // students sit on the roomier side
      students.forEach((st, i) => go(st, walkTo(st, teacher.x + dir * (78 + i * 48) * w.baseScale, 140)));
      yield* sync(students, 10);
      if (lost(teacher)) return;
      students.forEach((st) => {
        if (lost(st)) return;
        st.face(teacher.x);
        st.setAnim("crouch");
      });
      teacher.face(teacher.x + dir * 10);
      teacher.setAnim("talk");
      speak(teacher, question, 3.4);
      yield* wait(3.2);
      let wrong = null;
      for (const st of students) {
        if (lost(st)) continue;
        const yes = chance(0.3);
        st.setAnim(yes ? "cheer" : "idle");
        speak(st, w.sharedLine(yes ? "studentYes" : "studentNo"), 2);
        if (yes && !wrong) wrong = st;
        yield* wait(1);
      }
      yield* wait(0.6);
      if (lost(teacher)) return;
      if (wrong) {
        teacher.face(wrong.x);
        teacher.setAnim("hit");
        speak(teacher, L(teacher, "quizWrong"), 3);
      } else {
        teacher.setAnim("cheer");
        speak(teacher, L(teacher, "quizRight"), 2.8);
        students.forEach((st) => anim(st, "cheer"));
      }
      yield* wait(2.6);
    } finally {
      wrap(cast);
    }
  }

  function* calibrateStory(w, modeller, agents) {
    const cast = [modeller, ...agents];
    enlist(cast);
    try {
      modeller.hold("📈");
      modeller.setAnim("talk");
      speak(modeller, L(modeller, "calibrate"), 3.2);
      yield* wait(2.2);
      agents.forEach((a) =>
        go(
          a,
          (function* roam() {
            yield* walkTo(a, rand(0.1, 0.9) * w.width, rand(60, 110));
            yield* walkTo(a, rand(0.1, 0.9) * w.width, rand(60, 110));
          })()
        )
      );
      anim(modeller, "work");
      let t = 0;
      let gear = 0.4;
      while (t < 12 && !agents.every(idle)) {
        const dt = yield;
        t += dt;
        gear -= dt;
        if (gear <= 0 && !lost(modeller)) {
          emojiAbove(modeller, pick(["⚙️", "📊", "🧮"]));
          gear = 0.9;
        }
      }
      if (lost(modeller)) return;
      modeller.setAnim("talk");
      speak(modeller, L(modeller, "feedbackAsk"), 3);
      yield* wait(1.8);
      let up = 0;
      let down = 0;
      for (const a of agents) {
        if (lost(a)) continue;
        a.face(modeller.x);
        const good = chance(0.6);
        if (good) up += 1;
        else down += 1;
        const emoji = w.sharedLine(good ? "thumbsUp" : "thumbsDown");
        speak(a, emoji, 1.6);
        emojiAbove(a, emoji);
        yield* wait(0.6);
      }
      yield* wait(1);
      if (lost(modeller)) return;
      modeller.setAnim(up >= down ? "cheer" : "idle");
      speak(modeller, L(modeller, up >= down ? "feedbackGood" : "feedbackBad"), 2.8);
      yield* wait(2.4);
    } finally {
      wrap(cast);
    }
  }


  // ---- NH90 rescue helicopter ------------------------------------------------------
  // German Navy SAR NH90, side view facing right (mirrored when flying left).
  const HELI_SVG = `<svg viewBox="0 0 180 70">
      <path class="heli__body" d="M30 30 L4 24 L4 31 L30 41 Z" />
      <path class="heli__body" d="M4 25 L0 8 L9 8 L14 27 Z" />
      <circle class="heli__tail" cx="6" cy="13" r="7" />
      <path class="heli__body" d="M30 32 Q34 18 62 18 L122 18 Q150 18 158 34 Q160 47 146 50 L46 50 Q30 50 30 38 Z" />
      <path class="heli__glass" d="M130 22 Q148 22 154 34 L130 34 Z" />
      <rect class="heli__glass" x="70" y="24" width="12" height="9" rx="2" />
      <rect class="heli__glass" x="88" y="24" width="12" height="9" rx="2" />
      <image class="heli__face" x="71.5" y="24" width="9" height="9" preserveAspectRatio="xMidYMid slice" />
      <image class="heli__face" x="89.5" y="24" width="9" height="9" preserveAspectRatio="xMidYMid slice" />
      <rect class="heli__door" x="104" y="22" width="18" height="26" rx="2" />
      <rect class="heli__band" x="46" y="38" width="52" height="7" />
      <text class="heli__text" x="52" y="44.5">SAR</text>
      <path class="heli__winch" d="M112 22 L124 16 L124 24" />
      <circle class="heli__wheel" cx="62" cy="54" r="3.5" />
      <circle class="heli__wheel" cx="132" cy="54" r="3.5" />
      <rect class="heli__body" x="88" y="10" width="7" height="9" />
      <ellipse class="heli__rotor" cx="91" cy="9" rx="82" ry="2.4" />
    </svg>`;

  /** A helicopter the scene steers with flyTo(); its winch cable can lift an elf. */
  const makeHeli = (w, fromLeft) => {
    const s = w.baseScale * 1.15;
    const el = document.createElement("div");
    el.className = "heli";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = HELI_SVG;
    const cable = document.createElement("div");
    cable.className = "winch-cable";
    w.container.append(cable, el);
    const heli = { s, x: fromLeft ? -120 * s : w.width + 120 * s, y: w.height * 0.42, dir: fromLeft ? 1 : -1, cable: 0, gone: false };
    // Passengers look out of the two cabin windows: the face photo as a square
    const windows = [...el.querySelectorAll(".heli__face")];
    const seated = new Map();
    /** Puts the elf's face in a free window (no photo: the window stays empty). */
    heli.board = (v) => {
      const pane = windows.find((p) => ![...seated.values()].includes(p));
      if (!pane || !v.img?.src || v.el.classList.contains("elf--no-photo")) return;
      pane.setAttribute("href", v.img.src);
      pane.classList.add("is-seated");
      seated.set(v, pane);
    };
    /** Empties the elf's window again. */
    heli.leave = (v) => {
      const pane = seated.get(v);
      if (!pane) return;
      pane.classList.remove("is-seated");
      pane.removeAttribute("href");
      seated.delete(v);
    };
    /** Tints the elf's window green (airsick) or back. */
    heli.sick = (v, on = true) => {
      const pane = seated.get(v);
      if (pane) pane.classList.toggle("is-sick", on);
    };
    /** Where the winch cable leaves the door. */
    heli.hook = () => ({ x: heli.x + heli.dir * (124 - 90) * s, y: heli.y + (24 - 35) * s });
    w.every(() => {
      if (heli.gone) {
        el.remove();
        cable.remove();
        return false;
      }
      const flip = heli.dir < 0 ? " scaleX(-1)" : "";
      // heli.shake (0–1): turbulence, the helicopter jolts and rocks (not with reduced motion)
      const t = w.time;
      const jolt = heli.shake && !w.reducedMotion ? heli.shake : 0;
      const jx = jolt * (Math.sin(t * 23) + Math.sin(t * 37)) * 3 * s;
      const jy = jolt * (Math.sin(t * 19) + Math.sin(t * 31)) * 4 * s;
      const rock = jolt * Math.sin(t * 13) * 5;
      const tilt = heli.moving || jolt ? ` rotate(${((heli.moving ? heli.dir * 4 : 0) + rock).toFixed(1)}deg)` : "";
      el.style.transform = `translate3d(${(heli.x - 90 + jx).toFixed(1)}px, ${(heli.y - 35 + jy).toFixed(1)}px, 0) scale(${s.toFixed(3)})${flip}${tilt}`;
      const hook = heli.hook();
      cable.style.transform = `translate3d(${hook.x.toFixed(1)}px, ${hook.y.toFixed(1)}px, 0)`;
      cable.style.height = `${Math.max(0, heli.cable).toFixed(1)}px`;
      return true;
    });
    heli.flyTo = function* flyTo(tx, ty, speed = 260) {
      heli.moving = true;
      while (true) {
        const dt = yield;
        const dx = tx - heli.x;
        const dy = ty - heli.y;
        const dist = Math.hypot(dx, dy);
        if (Math.abs(dx) > 2) heli.dir = Math.sign(dx);
        const step = Math.min(dist, Math.max(40, Math.min(speed, dist * 2.2)) * dt);
        if (dist < 2) break;
        heli.x += (dx / dist) * step;
        heli.y += (dy / dist) * step;
      }
      heli.moving = false;
    };
    return heli;
  };

  /** An elf in the water: waves its arms and calls for help, bobbing a little. */
  function* drowning(elf) {
    const w = elf.world;
    elf.sleeping = false;
    elf.hold(null);
    elf.setAnim("wave");
    elf.say(w.sharedLine("help"), 2.4, "", false);
    let t = 0;
    let next = 2.8;
    while (t < 40) {
      const dt = yield;
      t += dt;
      elf.y = 4 + Math.sin(t * 3) * 3;
      next -= dt;
      if (next <= 0) {
        elf.say(w.sharedLine("help"), 2.2, "", false);
        next = rand(2.6, 3.6);
      }
    }
    elf.y = 0;
  }


  // ---- DGzRS rescue boat -------------------------------------------------------------
  const BOAT_SVG = `<svg viewBox="0 0 140 60">
      <path class="boat__hull" d="M6 34 L134 30 Q128 48 112 52 L22 52 Q10 50 6 34 Z" />
      <path class="boat__stripe" d="M9 40 L131 37 L127 44 L13 46 Z" />
      <rect class="boat__cabin" x="44" y="14" width="50" height="18" rx="3" />
      <rect class="boat__glass" x="50" y="18" width="38" height="6" rx="1.5" />
      <rect class="boat__mast" x="66" y="3" width="3" height="12" />
      <circle class="boat__light" cx="67.5" cy="3" r="2.6" />
      <text class="boat__text" x="30" y="44">SEENOTRETTER</text>
    </svg>`;

  /** A rescue boat on the flood water; sailTo() moves it, deckY() is where elves stand. */
  const makeBoat = (w, fromLeft, surface) => {
    const s = w.baseScale * 1.1;
    const el = document.createElement("div");
    el.className = "boat";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = BOAT_SVG;
    w.container.appendChild(el);
    const boat = { s, x: fromLeft ? -90 * s : w.width + 90 * s, y: surface + 4 - 12 * s, dir: fromLeft ? 1 : -1, t: 0, gone: false, moving: false };
    boat.deckY = () => boat.y + 4 * s + Math.sin(boat.t * 2) * 2;
    let spray = 0;
    w.every((dt) => {
      if (boat.gone) {
        el.remove();
        return false;
      }
      boat.t += dt;
      const rock = Math.sin(boat.t * 2.4) * 2;
      const flip = boat.dir < 0 ? " scaleX(-1)" : "";
      el.style.transform = `translate3d(${(boat.x - 70).toFixed(1)}px, ${(boat.y - 30 + Math.sin(boat.t * 2) * 2).toFixed(1)}px, 0) rotate(${rock.toFixed(1)}deg) scale(${s.toFixed(3)})${flip}`;
      spray -= dt;
      if (boat.moving && spray <= 0) {
        w.snow.burst(boat.x - boat.dir * 58 * s, surface + 4, { count: 3, speed: 70 });
        spray = 0.15;
      }
      return true;
    });
    boat.sailTo = function* sailTo(tx, speed = 120) {
      boat.moving = true;
      while (true) {
        const dt = yield;
        const dx = tx - boat.x;
        if (Math.abs(dx) < 2) break;
        boat.dir = Math.sign(dx);
        boat.x += Math.sign(dx) * Math.min(Math.abs(dx), Math.max(30, Math.min(speed, Math.abs(dx) * 1.8)) * dt);
      }
      boat.moving = false;
    };
    return boat;
  };

  /** The boat picks up each elf in the water and drops it at the water's edge. */
  function* boatRescue(w, victims, caller, safeX, waterLeft) {
    const surface = w.height - (22 + 34 * w.baseScale);
    const boat = makeBoat(w, waterLeft, surface);
    const shore = waterLeft ? 1 : -1; // direction of dry land
    const dropX = waterLeft ? w.width * 0.4 : w.width * 0.6;
    try {
      for (const v of victims) {
        if (!v.visible || v.dragging || v.airborne) continue;
        yield* boat.sailTo(v.x - boat.dir * 12 * boat.s, 130);
        // Climb aboard
        v.stop();
        v.dragging = true;
        v.setAnim("cheer");
        v.say(w.sharedLine("aboard"), 2, "", false);
        const ride = () => {
          v.x = boat.x - boat.dir * 14 * boat.s;
          return Math.max(0, v.groundY - boat.deckY());
        };
        const y0 = v.y;
        for (let t = 0; t < 0.45; ) {
          t += yield;
          const k = Math.min(1, t / 0.45);
          v.y = y0 + (ride() - y0) * k + Math.sin(k * Math.PI) * 30;
        }
        // Ride to the edge of the water
        const sail = boat.sailTo(dropX - shore * 50 * boat.s, 110);
        sail.next();
        while (!sail.next(yield).done) v.y = ride();
        v.y = ride();
        // Jump ashore and walk to the assembly point
        v.dragging = false;
        v.airborne = true;
        v.vx = shore * 170;
        v.vy = 520;
        v.face(v.x + shore * 10);
        v.run(
          (function* ashore() {
            yield;
            while (v.airborne) yield;
            v.vx = 0;
            v.setAnim("cheer");
            v.say(w.sharedLine("savedBoat"), 2.6, "", false);
            yield* wait(1.2);
            yield* phonesOff(v);
            yield* walkTo(v, safeX + rand(-40, 40) * w.baseScale, 120);
          })(),
          "rescued"
        );
        yield* wait(0.8);
      }
      if (!lost(caller)) {
        caller.hold(null);
        caller.setAnim("cheer");
        speak(caller, L(caller, "boatThanks"), 3);
      }
      yield* boat.sailTo(waterLeft ? -120 * boat.s : w.width + 120 * boat.s, 140);
    } finally {
      victims.forEach((v) => {
        if (v.dragging && !v.airborne) {
          v.dragging = false;
          v.y = 0;
        }
      });
      boat.gone = true;
    }
  }

  /**
   * The SAR elves call the DGzRS (124 124 from a mobile phone reaches the
   * Seenotleitung Bremen). Either the DGzRS sends a rescue boat, or the NH90
   * of the Navy's MFG 5 is requested and winches the elves out of the water.
   */
  function* waterRescue(w, victims, callers, safeX, mode, waterLeft) {
    const [caller, second] = callers;
    victims.forEach((v) => {
      v.stop();
      v.run(drowning(v), "drowning");
    });
    yield* wait(1);
    caller.face(victims[0].x);
    caller.hold("📻");
    caller.setAnim("talk");
    const helper = second && !lost(second) ? second : null;
    speak(caller, helper ? L(caller, "mayday", { name: helper.name }) : L(caller, "maydaySelf"), 3.6);
    yield* wait(3.2);
    anim(caller, "idle");
    const phone = helper || caller;
    if (!lost(phone)) {
      phone.hold("📱");
      phone.setAnim("talk");
      speak(phone, L(phone, mode === "boat" ? "boatCall" : "heliCall"), 3.6);
      yield* wait(3);
      anim(phone, "idle");
    }
    if (mode === "boat") {
      yield* boatRescue(w, victims, caller, safeX, waterLeft);
      return;
    }
    const heli = makeHeli(w, victims[0].x > w.width / 2);
    const hoverY = (v) => v.groundY - 300 * v.scale;
    try {
      for (const v of victims) {
        if (!v.visible || v.dragging || v.airborne) continue;
        yield* heli.flyTo(v.x - heli.dir * 34 * heli.s, hoverY(v), 300);
        // Lower the cable to the elf's hat
        const top = () => v.groundY - v.y - ELF_H * v.scale + 8;
        while (heli.cable < top() - heli.hook().y) {
          heli.cable += (yield) * 140;
        }
        // Hook on and winch up
        v.stop();
        v.dragging = true;
        v.y = Math.max(0, v.y);
        v.setAnim("dangle");
        v.say(w.sharedLine("winched"), 2.4, "", false);
        const lift = () => {
          const hook = heli.hook();
          v.x = hook.x;
          v.y = Math.max(0, v.groundY - (hook.y + heli.cable) - ELF_H * v.scale + 8);
        };
        while (heli.cable > 46 * heli.s) {
          heli.cable -= (yield) * 70;
          lift();
        }
        // Fly to the assembly point and set the elf down there
        const target = safeX + rand(-40, 40) * w.baseScale;
        heli.moving = true;
        const fly = heli.flyTo(target - heli.dir * 34 * heli.s, hoverY(v), 220);
        fly.next();
        while (!fly.next(yield).done) lift();
        while (v.y > 0.5) {
          heli.cable += (yield) * 110;
          lift();
        }
        v.y = 0;
        v.dragging = false;
        v.run(
          (function* saved() {
            v.setAnim("cheer");
            v.say(w.sharedLine("saved"), 2.6, "", false);
            yield* hop(v, 380);
            yield* wait(1.4);
            yield* phonesOff(v);
          })(),
          "rescued"
        );
        while (heli.cable > 0) heli.cable -= (yield) * 160;
        heli.cable = 0;
      }
      if (!lost(caller)) {
        caller.hold(null);
        caller.setAnim("cheer");
        speak(caller, L(caller, "heliThanks"), 3);
      }
      const exit = heli.dir > 0 ? w.width + 200 : -200;
      yield* heli.flyTo(exit, w.height * 0.1, 320);
    } finally {
      victims.forEach((v) => {
        if (v.dragging && !v.airborne) {
          v.dragging = false;
          v.y = 0;
        }
      });
      heli.gone = true;
    }
  }

  // ---- Flood drill -----------------------------------------------------------------
  /**
   * Starts the drill. Sometimes (or always with forceVictim) one elf misses
   * the warning and ends up in the water – then the NH90 may come.
   */
  const startFlood = (w, lead, opener, rescue = null) => {
    const forceVictim = Boolean(rescue);
    // Staged (admin) rescues: wake the nappers, so only the chosen elf ends up in the water
    if (forceVictim) w.elves.forEach((e) => e.sleeping && !e.airborne && !e.dragging && e.stop());
    const vis = withTag(w, "vis", [lead]);
    const evacuees = othersAvailable(w, [lead, vis]);
    if (evacuees.length < 2) return false;
    w.sceneAt.flood = w.time;
    const pool = evacuees.filter((e) => !e.has("sar"));
    const victim = pool.length && (forceVictim || chance(0.3)) ? pick(pool) : null;
    w.story(floodStory(w, lead, vis, evacuees, opener, victim, rescue), "flood");
    return true;
  };

  function* floodStory(w, lead, vis, evacuees, opener, victim, rescue) {
    const staff = vis ? [lead, vis] : [lead];
    const everyone = [...evacuees, ...staff];
    const cast = everyone;
    enlist(cast);
    const waterLeft = chance(0.5);
    const point = waterLeft ? w.width * 0.8 : w.width * 0.2;
    const water = makeWater(w, waterLeft);
    const total = w.elves.filter((e) => e.visible).length;
    const gap = Math.min(50 * w.baseScale, (w.width * 0.45) / everyone.length);
    const slot = (i) => clamp(point + (i - everyone.length / 2) * gap, 40, w.width - 40);
    const near = (e) => Math.abs(e.x - point) < (everyone.length / 2 + 2) * gap + 30;
    const board = vis || lead;
    try {
      lead.hold("📣");
      lead.setAnim("wave");
      speak(lead, L(lead, opener), 3);
      water.rise();
      evacuees.forEach((e) => e.feel("concerned", 4));
      // From now on nobody walks into the water – except whoever is in it already
      // or misses the warning: they will be rescued.
      w.setWater({ left: waterLeft, x1: waterLeft ? -1e4 : w.width * 0.53, x2: waterLeft ? w.width * 0.47 : 1e4 });
      w.elves.forEach((e) => {
        if (e === victim || (!cast.includes(e) && w.inWater(e.x))) e.wetOk = true;
      });
      yield* wait(1.4);
      if (vis) {
        vis.hold("📊");
        speak(vis, L(vis, "dashStart"), 2.6);
      }
      const inWater = (e) => w.inWater(e.x);
      evacuees.forEach((e, i) =>
        go(
          e,
          e === victim
            ? (function* missesTheWarning() {
                // Headphones on, dancing – didn't hear a thing
                e.setHeadphones(true);
                yield* walkTo(e, (waterLeft ? rand(0.12, 0.34) : rand(0.66, 0.88)) * w.width, 90);
                e.setAnim("dance");
                yield* wait(14);
              })()
            : (function* evacuate() {
            yield* wait(rand(0, 1));
            if (chance(0.35)) e.say(w.sharedLine("evacuate"), 1.6, "", false);
            yield* walkTo(e, slot(i), 165);
            e.face(waterLeft ? 0 : w.width);
          })()
        )
      );
      staff.forEach((e, j) => go(e, walkTo(e, slot(evacuees.length + j), 120)));

      // Live dashboard
      let shown = -1;
      let t = 0;
      while (t < 12) {
        const dt = yield;
        t += dt;
        const n = w.elves.filter((e) => e.visible && !e.airborne && near(e)).length;
        if (n !== shown && t > 2) {
          shown = n;
          speak(board, L(board, "dashboard", { n, total }) || `📊 ${n}/${total}`, 1.8);
        }
        if (cast.every(idle)) break;
      }
      if (lost(lead)) return;

      // Someone in the water? If the SAR elves are safe on dry ground, they call
      // MRCC Bremen and the NH90 winches them out. Otherwise someone fetches them.
      const missing = w.elves.filter((e) => e.visible && !near(e) && !e.airborne && !e.dragging);
      const drowningElves = missing.filter(inWater).slice(0, 3);
      const dryMissing = missing.filter((e) => !inWater(e)).slice(0, 2);
      // Everyone in the water gets rescued. The SAR elves on dry ground call
      // (Marthe asks Toni to dial 124 124); if they are in the water themselves,
      // whoever is left on dry ground calls.
      const dry = cast.filter((e) => !lost(e) && !inWater(e));
      const sarDry = dry.filter((e) => e.has("sar")).sort((a, b) => (b.own("mayday") ? 1 : 0) - (a.own("mayday") ? 1 : 0));
      const callers = [...sarDry, ...[lead, vis, ...dry].filter((e) => e && dry.includes(e) && !sarDry.includes(e))];
      if (drowningElves.length && callers.length) {
        lead.setAnim("talk");
        speak(lead, L(lead, "missing", { name: drowningElves[0].name }), 2.8);
        yield* wait(1.8);
        const mode = rescue || (chance(0.5) ? "boat" : "heli");
        yield* waterRescue(w, drowningElves, [...new Set(callers)].slice(0, 2), point, mode, waterLeft);
      }
      // Missing but dry (busy elsewhere): fetch them on foot
      {
        for (const m of dryMissing) {
          if (lost(lead)) return;
          lead.setAnim("talk");
          speak(lead, L(lead, "missing", { name: m.name }), 2.8);
          yield* wait(1.8);
          const sar = cast.find((e) => e.has("sar") && !lost(e));
          const rescuer = sar || lead;
          if (sar) speak(sar, L(sar, "floodSar"), 2.2);
          go(rescuer, walkTo(rescuer, m.x + (m.x < point ? 1 : -1) * 55 * w.baseScale, 170));
          yield* sync([rescuer], 10);
          if (lost(rescuer)) continue;
          if (canBeRescued(m) || (m.social && m.social === m.tie)) {
            m.stop();
            m.run(
              (function* fetched() {
                yield* rescued(m);
                yield* walkTo(m, slot(everyone.length), 160);
              })(),
              "react"
            );
          }
          go(rescuer, walkTo(rescuer, slot(everyone.indexOf(rescuer)), 160));
          yield* sync([rescuer], 10);
        }
      }
      if (lost(lead)) return;
      lead.setAnim("talk");
      speak(lead, L(lead, "stock"), 3.2);
      yield* wait(3);
      water.recede();
      if (vis && !lost(vis)) {
        vis.setAnim("cheer");
        speak(vis, L(vis, "dashDone", { total }), 2.6);
        yield* wait(1.8);
      }
      anim(lead, "cheer");
      speak(lead, L(lead, "done"), 2.8);
      cast.forEach((e) => {
        if (lost(e)) return;
        e.setAnim("cheer");
        e.jump(rand(380, 480));
      });
      yield* wait(1.6);
    } finally {
      if (victim) victim.setHeadphones(false);
      water.remove();
      w.setWater(null);
      wrap(cast);
    }
  }

  // ---- AI detection of Santa's sleigh -------------------------------------------
  const detectSanta = (w, sleigh, model) => {
    const right = chance(0.55);
    const label = w.sharedLine(right ? "santaLabel" : "santaWrong") || "?";
    const conf = Math.round(right ? rand(88, 99) : rand(51, 74));
    w.later(1.8, () => {
      if (sleigh.gone) return;
      const frame = () => ({
        x: sleigh.x,
        bottom: sleigh.y + 35 * sleigh.s + 8,
        w: 220 * sleigh.s + 16,
        h: 70 * sleigh.s + 16,
      });
      const box = highlight(w, frame, `${label} · ${conf} %`);
      w.every(() => {
        if (!sleigh.gone) return true;
        box.remove();
        return false;
      });
      remark(model, L(model, "objectDetect", { label, c: conf }), 3);
      if (right) return;
      const checker = w.elves.find((e) => e !== model && e.has("sar") && e.visible && e.own("santaCheck"));
      if (checker) w.later(2.6, () => remark(checker, L(checker, "santaCheck", { label }), 3.6));
    });
  };

  // ---- Things in the sky: birds, drones, shooting stars ------------------------
  const easeOut = (k) => 1 - (1 - k) * (1 - k);
  const easeIn = (k) => k * k;

  /** An elf that can look up; prefers elves with their own line for `key`. */
  const skyWatcher = (w, key, x, except = null, among = w.elves) => {
    // Not elves in a rescue or a scene, nor one answering the visitor
    const watchers = among.filter(
      (e) => e !== except && e.visible && !e.dragging && !e.airborne && !e.sleeping && !e.protected && !e.responding
    );
    if (!watchers.length) return null;
    const own = watchers.filter((e) => e.own(key));
    const pool = own.length && chance(0.6) ? own : watchers;
    return pick(nearestTo(pool, x).slice(0, 3));
  };

  const lookUp = (w, key, x, except) => {
    const elf = skyWatcher(w, key, x, except);
    if (!elf) return null;
    if (!elf.script) elf.face(x);
    remark(elf, L(elf, key), 3);
    return elf;
  };

  /**
   * Adds an element that `step(t)` moves every frame; step returns
   * {x, y, s, r?, o?, flip?} (x/y = centre) or null when it is done.
   */
  const flyer = (w, html, className, width, height, step) => {
    const el = document.createElement("div");
    el.className = className;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = html;
    w.container.appendChild(el);
    let t = 0;
    w.every((dt) => {
      t += dt;
      const pos = step(t);
      if (!pos) {
        el.remove();
        return false;
      }
      const rotate = pos.r ? ` rotate(${pos.r.toFixed(1)}deg)` : "";
      const flip = pos.flip ? " scaleX(-1)" : "";
      el.style.transform = `translate3d(${(pos.x - width / 2).toFixed(1)}px, ${(pos.y - height / 2).toFixed(1)}px, 0)${rotate} scale(${pos.s.toFixed(3)})${flip}`;
      if (pos.o !== undefined) el.style.opacity = Math.max(0, pos.o).toFixed(2);
      return true;
    });
    return el;
  };

  /** Greetings from the rest of the institute: one free elf calls them out, the nearest two cheer (once per visit, early; admin "greeting"). */
  function* greetCall(elf) {
    elf.setAnim("cheer");
    elf.say(L(elf, "greeting"), 5.5, "", false);
    yield* hop(elf, 380);
    yield* wait(3.2);
    elf.setAnim("idle");
  }

  const greeting = (w) => {
    const free = w.elves.filter((e) => e.available && e.visible && !e.dragging && !e.airborne);
    if (!free.length) return false;
    const caller = pick(free);
    caller.stop();
    caller.run(greetCall(caller), "greet");
    nearestTo(free.filter((e) => e !== caller), caller.x)
      .slice(0, 2)
      .forEach((e, i) => w.later(2.4 + i * 0.7, () => respond(e, caller, L(e, "greetCheer"), "cheer")));
    return true;
  };

  // ---- An elf at the Advent calendar's corner ----
  // Early in a visit one elf walks under the card's folded corner (advent.js), jumps up and
  // dangles from it, trying to pull the calendar open; a neighbour calls it off: the calendar
  // is the visitor's. It shows that something hides behind that corner. Once per visit, in
  // the season only; less often once the visitor has found the calendar. Admin "calendarTug".
  const TUG = { hands: 56, hang: 5.2, maxLift: 420 }; // px from an elf's top to its raised hands (scale 1), seconds on the corner, px it will jump at most

  const frontCorner = () => {
    const corner = document.querySelector(".card__corner--front");
    const card = corner && corner.closest(".card");
    if (!corner || !card || card.classList.contains("is-flipped")) return null;
    const r = corner.getBoundingClientRect();
    // the point the elf's hands hold: the lower edge of the folded corner
    return r.width > 0 ? { el: corner, x: r.left + r.width * 0.5, y: r.bottom - 2 } : null;
  };

  /** Has the visitor opened the calendar on this machine before (advent.js keeps `seen` per year)? */
  const calendarSeen = () => {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("xmas-advent-") && JSON.parse(localStorage.getItem(key)).seen) return true;
      }
    } catch {
      // blocked storage: as if never seen
    }
    return false;
  };

  function* tugCorner(elf, state) {
    const w = elf.world;
    const at = () => frontCorner();
    let corner = at();
    if (!corner) return;
    yield* walkTo(elf, corner.x, 140);
    corner = at();
    if (!corner || Math.abs(elf.x - w.clampX(corner.x, elf)) > 12) return;
    elf.face(corner.x + 40);
    elf.say(L(elf, "calPeek"), 2.4, "", false);
    yield* wait(1.5);
    corner = at();
    const lift = corner ? elf.groundY - corner.y - (ELF_H - TUG.hands) * elf.scale : -1;
    if (!corner || lift > TUG.maxLift) return;
    const up = Math.max(8, lift);
    // the jump: up to the corner, then hanging on to it
    elf.setAnim("dangle");
    for (let t = 0; t < 0.28; ) {
      t += yield;
      const f = Math.min(1, t / 0.28);
      elf.y = up * (1 - (1 - f) * (1 - f));
    }
    elf.y = up;
    state.hanging = true;
    corner.el.classList.add("is-tugged");
    elf.say(L(elf, "calTug"), 3, "", false);
    for (let t = 0; t < TUG.hang; ) {
      t += yield;
      const now = at();
      if (!now) break; // the visitor turned the card over
      elf.y = Math.max(8, elf.groundY - now.y - (ELF_H - TUG.hands) * elf.scale) + Math.sin(t * 9) * 2.5;
    }
    state.hanging = false;
    corner.el.classList.remove("is-tugged");
    // let go and drop
    elf.airborne = true;
    elf.vy = 0;
    while (elf.airborne) yield;
    elf.setAnim("idle");
    w.snow.burst(elf.x, elf.groundY, { count: 8, speed: 110 });
    yield* wait(0.5);
    elf.say(w.recipient ? L(elf, "calSorry", { name: w.recipient }) : L(elf, "calSorryNoName"), 3.4, "", false);
    yield* wait(2.6);
  }

  const calendarTug = (w) => {
    if (!frontCorner()) return false;
    const corner = frontCorner();
    const free = w.elves.filter((e) => e.available && e.visible && !e.dragging && !e.airborne);
    if (!free.length) return false;
    const elf = nearestTo(free, corner.x)[0];
    const state = { hanging: false };
    elf.stop();
    // like an actor in a scene: no gift race, band or other activity takes it off the corner
    // (dragging or tapping it still does)
    elf.social = { kind: "scene", cancelled: false, over: false };
    elf.run(tugCorner(elf, state), "calendar");
    let called = false;
    let hung = 0;
    w.every((dt) => {
      if (elf.task !== "calendar") {
        // pulled off the corner (dragged, tapped, a scene): the corner settles
        corner.el.classList.remove("is-tugged");
        return false;
      }
      if (state.hanging) hung += dt;
      if (!called && hung > 1.5) {
        called = true;
        const able = (e) => e !== elf && e.visible && !e.dragging && !e.airborne && !e.sleeping;
        const caller = nearestTo(w.elves.filter(able), elf.x)[0];
        if (caller) respond(caller, elf, w.recipient ? L(caller, "calHands", { name: w.recipient }) : L(caller, "calHandsNoName"), "wave");
      }
      return true;
    });
    return true;
  };

  /** Once per visit, 9–13 s after the card opens (tried again until an elf is free and no scene runs). */
  const tugEarlyOn = (w) => {
    if (xmasSeason(w) === "after" || (calendarSeen() && !chance(0.35))) return;
    let tugIn = rand(9, 13);
    let tries = 0;
    w.every((dt) => {
      tugIn -= dt;
      if (tugIn > 0) return true;
      if (w.stories === 0 && calendarTug(w)) return false;
      tugIn = 1.5;
      if (w.first.length) return true; // the link's favourites come first: it waits for a gap between them
      return ++tries < 20; // not early any more after half a minute of trying
    });
  };

  const BIRD_SVG = '<svg viewBox="0 0 24 10"><path d="M1 8 Q6 1 12 7 Q18 1 23 8" /></svg>';

  const birds = (w) => {
    const dir = chance(0.5) ? 1 : -1;
    const n = 2 + Math.floor(Math.random() * 4);
    const y0 = rand(0.06, 0.22) * w.height;
    const speed = rand(80, 130) * (w.width < 600 ? 0.8 : 1);
    const s = w.baseScale * rand(0.9, 1.3);
    for (let i = 0; i < n; i++) {
      const lag = i * rand(26, 44) * s;
      const dy = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * rand(10, 18) * s;
      const phase = Math.random() * 6;
      const start = dir > 0 ? -40 - lag : w.width + 40 + lag;
      const el = flyer(w, BIRD_SVG, "bird", 24, 10, (t) => {
        const x = start + dir * speed * t;
        if ((dir > 0 && x > w.width + 60) || (dir < 0 && x < -60)) return null;
        return { x, y: y0 + dy + Math.sin(t * 1.6 + phase) * 6, s, flip: dir < 0 };
      });
      el.firstChild.style.animationDelay = `${(-Math.random()).toFixed(2)}s`;
    }
    w.later(1.6, () => lookUp(w, "birds", w.width / 2));
  };

  const DRONE_SVG = `<svg viewBox="0 0 64 30">
      <path class="drone__frame" d="M8 10 H56 M10 10 V6 M54 10 V6" />
      <ellipse class="drone__rotor" cx="10" cy="5" rx="9" ry="1.6" />
      <ellipse class="drone__rotor" cx="54" cy="5" rx="9" ry="1.6" />
      <rect class="drone__body" x="22" y="8" width="20" height="10" rx="4" />
      <circle class="drone__cam" cx="32" cy="21" r="3.4" />
      <circle class="drone__led" cx="38" cy="11.5" r="1.6" />
    </svg>`;

  const drone = (w) => {
    const dir = chance(0.5) ? 1 : -1;
    const s = w.baseScale * 1.2;
    const hoverX = rand(0.25, 0.75) * w.width;
    const y0 = rand(0.12, 0.26) * w.height;
    const start = dir > 0 ? -80 : w.width + 80;
    const end = dir > 0 ? w.width + 80 : -80;
    const arrive = Math.abs(hoverX - start) / 150;
    const hover = 4.5;
    const leave = Math.abs(end - hoverX) / 190;
    const state = { x: start, y: y0, gone: false };
    flyer(w, DRONE_SVG, "drone", 64, 30, (t) => {
      let x;
      if (t < arrive) x = start + (hoverX - start) * easeOut(t / arrive);
      else if (t < arrive + hover) x = hoverX + Math.sin((t - arrive) * 1.3) * 6;
      else if (t < arrive + hover + leave) x = hoverX + (end - hoverX) * easeIn((t - arrive - hover) / leave);
      else {
        state.gone = true;
        return null;
      }
      state.x = x;
      state.y = y0 + Math.sin(t * 2.2) * 4;
      return { x, y: state.y, s };
    });
    w.later(arrive + 0.4, () => {
      if (state.gone) return;
      const model = w.elves.find((e) => e.has("ai") && e.visible && !e.dragging && e.own("objectDetect"));
      if (!model || !chance(0.45)) {
        lookUp(w, "drone", state.x);
        return;
      }
      const right = chance(0.7);
      const label = w.sharedLine(right ? "droneLabel" : "droneWrong") || "?";
      const conf = Math.round(right ? rand(86, 99) : rand(52, 73));
      const frame = () => ({ x: state.x, bottom: state.y + 15 * s + 8, w: 64 * s + 16, h: 30 * s + 16 });
      const box = highlight(w, frame, `${label} · ${conf} %`);
      w.every(() => {
        if (!state.gone) return true;
        box.remove();
        return false;
      });
      remark(model, L(model, "objectDetect", { label, c: conf }), 3);
      w.later(2.8, () => !state.gone && lookUp(w, "drone", state.x, model));
    });
  };

  /**
   * A shooting star. `at` ({x, y}) starts it there (a double-click in the sky);
   * `wishes` is how many elves make a wish afterwards.
   */
  const star = (w, { at = null, wishes = 1 } = {}) => {
    const dir = at ? (at.x < w.width / 2 ? 1 : -1) : chance(0.5) ? 1 : -1;
    const x0 = at ? at.x : rand(0.15, 0.85) * w.width;
    const y0 = at ? at.y : rand(0.03, 0.15) * w.height;
    const len = rand(260, 420) * (w.width < 600 ? 0.6 : 1);
    const angle = (rand(18, 32) * Math.PI) / 180;
    const dx = Math.cos(angle) * len * dir;
    const dy = Math.sin(angle) * len;
    const deg = ((dir > 0 ? angle : Math.PI - angle) * 180) / Math.PI;
    const T = 1.1;
    // The element is the tail; its head (right end) sits on the path point.
    flyer(w, "", "shooting-star", 0, 0, (t) => {
      if (t > T) return null;
      const k = t / T;
      const o = Math.min(k / 0.12, 1 - Math.max(0, (k - 0.6) / 0.4));
      return { x: x0 + dx * k, y: y0 + dy * k, s: 1, r: deg, o };
    });
    w.later(0.9, () => {
      const seer = lookUp(w, "star", x0);
      if (!seer) return;
      const wished = new Set([seer]);
      for (let i = 0; i < wishes; i++) {
        w.later(2.8 + i * 1.3, () => {
          const pool = w.elves.filter((e) => !wished.has(e));
          const wisher = skyWatcher(w, "wish", seer.x, null, pool);
          if (!wisher) return;
          wished.add(wisher);
          if (!wisher.script) wisher.face(x0);
          remark(wisher, L(wisher, "wish"), 3);
        });
      }
    });
  };

  // ---- A mushroom under the snow ---------------------------------------------------
  // Drawings from André's Pilzmap (assets/images/mushrooms/, 64×64 viewBox). `top` and
  // `cap` (width) are the cap's top edge and width in that viewBox, for the snow on it.
  // Only the fly agaric is poisonous; the others are edible – if you know them for sure.
  const MUSHROOMS = [
    { file: "amanita-muscaria.svg", latin: "Amanita muscaria", de: "Fliegenpilz", en: "Fly agaric", poisonous: true, top: 14.7, cap: 42 },
    { file: "steinpilz.svg", latin: "Boletus edulis", de: "Steinpilz", en: "Porcini", top: 11.8, cap: 43, fact: { de: "Der König der Speisepilze! 👑", en: "The king of edible mushrooms! 👑" } },
    { file: "marone.svg", latin: "Imleria badia", de: "Maronenröhrling", en: "Bay bolete", top: 12.1, cap: 39, fact: { de: "Drück mal drauf – die Poren werden blau! 💙", en: "Press it – the pores turn blue! 💙" } },
    { file: "pfifferling.svg", latin: "Cantharellus cibarius", de: "Pfifferling", en: "Chanterelle", top: 24, cap: 44, fact: { de: "Riecht ein bisschen nach Aprikose! 🍑", en: "Smells a little like apricot! 🍑" } },
    { file: "semmelstoppelpilz.svg", latin: "Hydnum repandum", de: "Semmelstoppelpilz", en: "Hedgehog mushroom", top: 30.5, cap: 40, fact: { de: "Stacheln statt Lamellen – wie ein Igel! 🦔", en: "Spines instead of gills – like a hedgehog! 🦔" } },
    { file: "reizker.svg", latin: "Lactarius deliciosus", de: "Edel-Reizker", en: "Saffron milk cap", top: 28.8, cap: 43, fact: { de: "Seine Milch ist karottenorange! 🥕", en: "Its milk is carrot orange! 🥕" } },
    { file: "fichtenreizker.svg", latin: "Lactarius deterrimus", de: "Fichten-Reizker", en: "False saffron milk cap", top: 29.8, cap: 41, fact: { de: "Wächst immer unter Fichten! 🌲", en: "Always grows under spruces! 🌲" } },
    { file: "krauseglucke.svg", latin: "Sparassis crispa", de: "Krause Glucke", fem: true, en: "Cauliflower fungus", top: 8.5, cap: 32, fact: { de: "Sieht aus wie ein Badeschwamm! 🧽", en: "Looks like a bath sponge! 🧽" } },
    { file: "flockenhexe.svg", latin: "Neoboletus erythropus", de: "Flocken-Hexenröhrling", en: "Scarletina bolete", top: 12.1, cap: 39, fact: { de: "Anschneiden – sofort tiefblau! 💙", en: "Cut it – it turns deep blue at once! 💙" } },
    { file: "schwefelporling.svg", latin: "Laetiporus sulphureus", de: "Schwefelporling", en: "Chicken of the woods", top: 11.4, cap: 48, fact: { de: "Im Schnee? Der wächst doch an Bäumen! 🌳", en: "In the snow? It grows on trees! 🌳" } },
    { file: "riesenbovist.svg", latin: "Calvatia gigantea", de: "Riesenbovist", en: "Giant puffball", top: 14.9, cap: 40, fact: { de: "Der kann so groß wie ein Fußball werden! ⚽", en: "It can grow as big as a football! ⚽" } },
    { file: "parasol.svg", latin: "Macrolepiota procera", de: "Parasol", en: "Parasol mushroom", top: 9.7, cap: 50, fact: { de: "Der größte Schirm im Wald! ☂️", en: "The biggest umbrella in the forest! ☂️" } },
    { file: "schopftintling.svg", latin: "Coprinus comatus", de: "Schopftintling", en: "Shaggy ink cap", top: 15.7, cap: 20, fact: { de: "Später zerfließt er zu Tinte! 🖋️", en: "Later it melts into ink! 🖋️" } },
  ];
  const MUSHROOM_PX = 36; // drawn size of the 64×64 drawing (before the row's scale)
  /** The fly agaric now and then (it is the classic), otherwise one of the edible ones. */
  const pickMushroom = () => (chance(0.3) ? MUSHROOMS[0] : pick(MUSHROOMS.slice(1)));

  /**
   * A small mushroom that pops out of the snow. Falling flakes land on its
   * cap and the snow around its stem rises, until it is snowed in and sinks.
   */
  const sprout = (w, x, depth, kind = pickMushroom()) => {
    const s = w.baseScale * (1 - depth * 0.2) * 1.4;
    const ground = w.groundY(depth);
    const capY = ((62 - kind.top) / 64) * MUSHROOM_PX; // height of the cap above the ground
    const capW = (kind.cap / 64) * MUSHROOM_PX;
    const el = document.createElement("div");
    el.className = "mushroom";
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--cap-y", `${capY.toFixed(1)}px`);
    el.style.setProperty("--cap-w", `${capW.toFixed(1)}px`);
    el.innerHTML = `<span class="mushroom__inner"><img class="mushroom__img" alt="" draggable="false" src="assets/images/mushrooms/${kind.file}" /><span class="mushroom__cap"></span></span>`;
    el.style.transform = `translate3d(${(x - 15).toFixed(1)}px, ${(ground - 30).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    el.style.zIndex = String(9 + Math.round((1 - depth) * 10));
    w.container.appendChild(el);
    w.snow.burst(x, ground - 6, { count: 8, speed: 90 });
    let snow = 0;
    let shown = -1;
    let age = 0;
    let gone = false;
    const mushroom = { x, depth, kind, top: ground - capY * s, el, gone: false };
    w.mushrooms.push(mushroom); // obstacles: running elves stumble over them
    const hide = () => {
      if (gone) return;
      gone = true;
      mushroom.gone = true;
      w.mushrooms = w.mushrooms.filter((m) => m !== mushroom);
      w.surfaces = w.surfaces.filter((f) => f !== surface);
      el.classList.add("is-hiding");
      w.later(2, () => el.remove());
    };
    mushroom.hide = hide;
    mushroom.wobble = () => {
      el.classList.remove("is-wobbling");
      void el.offsetWidth; // restart the animation
      el.classList.add("is-wobbling");
    };
    const surface = () =>
      gone || age < 1.2
        ? null
        : {
            x1: x - (capW / 2) * s,
            x2: x + (capW / 2) * s,
            y: ground - (capY + snow * 8) * s,
            onCatch: (r) => {
              snow = Math.min(1, snow + r * 0.012);
            },
          };
    w.surfaces.push(surface);
    w.every((dt) => {
      if (gone) return false;
      age += dt;
      snow = Math.min(1, snow + dt * 0.011); // a little extra, so it also works in light snow
      const q = Math.round(snow * 30) / 30;
      if (q !== shown) {
        el.style.setProperty("--snow", String(q));
        shown = q;
      }
      if (snow < 1 && age < 100) return true;
      hide();
      return false;
    });
    return mushroom;
  };

  const photoFlash = (w, x, y) => {
    const el = document.createElement("span");
    el.className = "photo-flash";
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.addEventListener("animationend", () => el.remove());
    w.container.appendChild(el);
  };

  function* findMushroom(elf) {
    const w = elf.world;
    let dir = elf.facing;
    let spot = elf.x + dir * rand(130, 220) * w.baseScale;
    if (w.clampX(spot, elf) !== spot) {
      dir = -dir;
      spot = w.clampX(elf.x + dir * rand(130, 220) * w.baseScale, elf);
    }
    const stopAt = spot - dir * 34 * elf.scale;
    let mushroom = null;
    elf.setAnim("walk");
    let t = 0;
    while (true) {
      const dt = yield;
      t += dt;
      if (!mushroom && Math.abs(spot - elf.x) < 110 * elf.scale) mushroom = sprout(w, spot, elf.depth);
      if (stepToward(elf, stopAt, 65 * w.baseScale, dt) || t > 10) break;
    }
    if (!mushroom) mushroom = sprout(w, spot, elf.depth);
    yield* photograph(elf, mushroom);
  }

  /** The elf looks at the mushroom, says it must be reported and takes a photo. */
  function* photograph(elf, mushroom) {
    const w = elf.world;
    const spot = mushroom.x;
    elf.setAnim("idle");
    elf.face(spot);
    yield* wait(0.6);
    elf.setAnim("crouch");
    elf.say(elf.own("mushroom"), 3);
    yield* wait(2);
    elf.setAnim("idle");
    elf.face(spot);
    elf.hold("📱");
    yield* wait(0.9);
    photoFlash(w, spot, mushroom.top + 10 * elf.scale);
    yield* wait(0.5);
    const kind = mushroom.kind;
    elf.say(elf.own("mushroomPhoto", { name: kind[w.lang] || kind.de, latin: kind.latin }), 2.8);
    yield* wait(1.6);
    const fact = kind.fact && (kind.fact[w.lang] || kind.fact.de);
    if (fact && chance(0.6)) {
      elf.say(fact, 2.6);
      yield* wait(1.4);
    }
    // Poisonous: "don't eat it!" – edible: only pick what you know for sure
    const warner = nearestTo(w.elves.filter((e) => e !== elf && e.visible && !e.sleeping && !e.dragging), spot)[0];
    if (warner && chance(kind.poisonous ? 0.6 : 0.35)) remark(warner, w.sharedLine(kind.poisonous ? "mushroomWarn" : "mushroomSafe"), 2.4);
    yield* wait(0.4);
    elf.hold(null);
  }

  /** A mushroom you planted by clicking: the mushroom-reporting elf may come over. */
  function* reportMushroom(elf, mushroom) {
    const w = elf.world;
    const side = elf.x < mushroom.x ? -1 : 1;
    yield* walkTo(elf, mushroom.x + side * 36 * elf.scale, 120);
    if (mushroom.gone) return;
    yield* photograph(elf, mushroom);
  }

  // ---- André's mushroom quiz ---------------------------------------------------------
  // "Wer zeigt mir den Pfifferling?" The elf with `mushroom` lines calls a species that is
  // on the snow; 2–4 elves race to it and the first one at a right mushroom scores. The
  // visitor can win by clicking it first (quizClick). Points per visit in w.quiz.scores.
  // Nobody picks or eats anything: the elves only point.
  const quizVars = (w, kind) => ({
    name: kind[w.lang] || kind.de,
    latin: kind.latin,
    ...(w.lang === "en" ? { den: "the", ein: "a" } : kind.fem ? { den: "die", ein: "eine" } : { den: "den", ein: "ein" }),
  });

  // The scores stay on this machine (localStorage) from visit to visit
  const SCORES_KEY = "xmas-quiz-scores";

  /** The scores saved on this machine (none if storage is blocked or empty). */
  const loadScores = (w) => {
    try {
      const saved = JSON.parse(localStorage.getItem(SCORES_KEY));
      if (!Array.isArray(saved)) return;
      for (const [name, points] of saved) {
        if (typeof name === "string" && Number.isFinite(points) && points > 0) w.quiz.scores.set(name, points);
      }
    } catch {
      // private window or blocked storage: scores for this visit only
    }
  };

  const saveScores = (w) => {
    try {
      localStorage.setItem(SCORES_KEY, JSON.stringify([...w.quiz.scores]));
    } catch {
      // as above
    }
  };

  const addPoint = (w, name) => {
    w.quiz.scores.set(name, (w.quiz.scores.get(name) || 0) + 1);
    saveScores(w);
  };

  /** "1. Maged 3 · 2. Du 2 · 3. Lilian 1" – most points first, ties by who scored first. */
  const topLines = (w) =>
    [...w.quiz.scores]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, points], i) => `${i + 1}. ${name} ${points}`);
  const topThree = (w) => topLines(w).join(" · ");
  /** The top three for the chalkboard: name part (cut if long) and points apart. */
  const topRows = (w) =>
    [...w.quiz.scores]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, points], i) => ({ label: `${i + 1}. ${name}`, points: String(points), name }));

  // ---- The quiz chalkboard (wide screens) ----------------------------------------------
  // After the first round a board stands at the far left of the snow, behind the back
  // row; after each quiz the free elf closest to it walks over and writes the top three.
  // It stays during a flood; the update waits until the water is gone (the loop in the start hook).
  // A while after the board appears an oyster mushroom grows out of its frame, and André
  // walks over to name it (once, same waiting rules).
  const BOARD_MIN_WIDTH = 900;
  const BOARD_W = 250; // px before scaling; slate + legs are BOARD_H tall (slate above the elves' hats)
  const BOARD_H = 272;
  const OYSTER_AFTER = [35, 70]; // seconds after the board appears

  const placeBoard = (w, board) => {
    const s = w.baseScale;
    board.x = (BOARD_W / 2 + 14) * s;
    board.el.style.transform = `translate3d(${(board.x - (BOARD_W / 2) * s).toFixed(1)}px, ${(w.groundY(1) - BOARD_H * s).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    board.at = `${w.width}x${w.height}`;
  };

  // ---- The visitor's sponge ----
  // Over the slate the mouse pointer is a sponge. Rubbing over a line takes its chalk off;
  // a line rubbed out is gone for good: that name's points are deleted (also from
  // localStorage). The last visible line gone clears the whole list. Once the visitor
  // has stopped rubbing, an elf rewrites what is left (watchBoard).
  const SPONGE = { rub: 300, dab: 30, idle: 2.5, reach: 2 }; // px of rubbing (at scale 1) per line, px a press counts for, seconds of rest before the rewrite, px above and below the pointer

  /** A drawn sponge for the mouse pointer (PNG data URL, `px` wide), or "" without canvas. */
  const spongeImage = (px) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = px;
      const g = canvas.getContext("2d");
      const u = px / 32;
      g.translate(px / 2, px / 2);
      g.rotate(-0.28);
      const block = (x, y, bw, bh, r) => {
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + bw, y, x + bw, y + bh, r);
        g.arcTo(x + bw, y + bh, x, y + bh, r);
        g.arcTo(x, y + bh, x, y, r);
        g.arcTo(x, y, x + bw, y, r);
        g.closePath();
      };
      block(-13 * u, -9 * u, 26 * u, 18 * u, 4 * u);
      g.fillStyle = "#f6c945";
      g.fill();
      g.save();
      g.clip();
      g.fillStyle = "#3d8b5f"; // the scrubbing side
      g.fillRect(-13 * u, -9 * u, 26 * u, 5.5 * u);
      g.restore();
      g.fillStyle = "#d9a520";
      for (const [x, y, r] of [[-7, 1, 1.6], [-1, 5, 1.3], [4, 0, 1.8], [9, 5, 1.2], [-9, 6, 1.1], [8, -1, 1]]) {
        g.beginPath();
        g.arc(x * u, y * u, r * u, 0, Math.PI * 2);
        g.fill();
      }
      block(-13 * u, -9 * u, 26 * u, 18 * u, 4 * u);
      g.lineWidth = 1.5 * u;
      g.strokeStyle = "#8a6410";
      g.stroke();
      return canvas.toDataURL("image/png");
    } catch {
      return "";
    }
  };

  let spongeStyled = false;
  /** The sponge pointer as a style rule (once): plain for every browser, sharp on dense screens where image-set is known. */
  const styleSponge = () => {
    if (spongeStyled) return;
    spongeStyled = true;
    const small = spongeImage(32);
    const big = spongeImage(64);
    if (!small || !big) return;
    const style = document.createElement("style");
    style.textContent = `.chalkboard__slate { cursor: url("${small}") 16 16, grab; cursor: -webkit-image-set(url("${small}") 1x, url("${big}") 2x) 16 16, grab; cursor: image-set(url("${small}") 1x, url("${big}") 2x) 16 16, grab; }`;
    document.head.appendChild(style);
  };

  const bindSponge = (w, board) => {
    const slate = board.el.querySelector(".chalkboard__slate");
    styleSponge();
    board.chalk = new WeakMap(); // line element → chalk left (1 … 0)
    board.rubbedAt = -1e9;
    let rub = null; // the press that is rubbing: { id, x, y, dust, gone }
    let toldAt = -1e9;

    const nearBoard = () => nearestTo(w.elves.filter((e) => e.visible && !e.dragging && !e.airborne && !e.sleeping), board.x)[0];

    const eraseLine = (el) => {
      const i = Array.from(board.lines.children).indexOf(el);
      const was = board.shown[i];
      el.remove();
      if (was) {
        board.shown.splice(i, 1);
        w.quiz.scores.delete(was.name);
      }
      if (!board.lines.children.length) {
        // the board is clean: everybody starts from zero
        w.quiz.scores.clear();
        board.shown = [];
        w.quiz.boardDue = false;
        w.snow.burst(board.x, w.groundY(1) - (BOARD_H - 60) * w.baseScale, { count: 16, speed: 120 });
        w.later(0.5, () => remark(nearBoard(), w.sharedLine("boardWiped"), 3));
      } else {
        w.quiz.boardDue = true; // ranks move up: rewritten once the visitor has put the sponge down
        const owner = was && w.elves.find((e) => e.name === was.name);
        if (owner) {
          owner.feel("sad", 3);
          remark(owner, L(owner, "boardMine"));
        } else if (was) {
          remark(nearBoard(), w.sharedLine("boardOwn"));
        }
      }
      saveScores(w);
    };

    const rubAt = (x, y, dist) => {
      if (board.writing) {
        // an elf is at the board with its own sponge and chalk
        const writer = board.writer;
        if (writer && w.time - toldAt > 4) {
          toldAt = w.time;
          remark(writer, w.sharedLine("boardBusy"));
        }
        return;
      }
      if (!rub) return;
      let touched = false;
      for (const el of board.lines.children) {
        if (rub.gone.includes(el)) continue;
        const r = el.getBoundingClientRect();
        if (y < r.top - SPONGE.reach || y > r.bottom + SPONGE.reach || x < r.left - 14 || x > r.right + 14) continue;
        touched = true;
        const left = (board.chalk.get(el) ?? 1) - dist / (SPONGE.rub * w.baseScale);
        board.chalk.set(el, left);
        el.classList.add("is-rubbed");
        el.style.opacity = Math.max(0, left).toFixed(2);
        // a line rubbed out keeps its place until the sponge is lifted, so the next one doesn't slide under it
        if (left <= 0) rub.gone.push(el);
      }
      if (!touched) return;
      board.rubbedAt = w.time;
      rub.dust += dist;
      if (rub.dust > 70) {
        rub.dust = 0;
        w.snow.burst(x, y, { count: 3, speed: 50 }); // chalk dust
      }
    };

    // The slate's presses are its own: no polonaise path, no laser, no dropped treat, no storm from the rubbing
    const own = (e) => e.stopPropagation();
    slate.addEventListener("click", own);
    slate.addEventListener("dblclick", own);
    slate.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (!w.running || e.button > 0) return;
      e.preventDefault();
      rub = { id: e.pointerId, x: e.clientX, y: e.clientY, dust: 0, gone: [] };
      try {
        slate.setPointerCapture(e.pointerId);
      } catch {
        // an old browser: rubbing still works while the pointer stays on the slate
      }
      rubAt(e.clientX, e.clientY, SPONGE.dab);
    });
    slate.addEventListener("pointermove", (e) => {
      if (!rub || e.pointerId !== rub.id) return;
      e.stopPropagation();
      const dist = Math.hypot(e.clientX - rub.x, e.clientY - rub.y);
      rub.x = e.clientX;
      rub.y = e.clientY;
      rubAt(e.clientX, e.clientY, dist);
    });
    const lift = (e) => {
      if (!rub || e.pointerId !== rub.id) return;
      e.stopPropagation();
      const gone = rub.gone;
      rub = null;
      // an elf that started writing meanwhile has put fresh chalk on the board
      if (!board.writing) gone.filter((el) => el.isConnected).forEach(eraseLine);
    };
    slate.addEventListener("pointerup", lift);
    slate.addEventListener("pointercancel", lift);
  };

  /** The board, created once (null on narrow screens). */
  const quizBoard = (w) => {
    if (w.quiz.board) return w.quiz.board;
    if (w.width < BOARD_MIN_WIDTH) return null;
    const el = document.createElement("div");
    el.className = "chalkboard is-new";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="chalkboard__slate"><div class="chalkboard__title"></div><div class="chalkboard__lines"></div></div><span class="chalkboard__leg chalkboard__leg--left"></span><span class="chalkboard__leg chalkboard__leg--right"></span><img class="chalkboard__oyster" src="assets/images/mushrooms/austernseitling.svg" alt="" draggable="false" />';
    el.querySelector(".chalkboard__title").textContent = w.sharedLine("quizBoard");
    w.container.appendChild(el);
    // shown: the last complete list (comes back if André is pulled away mid-wipe or mid-write)
    const board = { el, lines: el.querySelector(".chalkboard__lines"), x: 0, at: "", shown: [], writing: false, oyster: false, oysterAt: w.time + rand(...OYSTER_AFTER) };
    placeBoard(w, board);
    bindSponge(w, board);
    w.snow.burst(board.x, w.groundY(1) - 6, { count: 14, speed: 110 });
    w.quiz.board = board;
    return board;
  };

  /** One board line: the name part (cut with … if long) and the points, which always show. */
  const boardRow = (board) => {
    const row = document.createElement("div");
    row.className = "chalkboard__line";
    row.innerHTML = '<span class="chalkboard__name"></span><span class="chalkboard__score"></span>';
    board.lines.appendChild(row);
    return { name: row.firstChild, score: row.lastChild };
  };

  /** Puts a complete list back on the board (after an interrupted update). */
  const restoreBoard = (board) => {
    board.lines.classList.remove("is-wiping");
    board.lines.textContent = "";
    for (const r of board.shown) {
      const row = boardRow(board);
      row.name.textContent = r.label;
      row.score.textContent = r.points;
    }
    board.writing = false;
  };

  /** Where André stands at the board: just right of it. */
  const boardSpot = (host) => {
    const w = host.world;
    return w.clampX(w.quiz.board.x + (BOARD_W / 2 + 30) * w.baseScale, host);
  };

  /**
   * André walks to the board, all the way across if need be (walkTo gives up after 14 s).
   * Water on the snow or a narrow window (board hidden): he turns back. Returns true if
   * he got there; otherwise whatever he was going for stays due.
   */
  function* toBoard(host, spot) {
    const w = host.world;
    host.setAnim("walk");
    const called = () => w.water || w.width < BOARD_MIN_WIDTH;
    for (let t = 0; t < 40; ) {
      const dt = yield;
      t += dt;
      if (called()) break;
      if (stepToward(host, spot, 115 * w.baseScale, dt)) break;
    }
    host.setAnim("idle");
    return !called() && Math.abs(host.x - spot) <= 10;
  }

  /** An elf (whoever stands closest) walks to the board, wipes it and writes the current top three. */
  function* boardTrip(host) {
    const w = host.world;
    const board = w.quiz.board;
    const spot = boardSpot(host);
    if (!(yield* toBoard(host, spot))) return;
    host.face(board.x);
    // Only what changed is wiped: a row whose rank or name changes, or just its points
    const rows = topRows(w);
    const els = Array.from(board.lines.children);
    // lines the visitor rubbed at but did not erase get their chalk back
    board.chalk = new WeakMap();
    els.forEach((el) => {
      el.classList.remove("is-rubbed");
      el.style.opacity = "";
    });
    const jobs = []; // { i, whole }
    rows.forEach((r, i) => {
      const was = board.shown[i];
      if (!was || !els[i] || was.label !== r.label) jobs.push({ i, whole: true });
      else if (was.points !== r.points) jobs.push({ i, whole: false });
    });
    const extra = els.slice(rows.length);
    if (jobs.length || extra.length) {
      host.hold("🧽");
      board.writing = true; // watchBoard restores the old list if the writer is pulled away from here on
      const wiped = [...extra, ...jobs.map((j) => els[j.i] && (j.whole ? els[j.i] : els[j.i].lastChild)).filter(Boolean)];
      wiped.forEach((el) => el.classList.add("is-wiping"));
      yield* wait(0.9);
      extra.forEach((el) => el.remove());
      const todo = jobs.map((j) => {
        const el = els[j.i];
        const row = el ? { name: el.firstChild, score: el.lastChild } : boardRow(board);
        const parts = j.whole ? [["name", rows[j.i].label], ["score", rows[j.i].points]] : [["score", rows[j.i].points]];
        parts.forEach(([part]) => (row[part].textContent = ""));
        return { row, parts };
      });
      wiped.forEach((el) => el.classList.remove("is-wiping"));
      host.hold(null);
      for (const { row, parts } of todo) {
        for (const [part, text] of parts) {
          const chars = Array.from(text); // emoji stay whole
          for (let i = 1; i <= chars.length; i++) {
            row[part].textContent = chars.slice(0, i).join("");
            yield* wait(0.05);
          }
        }
        yield* wait(0.3);
      }
    }
    board.shown = rows;
    board.writing = false;
    w.quiz.boardDue = false;
    yield* wait(0.6);
    yield* walkTo(host, w.clampX(spot + 50 * w.baseScale, host), 70);
  }

  /** André walks over to the oyster mushroom on the board's frame and names it. */
  function* oysterTrip(host) {
    const w = host.world;
    const board = w.quiz.board;
    // A step back, so his bubble (at most 210 px wide) doesn't cover the mushroom
    const right = board.x + (BOARD_W / 2 + 39) * w.baseScale;
    if (!(yield* toBoard(host, w.clampX(right + 113, host)))) return;
    host.face(board.x);
    host.feel("happy", 3.5);
    host.setAnim("talk");
    host.say(L(host, "oyster"), 3.6); // a solo trip, not a cast scene: say(), not speak()
    w.quiz.oysterDue = false;
    yield* wait(3.2);
    host.setAnim("idle");
    yield* walkTo(host, w.clampX(host.x + 50 * w.baseScale, host), 70);
  }

  /**
   * Every frame: once the board is due, the free elf standing closest to it updates it;
   * the oyster mushroom is André's (his line), once he is free.
   */
  const watchBoard = (w) => {
    w.every(() => {
      const q = w.quiz;
      if (!q.board) return true;
      if (q.board.at !== `${w.width}x${w.height}`) placeBoard(w, q.board);
      const host = w.elves.find((e) => e.persona.mushroom);
      // Pulled away mid-wipe or mid-write (dragged, a scene): the last complete list comes back
      const writer = q.board.writer;
      if (q.board.writing && (!writer || writer.task !== "board")) restoreBoard(q.board);
      if (!q.board.oyster && w.time >= q.board.oysterAt && w.width >= BOARD_MIN_WIDTH) {
        q.board.oyster = true;
        q.board.el.classList.add("has-oyster");
        q.oysterDue = Boolean(host && host.own("oyster"));
      }
      if (!(q.boardDue || q.oysterDue) || w.width < BOARD_MIN_WIDTH || w.water || w.stories > 0) return true;
      if (q.boardDue) {
        if (w.time - q.board.rubbedAt < SPONGE.idle) return true; // the visitor is still rubbing at it
        if (writer && writer.task === "board") return true; // someone is on the way already
        const near = w.elves.filter((e) => e.available).sort((a, b) => Math.abs(a.x - q.board.x) - Math.abs(b.x - q.board.x))[0];
        if (!near) return true;
        near.stop();
        q.board.writer = near;
        near.run(boardTrip(near), "board");
        return true;
      }
      if (!host || !host.available) return true;
      host.stop();
      host.run(oysterTrip(host), "oyster");
      return true;
    });
  };

  /** 4–5 different species spread over the snow, out of the water (three rounds need a few). */
  const mushroomPatch = (w) => {
    const n = chance(0.5) ? 4 : 5;
    const kinds = shuffle(MUSHROOMS.slice()).slice(0, n);
    const forced = w.quiz.force && MUSHROOMS.find((k) => k.file === w.quiz.force);
    if (forced && !kinds.includes(forced)) kinds[0] = forced;
    const gap = 90 * w.baseScale;
    const xs = [];
    for (let tries = 0; xs.length < n && tries < 80; tries++) {
      const x = rand(w.width * 0.12, w.width * 0.88);
      if (!w.inWater(x) && xs.every((o) => Math.abs(o - x) >= gap)) xs.push(x);
    }
    w.mushrooms.slice().forEach((m) => m.hide()); // only the quiz's own mushrooms on the snow
    return xs.map((x, i) => sprout(w, x, pick([0, 1 / 3, 2 / 3]), kinds[i]));
  };

  const QUIZ_ROUNDS = 3; // a quiz is three rounds in a row, each naming another species
  const QUIZ_PLANTED = 5; // planted mushrooms on the snow that start a quiz
  const MAX_PLANTED = 12; // more on the snow and planting tidies away the oldest

  /**
   * Starts a quiz (three rounds) with the given mushrooms (planted by the visitor) or a fresh patch.
   * @returns {boolean} false if André, two racers or two species are missing
   */
  const startQuiz = (w, field = null) => {
    if (w.quiz.active || w.stories > 0 || w.water) return false;
    // The visitor planted the patch: elves that are only playing come running (like an
    // admin trigger); nobody answering the visitor, acting in a scene or asleep.
    const free = (e) => e.available || (Boolean(field) && e.visible && !e.dragging && !e.airborne && !e.sleeping && !e.protected && !e.responding);
    const host = w.elves.find((e) => e.persona.mushroom && free(e));
    if (!host) return false;
    const racers = shuffle(w.elves.filter((e) => e !== host && free(e))).slice(0, 2 + Math.floor(Math.random() * 3));
    if (racers.length < 2) return false;
    const patch = field ? field.filter((m) => !m.gone) : mushroomPatch(w);
    const kinds = [...new Set(patch.map((m) => m.kind))];
    if (kinds.length < 2) return false;
    const forced = kinds.find((k) => k.file === w.quiz.force);
    const target = forced || pick(kinds);
    w.quiz.force = null;
    w.quiz.at = w.time;
    w.story(quizStory(w, host, racers, patch, target), "mushroomQuiz");
    return true;
  };

  /**
   * A click or tap during a round: on a mushroom of the patch it counts as the visitor's
   * answer (and plants nothing). Right and first: a point for the visitor.
   * @returns {boolean} true if the click was used by the quiz
   */
  const quizClick = (w, x, y) => {
    const round = w.quiz.active;
    if (!round) return false;
    const hit = nearestTo(
      round.patch.filter((m) => {
        if (m.gone) return false;
        const s = w.baseScale * (1 - m.depth * 0.2) * 1.4;
        return Math.abs(x - m.x) <= Math.max(28, 22 * s) && y >= m.top - 16 && y <= w.groundY(m.depth) + 12;
      }),
      x
    )[0];
    if (!hit) return false;
    if (round.over) return true; // a moment too late: no point, but no new mushroom either
    const host = round.host;
    const named = w.recipient;
    const who = named || w.sharedLine("quizYou");
    hit.wobble();
    if (hit.kind !== round.target) {
      speak(host, w.sharedLine(named ? "quizWrong" : "quizNope", { ...quizVars(w, hit.kind), who }), 2.6);
      return true;
    }
    if (round.winner) return true;
    round.winner = "visitor";
    addPoint(w, who);
    host.face(hit.x);
    speak(host, named ? w.sharedLine("quizVisitor", { who }) : w.sharedLine("quizVisitorYou"), 3);
    return true;
  };

  /** A racer runs to `goal` and points at it: the right species scores, a wrong one doesn't. */
  function* raceTo(elf, goal, round) {
    if (!goal) return;
    const w = elf.world;
    yield* wait(rand(0, 0.3));
    const side = elf.x < goal.x ? -1 : 1;
    const stop = w.clampX(goal.x + side * 22 * elf.scale, elf);
    const speed = rand(150, 210) * w.baseScale;
    elf.setAnim("run");
    let arrived = false;
    let t = 0;
    while (!round.over && !round.winner && !goal.gone && t < 11) {
      const dt = yield;
      t += dt;
      if (stepToward(elf, stop, speed, dt)) {
        arrived = true;
        break;
      }
    }
    elf.setAnim("idle");
    if (!arrived || round.over || round.winner || goal.gone) return;
    elf.face(goal.x);
    if (goal.kind === round.target) {
      round.winner = elf;
      addPoint(w, elf.name);
      elf.setAnim("cheer");
      yield* hop(elf, 420);
      yield* wait(0.8);
    } else {
      round.wrong.push({ who: elf.name, kind: goal.kind });
      elf.setAnim("crouch");
      yield* wait(1);
      elf.setAnim("idle");
    }
  }

  /** One round: André calls a species, the racers (and the visitor) try to be first. */
  function* quizRound(w, host, racers, patch, target) {
    const round = { target, patch, host, over: false, winner: null, wrong: [] };
    w.quiz.active = round; // stays set (over) until the next round, so clicks in between plant nothing
    const vars = quizVars(w, target);
    const right = () => patch.filter((m) => m.kind === target && !m.gone);
    host.face(patch.reduce((sum, m) => sum + m.x, 0) / patch.length);
    shout(host, w.sharedLine("quizCall", vars), 3);
    yield* wait(1.2);
    if (target.poisonous) speak(host, w.sharedLine("quizLookOnly"), 2.4);
    const wrongs = patch.filter((m) => m.kind !== target);
    for (const elf of racers) {
      const goal = wrongs.length && chance(0.25) ? pick(wrongs) : pick(right());
      if (goal) go(elf, raceTo(elf, goal, round));
    }
    let t = 0;
    while (!round.winner && t < 12 && right().length) {
      const dt = yield;
      t += dt;
      const miss = round.wrong.shift();
      if (miss) speak(host, w.sharedLine("quizWrong", { ...quizVars(w, miss.kind), who: miss.who }), 2.6);
    }
    round.over = true;
    if (round.winner && round.winner !== "visitor") {
      host.face(round.winner.x);
      speak(host, w.sharedLine("quizRight", { ...vars, who: round.winner.name }), 2.8);
    } else if (!round.winner && right().length) {
      const m = right()[0];
      if (m) {
        m.wobble();
        host.face(m.x);
      }
      speak(host, w.sharedLine("quizNobody", vars), 2.8);
    }
    yield* wait(2.6);
    w.quiz.rounds += 1;
  }

  /** A quiz: QUIZ_ROUNDS rounds, each naming a species not asked yet; the top three at the end. */
  function* quizStory(w, host, racers, patch, target) {
    const cast = [host, ...racers];
    enlist(cast);
    const asked = [];
    try {
      for (let n = 1; n <= QUIZ_ROUNDS; n++) {
        if (lost(host)) return;
        const left = patch.filter((m) => !m.gone);
        const kinds = [...new Set(left.map((m) => m.kind))];
        const fresh = kinds.filter((k) => !asked.includes(k));
        const runners = racers.filter((e) => !lost(e));
        if (kinds.length < 2 || !runners.length) break;
        const now = n === 1 && kinds.includes(target) ? target : pick(fresh.length ? fresh : kinds);
        asked.push(now);
        if (n > 1) {
          speak(host, n === QUIZ_ROUNDS ? w.sharedLine("quizLast") : w.sharedLine("quizNext", { n }), 2.4);
          yield* wait(2.2);
        }
        yield* quizRound(w, host, runners, patch, now);
      }
      if (w.quiz.scores.size && !lost(host)) {
        speak(host, w.sharedLine("quizTop", { list: topThree(w) }), 3.6);
        yield* wait(3);
      }
    } finally {
      const round = w.quiz.active;
      if (round) round.over = true;
      w.quiz.active = null;
      wrap(cast);
      if (w.quiz.scores.size && quizBoard(w)) w.quiz.boardDue = true; // the elf closest to it updates the chalkboard
    }
  }


  // ---- Bench press with a barbell (Lilian's wish) ---------------------------------
  /** A training bench on the ground and a barbell (seen end-on: a weight plate). */
  const gymKit = (w, elf) => {
    const s = elf.scale;
    const ground = elf.groundY;
    const bench = document.createElement("div");
    bench.className = "bench";
    bench.setAttribute("aria-hidden", "true");
    bench.style.transform = `translate3d(${(elf.x - 95 * s).toFixed(1)}px, ${(ground - 34 * s).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    bench.style.zIndex = String(Number(elf.el.style.zIndex || 15) - 1);
    const bar = document.createElement("div");
    bar.className = "barbell";
    bar.setAttribute("aria-hidden", "true");
    bar.style.zIndex = String(Number(elf.el.style.zIndex || 15) + 1);
    w.container.append(bench, bar);
    let t = 0;
    let gone = false;
    w.every((dt) => {
      // tidy up if the elf was dragged off or the training ended
      if (gone || elf.task !== "bench") {
        bench.remove();
        bar.remove();
        return false;
      }
      t += dt;
      const up = 0.5 - 0.5 * Math.cos((Math.PI * t) / 1.2); // in step with the arms (CSS, 1.2 s each way)
      const x = elf.x + 12 * s;
      const y = ground - (96 + 12 * up) * s;
      bar.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(3)})`;
      return true;
    });
    return {
      remove() {
        gone = true;
      },
    };
  };

  function* benchPress(elf) {
    const w = elf.world;
    elf.face(elf.x + 10); // lies with the head to the left, arms pushing up
    elf.say(elf.own("benchStart"), 2.6);
    yield* wait(0.8);
    const kit = gymKit(w, elf);
    elf.setAnim("bench");
    const reps = 4 + Math.floor(Math.random() * 3);
    const cheerer = pick(w.elves.filter((e) => e !== elf && e.visible && !e.sleeping && !e.dragging));
    try {
      for (let i = 1; i <= reps; i++) {
        yield* wait(2.4); // one push up and down
        const head = elf.headPoint();
        w.floater(elf.x + 12 * elf.scale, w.groundY(elf.depth) - 130 * elf.scale, String(i), "floater--big");
        if (i === 2 && cheerer) remark(cheerer, L(cheerer, "benchCheer", { name: elf.name }), 2.8);
        if (i === reps - 1) remark(elf, "Uff … 😤", 1.6);
        void head;
      }
    } finally {
      kit.remove();
    }
    elf.setAnim("idle");
    yield* hop(elf, 380);
    elf.setAnim("cheer");
    elf.say(elf.own("benchDone"), 3);
    yield* wait(1.6);
  }

  // ---- A USB stick in the snow ------------------------------------------------------
  /** A small USB stick lying on the ground, with a glint now and then. */
  const dropStick = (w, x, depth) => {
    const s = w.baseScale * (1 - depth * 0.2);
    const ground = w.groundY(depth);
    const el = document.createElement("div");
    el.className = "usb-stick";
    el.setAttribute("aria-hidden", "true");
    el.style.transform = `translate3d(${(x - 15).toFixed(1)}px, ${(ground - 9).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    el.style.zIndex = String(9 + Math.round((1 - depth) * 10));
    w.container.appendChild(el);
    let gone = false;
    let glint = 0.3;
    w.every((dt) => {
      if (gone) return false;
      glint -= dt;
      if (glint <= 0) {
        w.floater(x + 6 * s, ground - 16 * s, "✨", "floater--sparkle");
        glint = 1.2;
      }
      return true;
    });
    return {
      remove() {
        gone = true;
        el.remove();
      },
    };
  };

  function* usbStory(w, finder, guard) {
    const cast = guard ? [finder, guard] : [finder];
    enlist(cast);
    let stick = null;
    try {
      let dir = finder.facing;
      let spot = finder.x + dir * rand(120, 180) * w.baseScale;
      if (w.clampX(spot, finder) !== spot) {
        dir = -dir;
        spot = w.clampX(finder.x + dir * rand(120, 180) * w.baseScale, finder);
      }
      stick = dropStick(w, spot, finder.depth);
      yield* wait(1);
      finder.face(spot);
      go(finder, walkTo(finder, spot - dir * 26 * finder.scale, 75));
      yield* sync([finder], 8);
      if (lost(finder)) return;
      finder.setAnim("crouch");
      yield* wait(0.6);
      stick.remove();
      stick = null;
      finder.hold("usb");
      finder.setAnim("cheer");
      speak(finder, w.sharedLine("usbFind"), 3.8);
      yield* wait(3);
      if (lost(finder)) return;
      finder.hold("💻");
      finder.setAnim("work");
      if (guard && !lost(guard)) {
        speak(guard, L(guard, "usbStop"), 2.4);
        const side = guard.x < finder.x ? -1 : 1;
        go(guard, walkTo(guard, finder.x + side * 58 * w.baseScale, 190));
        yield* sync([guard], 8);
        if (lost(guard) || lost(finder)) return;
        guard.face(finder.x);
        finder.face(guard.x);
        finder.setAnim("idle");
        finder.hold("usb");
        speak(finder, w.sharedLine("usbLabel"), 3);
        yield* wait(2.6);
        guard.setAnim("talk");
        speak(guard, L(guard, "usbExplain"), 3.6);
        yield* wait(3.2);
        finder.hold(null);
        anim(guard, "idle");
        if (!lost(guard)) guard.hold("usb");
        speak(finder, w.sharedLine("usbSorry"), 2.4);
        yield* wait(2.2);
        speak(guard, L(guard, "usbAway"), 2.6);
        yield* wait(2.2);
      } else {
        yield* wait(2);
        if (lost(finder)) return;
        emojiAbove(finder, "💀");
        finder.setAnim("hit");
        speak(finder, w.sharedLine("usbOops"), 3.2);
        yield* wait(2.8);
      }
    } finally {
      if (stick) stick.remove();
      wrap(cast);
    }
  }

  // ---- Ladybug, bats and extreme Quidditch (Philipp's wish) --------------------------
  // The `ladybug` elf with ladybugCall and a second `ladybug` elf turn into one ladybug and
  // fly to the `bats` elf, who hands out bats. Then extreme Quidditch: one pitches, one hits
  // the ball through a ring for ten points. On every point the `dj` elf plays the spinning
  // cat and the rest of the team goes wild on a stand. Needs a wide screen (stand and ring
  // sit left and right of the card).

  /** A positioned element the scene moves with place(x, y). */
  const sprite = (w, className, html, size) => {
    const el = document.createElement("div");
    el.className = className;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = html;
    if (size) el.style.fontSize = `${size.toFixed(1)}px`;
    w.container.appendChild(el);
    return {
      el,
      place(x, y, extra = "") {
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)${extra}`;
      },
      remove: () => el.remove(),
    };
  };

  /** Moves a sprite from a to b in `secs`, bowed `lift` px upwards; onStep(x, y, k) each frame. */
  function* arc(sp, a, b, secs, lift, onStep = null, extra = () => "") {
    for (let t = 0; t < secs; ) {
      t += yield;
      const k = Math.min(1, t / secs);
      const x = a.x + (b.x - a.x) * k;
      const y = a.y + (b.y - a.y) * k - 4 * lift * k * (1 - k);
      sp.place(x, y, extra(k));
      if (onStep) onStep(x, y, k);
    }
  }

  /** Climbs onto a step of the stand: walk there, then hop up to `top` (a viewport y). */
  function* climb(elf, x, top) {
    yield* walkTo(elf, x, 120);
    const y1 = Math.max(0, elf.groundY - top);
    for (let t = 0; t < 0.35; ) {
      t += yield;
      const k = Math.min(1, t / 0.35);
      elf.y = y1 * k + Math.sin(k * Math.PI) * 18 * elf.scale;
    }
    elf.y = y1;
    elf.face(elf.world.width / 2);
  }

  function* quidditchStory(w, lead, partner, batter, dj, crowd) {
    const s = w.baseScale;
    const players = [lead, partner, batter].filter(Boolean);
    const cast = [...players, dj, ...crowd].filter(Boolean);
    enlist(cast);
    const standLeft = chance(0.5);
    const ground = w.groundY(0.5);
    const standX = standLeft ? w.width * 0.09 : w.width * 0.91;
    // low enough to stay clear of the chat panel on the right
    const ringX = standLeft ? w.width * 0.8 : w.width * 0.2;
    const ringY = ground - 190 * s;
    const toRing = standLeft ? 1 : -1;
    const tiers = [0, 1, 2].map((k) => `<span class="stand__tier" style="--k: ${k}"></span>`).join("");
    const stand = sprite(w, "stand", tiers, null);
    stand.el.style.setProperty("--w", `${(250 * s).toFixed(1)}px`);
    stand.el.style.setProperty("--h", `${(78 * s).toFixed(1)}px`);
    stand.place(standX, ground - 39 * s);
    const ring = sprite(w, "hoop", '<span class="hoop__ring"></span><span class="hoop__pole"></span>', null);
    ring.el.style.setProperty("--r", `${(74 * s).toFixed(1)}px`);
    ring.el.style.setProperty("--pole", `${(ground - ringY - 37 * s).toFixed(1)}px`);
    ring.place(ringX, ringY);
    const bits = [stand, ring];
    const morphed = [];
    let points = 0;
    try {
      // 1. Two elves become one ladybug …
      cast.forEach((e) => e !== lead && !lost(e) && e.face(lead.x));
      go(lead, walkTo(lead, partner.x + (lead.x < partner.x ? -46 : 46) * s, 110));
      yield* sync([lead]);
      lead.face(partner.x);
      partner.face(lead.x);
      // a personal call may name where they fly ({to}); without a `bats` elf, the shared one
      const call = batter ? L(lead, "ladybugCall", { name: partner.name, to: batter.name }) : w.sharedLine("ladybugCall", { name: partner.name });
      speak(lead, call, 2.4);
      yield* wait(1.6);
      speak(partner, L(partner, "ladybugYes"), 2.2);
      yield* wait(1.4);
      if (lost(lead) || lost(partner)) return;
      const from = { x: (lead.x + partner.x) / 2, y: lead.headPoint().y };
      for (const e of [lead, partner]) {
        emojiAbove(e, "✨");
        e.el.classList.add("is-morphed");
        e.dragging = true; // no gravity, no clicks while they are a ladybug
        morphed.push(e);
      }
      const bug = sprite(w, "ladybug", '<span class="ladybug__body">🐞</span>', 64 * s);
      bits.push(bug);
      // … and fly to whoever has the bats (or to the middle)
      const landX = batter && !lost(batter) ? batter.x + (batter.x < w.width / 2 ? 70 : -70) * s : w.width / 2;
      const to = { x: landX, y: ground - 60 * s };
      const dir = Math.sign(to.x - from.x) || 1;
      const secs = clamp(Math.abs(to.x - from.x) / (240 * s), 2.2, 4.5);
      speak(lead, L(lead, "ladybugFly"), 2);
      yield* arc(
        bug,
        from,
        to,
        secs,
        w.height * 0.3,
        (x, y) => morphed.forEach((e, i) => {
          e.x = x + (i ? 14 : -14) * s;
          e.y = Math.max(0, e.groundY - y - 30 * s);
        }),
        (k) => `${dir > 0 ? " scaleX(-1)" : ""} rotate(${(Math.sin(k * 18) * 8).toFixed(1)}deg)`
      );
      bug.remove();
      for (const [i, e] of morphed.entries()) {
        e.x = w.clampX(to.x + (i ? 34 : -34) * s, e);
        e.y = 0;
        e.dragging = false;
        e.el.classList.remove("is-morphed");
        emojiAbove(e, "✨");
      }
      morphed.length = 0;

      // 2. The bats, and everyone else onto the stand
      const hitters = players.filter((e) => !lost(e));
      if (hitters.length < 2) return;
      const giver = batter && !lost(batter) ? batter : lead;
      giver.face(lead.x);
      speak(giver, L(giver, "batsHandout"), 2.8);
      yield* wait(1.4);
      hitters.forEach((e) => !lost(e) && e.hold("🏏"));
      yield* wait(1);
      shout(lead, L(lead, "quidditchStart"), 3.4);
      const fans = crowd.filter((e) => !lost(e));
      fans.forEach((e, i) => {
        const step = i % 3; // bottom, middle, top tier (each narrower)
        const half = 125 * s * (1 - 0.3 * step) - 24 * s;
        const x = standX + (((i * 0.37) % 1) - 0.5) * 2 * half;
        go(e, climb(e, x, ground - (step + 1) * 26 * s));
      });
      if (dj && !lost(dj)) {
        go(dj, walkTo(dj, standX + toRing * 150 * s, 120));
        dj.hold("🎧");
      }
      // players spread out between the stand and the ring
      const spot = (i) => ringX - toRing * (230 + i * 120) * s;
      hitters.forEach((e, i) => go(e, walkTo(e, spot(i), 120)));
      yield* sync([...hitters, ...fans, dj].filter(Boolean), 10);
      hitters.forEach((e) => !lost(e) && e.face(ringX));

      // 3. Play: pitch, hit, through the ring (or not)
      for (let n = 0, turn = 0; n < 6 && points < 30; n++, turn++) {
        const live = hitters.filter((e) => !lost(e));
        if (live.length < 2) break;
        const hitter = live[turn % live.length];
        const pitcher = live[(turn + 1) % live.length];
        pitcher.face(hitter.x);
        hitter.face(pitcher.x);
        anim(pitcher, "throw");
        const ball = sprite(w, "qball", "⚾", 26 * s);
        bits.push(ball);
        const hand = pitcher.handPoint();
        const strike = { x: hitter.x + Math.sign(pitcher.x - hitter.x) * 26 * s, y: hitter.headPoint().y - 10 * s };
        yield* arc(ball, hand, strike, 0.8, 50 * s, null, (k) => ` rotate(${(k * 540).toFixed(0)}deg)`);
        anim(pitcher, "idle");
        hitter.face(ringX);
        anim(hitter, "throw");
        speak(hitter, L(hitter, "quidditchHit"), 1.4);
        hitter.jump(360); // extreme
        const scored = chance(0.6);
        const miss = scored ? 0 : (chance(0.5) ? -1 : 1) * rand(55, 80) * s;
        const at = { x: ringX, y: ringY + miss };
        yield* arc(ball, strike, at, 0.9, 90 * s, null, (k) => ` rotate(${(k * 720).toFixed(0)}deg)`);
        // on through (or past) the ring and down behind it
        const out = { x: ringX + toRing * 200 * s, y: ground + 40 * s };
        w.story(
          (function* rollOut() {
            yield* arc(ball, at, out, 0.8, 30 * s);
            ball.remove();
          })(),
          ""
        );
        anim(hitter, "idle");
        if (scored) {
          points += 10;
          w.floater(ringX, ringY - 40 * s, "+10", "floater--big");
          speak(hitter, L(hitter, "quidditchScore"), 2);
          if (dj && !lost(dj)) {
            speak(dj, L(dj, "djDrop"), 2.6);
            const head = dj.headPoint();
            const cat = sprite(w, "spincat", '<span class="spincat__cat">🐱</span><span class="spincat__text">OIIA OIIA</span>', 44 * s);
            cat.place(head.x + toRing * 80 * s, head.y - 20 * s); // beside the DJ, clear of the bubble
            bits.push(cat);
            w.later(3, () => cat.remove());
          }
          const loud = shuffle(fans.filter((e) => !lost(e)));
          loud.forEach((e) => {
            anim(e, "cheer");
            if (chance(0.5)) emojiAbove(e, pick(["🎉", "📣", "🙌", "🐱"]));
          });
          loud.slice(0, 2).forEach((e, i) => w.later(0.4 + i * 0.9, () => speak(e, L(e, "tribuneCheer"), 2)));
          w.later(2.4, () => loud.forEach((e) => anim(e, "idle")));
          // Someone congratulates too early – it's still his HSV
          if (points === 20 && loud.length) {
            yield* wait(2.6);
            speak(loud[0], L(loud[0], "tribuneCongrats"), 2.4);
            yield* wait(1.6);
            lead.face(standX);
            speak(lead, L(lead, "quidditchWait"), 3.4);
            yield* wait(1.4);
          }
        } else {
          speak(hitter, L(hitter, "quidditchMiss"), 1.8);
        }
        yield* wait(2.4);
      }

      // 4. Final whistle – now they may celebrate
      speak(lead, L(lead, "quidditchEnd", { points }), 3.4);
      [...hitters, ...fans].forEach((e) => anim(e, "cheer"));
      yield* wait(3);
    } finally {
      for (const e of morphed) {
        e.el.classList.remove("is-morphed");
        e.dragging = false;
      }
      for (const e of cast) {
        if (lost(e)) continue;
        if (e.y > 0) {
          e.airborne = true; // off the stand
          e.vy = 0;
        }
      }
      bits.forEach((b) => b.remove());
      wrap(cast);
    }
  }

  // ---- Joyride in the NH90 (Marthe's wish) --------------------------------------------
  // The `ride` elf with rideCall asks another `ride` elf; the NH90 of MFG 5 winches both
  // aboard, flies a lap over the village and sets them down again
  // (rideCall {name}, rideYes, rideSky, rideThanks; shared winched).
  // Also Marthe's SAREX (mode "sarex"): the helicopter turns up unasked, the `ride` elf with
  // a `sarex` line spots it (sarex, sarexYes), and it flies once around the card (narrow
  // screens: the lap over the village); rideSky and rideThanks as in the joyride.
  // And Toni's SAR exercise (mode "exercise"): the `exercise` elf takes any other elf along
  // (exerciseCall {name}, shared exerciseYes); the flight is bumpy (heli.shake), it watches
  // the monitors and notes things down (exerciseMonitor, exerciseNote, exerciseCalm), the
  // other one gets airsick (airsick, a green window) and wobbles off (airsickDown, exerciseDone).
  function* rideStory(w, lead, partner, mode = "ride") {
    const pair = [lead, partner];
    enlist(pair);
    let heli = null;
    const aboard = [];
    try {
      go(partner, walkTo(partner, lead.x + (partner.x < lead.x ? -50 : 50) * w.baseScale, 110));
      yield* sync([partner]);
      const hoverY = (v) => v.groundY - 300 * v.scale;
      if (mode === "sarex") {
        // The helicopter turns up; they spot it on its way in
        if (lost(lead) || lost(partner)) return;
        heli = makeHeli(w, lead.x > w.width / 2);
        const arrive = heli.flyTo(lead.x - heli.dir * 34 * heli.s, hoverY(lead), 300);
        arrive.next();
        for (let t = 0; t < 1.2; t += yield) arrive.next(0);
        lead.face(heli.x);
        partner.face(heli.x);
        anim(lead, "wave");
        speak(lead, L(lead, "sarex"), 3);
        for (let t = 0; t < 2.2; ) {
          const dt = yield;
          t += dt;
          arrive.next(dt);
        }
        anim(partner, "cheer");
        speak(partner, L(partner, "sarexYes"), 2.2);
        while (!arrive.next(yield).done);
        anim(lead, "idle");
        anim(partner, "idle");
      } else if (mode === "exercise") {
        lead.face(partner.x);
        partner.face(lead.x);
        lead.hold("📋");
        speak(lead, L(lead, "exerciseCall", { name: partner.name }), 2.8);
        yield* wait(2.2);
        if (lost(partner)) return;
        anim(partner, "talk");
        speak(partner, L(partner, "exerciseYes"), 2.6);
        yield* wait(2.2);
        anim(partner, "idle");
        lead.hold(null);
        if (lost(lead) || lost(partner)) return;
        heli = makeHeli(w, lead.x > w.width / 2);
      } else {
        lead.face(partner.x);
        partner.face(lead.x);
        speak(lead, L(lead, "rideCall", { name: partner.name }), 2.8);
        yield* wait(2);
        if (lost(partner)) return;
        partner.hold("📱");
        anim(partner, "talk");
        speak(partner, L(partner, "rideYes"), 2.4);
        yield* wait(2.2);
        partner.hold(null);
        anim(partner, "idle");
        if (lost(lead) || lost(partner)) return;
        heli = makeHeli(w, lead.x > w.width / 2);
      }
      const ride = (v) => {
        // inside the helicopter: hidden, but its bubbles follow the cabin
        const hook = heli.hook();
        v.x = hook.x;
        v.y = Math.max(0, v.groundY - hook.y - 10 * heli.s);
      };
      // Winch both aboard, one after the other
      for (const v of pair) {
        if (lost(v)) continue;
        yield* heli.flyTo(v.x - heli.dir * 34 * heli.s, hoverY(v), 300);
        const top = () => v.groundY - v.y - ELF_H * v.scale + 8;
        while (heli.cable < top() - heli.hook().y) heli.cable += (yield) * 150;
        v.dragging = true;
        anim(v, "dangle");
        speak(v, w.sharedLine("winched"), 2);
        const lift = () => {
          const hook = heli.hook();
          v.x = hook.x;
          v.y = Math.max(0, v.groundY - (hook.y + heli.cable) - ELF_H * v.scale + 8);
        };
        while (heli.cable > 30 * heli.s) {
          heli.cable -= (yield) * 80;
          lift();
        }
        heli.cable = 0;
        v.el.classList.add("is-morphed");
        heli.board(v);
        aboard.push(v);
      }
      const follow = () => aboard.forEach(ride);
      const lap = function* (x, y, speed) {
        const fly = heli.flyTo(x, y, speed);
        fly.next();
        while (!fly.next(yield).done) follow();
      };
      const card = mode === "sarex" || mode === "exercise" ? document.getElementById("card") : null;
      const r = card ? card.getBoundingClientRect() : null;
      const m = 105 * heli.s; // the helicopter is ~180 px wide: keep its nose off the card
      if (mode === "exercise") {
        // The exercise: a bumpy search pattern over the village; one works, one is sick
        const home = heli.x;
        const side = heli.x > w.width / 2 ? -1 : 1; // towards the middle first
        const windowAt = () => ({ x: heli.x, y: heli.y - 30 * heli.s });
        const note = () => {
          speak(lead, L(lead, "exerciseNote"), 2.6);
          const at = windowAt();
          w.floater(at.x + heli.dir * 20 * heli.s, at.y, "📝");
        };
        const queasy = () => {
          speak(partner, L(partner, "airsick"), 2.6);
          heli.sick(partner, true);
          const at = windowAt();
          w.floater(at.x - heli.dir * 20 * heli.s, at.y, "🤢");
        };
        // A zigzag search pattern in the free strip beside the card (the side it starts on if
        // there is room); narrow screens: over the village, partly behind the card
        const roomLeft = r ? r.left >= 2.4 * m : false;
        const roomRight = r ? w.width - r.right >= 2.4 * m : false;
        const left = home < w.width / 2 ? roomLeft || !roomRight : !roomRight && roomLeft;
        let legs;
        if (roomLeft || roomRight) {
          const [x1, x2] = left ? [m, r.left - m] : [w.width - m, r.right + m]; // outer edge first
          legs = [0.2, 0.3, 0.4, 0.5].map((f, i) => ({ x: i % 2 ? x2 : x1, y: w.height * f }));
        } else {
          legs = [
            { x: w.width * (0.5 - side * 0.22), y: w.height * 0.22 },
            { x: w.width * (0.5 + side * 0.05), y: w.height * 0.3 },
            { x: w.width * (0.5 + side * 0.25), y: w.height * 0.18 },
            { x: w.width * (0.5 - side * 0.1), y: w.height * 0.26 },
          ];
        }
        heli.shake = 0.6;
        speak(lead, L(lead, "exerciseMonitor"), 2.8);
        yield* lap(legs[0].x, legs[0].y, 200);
        heli.shake = 1;
        queasy();
        yield* lap(legs[1].x, legs[1].y, 170);
        note();
        yield* lap(legs[2].x, legs[2].y, 170);
        queasy();
        yield* wait(1.2);
        follow();
        speak(lead, L(lead, "exerciseCalm"), 2.8);
        yield* lap(legs[3].x, legs[3].y, 170);
        note();
        heli.shake = 0.5;
        yield* lap(home, hoverY(lead), 230);
        heli.shake = 0;
      } else if (r && r.left > 2.2 * m && r.right < w.width - 2.2 * m) {
        // SAREX: once around the card (starting on the side the helicopter is on)
        const home = { x: heli.x, y: hoverY(lead) };
        const top = Math.max(48 * heli.s, r.top - 50 * heli.s);
        const mid = r.top + r.height * 0.45;
        const low = r.bottom + 10 * heli.s;
        let route = [
          { x: r.right + m, y: mid },
          { x: r.right + m * 0.6, y: top },
          { x: r.left - m * 0.6, y: top },
          { x: r.left - m, y: mid },
          { x: r.left - m * 0.6, y: low },
          { x: r.right + m * 0.6, y: low },
        ];
        if (home.x < w.width / 2) route = route.map((p) => ({ x: r.left + r.right - p.x, y: p.y })); // mirrored
        for (const [i, p] of route.entries()) {
          yield* lap(p.x, p.y, 280);
          if (i === 1) speak(lead, L(lead, "rideSky"), 2.6);
          if (i === 3) speak(partner, L(partner, "rideSky"), 2.6);
        }
        yield* lap(home.x, home.y, 260);
      } else {
        // A lap over the village
        const home = heli.x;
        const far = heli.x > w.width / 2 ? w.width * 0.12 : w.width * 0.88;
        yield* lap(far, w.height * 0.2, 260);
        speak(lead, L(lead, "rideSky"), 2.6);
        yield* lap(w.width / 2, w.height * 0.12, 240);
        speak(partner, L(partner, "rideSky"), 2.6);
        yield* lap(home, hoverY(lead), 260);
      }
      // Set them down again
      for (const v of [...aboard]) {
        v.el.classList.remove("is-morphed");
        heli.leave(v);
        const lower = () => {
          const hook = heli.hook();
          v.x = hook.x;
          v.y = Math.max(0, v.groundY - (hook.y + heli.cable) - ELF_H * v.scale + 8);
        };
        lower();
        while (v.y > 0.5) {
          heli.cable += (yield) * 120;
          lower();
          aboard.filter((o) => o !== v).forEach(ride);
        }
        v.y = 0;
        v.dragging = false;
        aboard.splice(aboard.indexOf(v), 1);
        if (mode === "exercise" && v === partner) {
          anim(v, "dizzy");
          v.feel("concerned", 5);
          speak(v, L(v, "airsickDown"), 2.8);
        } else anim(v, "cheer");
        while (heli.cable > 0) heli.cable -= (yield) * 180;
        heli.cable = 0;
        if (aboard.length) {
          yield* heli.flyTo(heli.x + heli.dir * 70 * heli.s, heli.y, 200);
          follow();
        }
      }
      speak(lead, L(lead, mode === "exercise" ? "exerciseDone" : "rideThanks"), 3);
      yield* heli.flyTo(heli.dir > 0 ? w.width + 200 : -200, w.height * 0.1, 320);
      yield* wait(1);
    } finally {
      for (const v of pair) {
        v.el.classList.remove("is-morphed");
        if (v.dragging) {
          v.dragging = false;
          v.y = 0;
        }
      }
      if (heli) {
        heli.shake = 0;
        heli.gone = true;
      }
      wrap(pair);
    }
  }

  // ---- Bowling, with an elf as the ball (Maged's wish) ------------------------------------
  // The `bowl` elf with bowlCall calls 3–5 others; they line up as pins, it curls up and
  // rolls into them (the world's bowling knocks them over). A strike, or a second roll at
  // the ones still standing (bowlCall, bowlRoll, bowlStrike, bowlSpare, bowlLeft {n},
  // bowlMiss; shared bowlPins, bowlStand).
  function* bowlingStory(w, ball, pins) {
    const cast = [ball, ...pins];
    enlist(cast);
    const s = w.baseScale;
    const fromLeft = ball.x < w.width / 2;
    const dir = fromLeft ? 1 : -1;
    const startX = fromLeft ? w.width * 0.12 : w.width * 0.88;
    const firstPin = fromLeft ? w.width * 0.55 : w.width * 0.45;
    const gap = 40 * s;
    const pinX = pins.map((_, i) => firstPin + dir * i * gap);
    const standing = () => pins.filter((p) => !p.airborne && p.bowledAt < rollAt && !lostPin.has(p));
    const lostPin = new Set();
    let rollAt = Infinity;
    try {
      shout(ball, L(ball, "bowlCall"), 3);
      pins.forEach((p, i) => go(p, walkTo(p, pinX[i], 120)));
      go(ball, walkTo(ball, startX, 120));
      yield* sync(cast, 12);
      pins.forEach((p) => !lost(p) && p.face(startX));
      ball.face(firstPin);
      const talker = pins.find((p) => !lost(p));
      if (talker) speak(talker, L(talker, "bowlPins"), 2.2);
      yield* wait(2);

      /** One roll: curl up, roll towards the pins and maybe stop short; returns pins knocked. */
      const roll = function* (reach) {
        if (lost(ball)) return 0;
        rollAt = w.time;
        speak(ball, L(ball, "bowlRoll"), 1.6);
        anim(ball, "crouch");
        yield* wait(0.5);
        const endX = reach;
        ball.vx = dir; // checkBowling reads the direction from vx
        let speed = 520 * s;
        while ((endX - ball.x) * dir > 0 && !lost(ball)) {
          const dt = yield;
          if (Math.abs(endX - ball.x) < 120 * s) speed = Math.max(140 * s, speed - 900 * s * dt);
          ball.x += dir * speed * dt;
          ball.y = 16 * s; // a little off the ground, so the turning hat doesn't dip into the snow
          ball.spin += dir * speed * dt * 1.6;
          w.checkBowling(ball);
        }
        ball.vx = 0;
        ball.spin = 0;
        ball.y = 0;
        anim(ball, "dizzy");
        yield* wait(1.6);
        anim(ball, "idle");
        const down = pins.filter((p) => p.bowledAt >= rollAt).length;
        pins.filter((p) => p.bowledAt >= rollAt).forEach((p) => lostPin.add(p));
        return down;
      };
      const lastX = pinX[pinX.length - 1];
      // First roll: a strike (all the way through) or it stops somewhere in the row
      const strike = chance(0.35);
      const stopAt = (k) => pinX[Math.max(0, k)] - dir * 56 * s; // stops before pin k (knocks reach 44 px)
      const first = yield* roll(strike ? lastX + dir * 60 * s : stopAt(1 + Math.floor(Math.random() * (pins.length - 1))));
      yield* wait(0.6);
      if (standing().length === 0) {
        anim(ball, "cheer");
        shout(ball, L(ball, "bowlStrike"), 3);
        yield* wait(3);
        return;
      }
      speak(ball, L(ball, "bowlLeft", { n: first }), 2.4);
      const rest = standing();
      if (rest[0]) speak(rest[0], L(rest[0], "bowlStand"), 2);
      yield* wait(1.4);
      // Back to the start for the second roll
      go(ball, walkTo(ball, startX, 140));
      yield* sync([ball], 10);
      ball.face(firstPin);
      yield* wait(0.6);
      const spare = chance(0.6);
      const restX = rest.map((p) => p.x);
      const far = Math.max(...restX.map((x) => x * dir)) * dir;
      yield* roll(spare ? far + dir * 60 * s : stopAt(pins.indexOf(rest[rest.length - 1])));
      yield* wait(0.6);
      if (standing().length === 0) {
        anim(ball, "cheer");
        speak(ball, L(ball, "bowlSpare"), 3);
      } else {
        speak(ball, L(ball, "bowlMiss"), 2.6);
      }
      yield* wait(2.6);
    } finally {
      ball.spin = 0;
      ball.vx = 0;
      if (!ball.airborne) ball.y = 0;
      wrap(cast);
    }
  }

  // ---- On this day: facts about today's date, then the days before (days.js) ----------
  // One elf tells another what happened on a day like today; the other reacts. Today's
  // facts come first (the first one about 40–50 s in), then yesterday's and so on back to
  // December 1, each once per visit. Only in December.
  const dayQueue = (w) => {
    if (w.dayQueue) return w.dayQueue;
    const date = w.today || new Date();
    const queue = [];
    if (typeof CARD_DAYS !== "undefined" && date.getMonth() === 11) {
      for (let d = date.getDate(); d >= 1; d--) {
        for (const fact of shuffle((CARD_DAYS.days[d] || []).slice())) {
          if (fact[w.lang] || fact.de) queue.push({ d, fact, ago: date.getDate() - d });
        }
      }
    }
    return (w.dayQueue = queue);
  };

  function* dayFactStory(w, teller, listener, item) {
    const cast = [teller, listener];
    enlist(cast);
    try {
      const t = CARD_DAYS.intro[w.lang] || CARD_DAYS.intro.de;
      const fact = item.fact[w.lang] || item.fact.de;
      const date = t.date.replace("{d}", item.d);
      const years = (w.today || new Date()).getFullYear() - (item.fact.year || 0);
      const fill = (text) => text.replace(/\{date\}/g, date).replace(/\{years\}/g, years);
      go(listener, walkTo(listener, teller.x + (listener.x < teller.x ? -60 : 60) * w.baseScale, 110));
      yield* sync([listener], 8);
      if (lost(teller)) return;
      teller.face(listener.x);
      if (!lost(listener)) listener.face(teller.x);
      teller.hold("📅");
      anim(teller, "talk");
      speak(teller, fill(pick(item.ago === 0 ? t.today : item.ago === 1 ? t.yesterday : t.past)), 2.8);
      yield* wait(2.6);
      const text = fill(fact.text);
      const secs = clamp(2.5 + text.length * 0.045, 3.5, 7.5);
      speak(teller, text, secs);
      yield* wait(secs - 0.5);
      anim(teller, "idle");
      if (!lost(teller)) teller.hold(null);
      if (lost(listener)) return;
      anim(listener, "cheer");
      speak(listener, fill(fact.reply || pick(t.react)), 2.8);
      yield* wait(2.6);
    } finally {
      if (!lost(teller)) teller.hold(null);
      wrap(cast);
    }
  }

  /** Tells the next fact in the queue (the teller: `lead` if free, else any free elf). */
  const dayFact = (w, lead) => {
    const queue = dayQueue(w);
    if (!queue.length) return false;
    const free = w.elves.filter((e) => e.available && e.visible && !e.dragging && !e.airborne);
    const teller = lead && free.includes(lead) ? lead : pick(free);
    const listener = teller && nearestTo(free.filter((e) => e !== teller), teller.x)[0];
    if (!listener) return false;
    w.sceneAt.dayFact = w.time;
    w.story(dayFactStory(w, teller, listener, queue.shift()), "dayFact");
    return true;
  };

  // ---- The Christmas Eve band ---------------------------------------------------------
  // On December 24 (`world.today` from card.js, so ?date=2026-12-24 too) the village is a
  // jazz band. Half a minute after the card opens the `drums` elf calls everyone together;
  // an upright piano, a double bass and a drum kit pop out of the snow; two more elves take
  // the piano (tag `piano`, else anyone) and the bass (tag `bass`, else anyone; plucked), and
  // everybody else is the choir, left and right of the band (on narrow screens also on a
  // riser behind it). The drummer counts in, the card's music starts again from the top
  // (`world.music`, card.js) and everyone sings "Jingle Bells" to it, although the recording
  // is instrumental. The band plays the song once, takes a bow, and comes back for an encore
  // every few minutes. On any other day: admin button "band".
  //
  // SONG describes assets/audio/music.mp3, measured from the file (beat tracking and a
  // comparison with the melody; not checked by ear): "Jingle Bells" in F at about 175 beats a
  // minute, chorus – verse – chorus of 64 beats each, then a two-bar ending. Each lyric line
  // comes up on the beat it is sung on. Another recording needs new numbers here.
  const SONG = {
    first: 0.41, // seconds to the first beat
    beat: 0.3429, // seconds per beat
    end: 69.2, // the last chord has rung out (the file runs on to 70.7 s, then loops)
    hey: [30, 158], // beats of the "hey!" after "one-horse open sleigh"
    lines: [
      [0, "Jingle bells, jingle bells,"],
      [8, "jingle all the way!"],
      [16, "Oh, what fun it is to ride"],
      [23, "in a one-horse open sleigh – hey!"],
      [32, "Jingle bells, jingle bells,"],
      [40, "jingle all the way!"],
      [48, "Oh, what fun it is to ride"],
      [55, "in a one-horse open sleigh!"],
      [64, "Dashing through the snow"],
      [71, "in a one-horse open sleigh,"],
      [80, "o'er the fields we go,"],
      [88, "laughing all the way – ha ha ha!"],
      [96, "Bells on bobtails ring,"],
      [104, "making spirits bright,"],
      [111, "what fun it is to ride and sing"],
      [122, "a sleighing song tonight! Oh!"],
      [128, "Jingle bells, jingle bells,"],
      [136, "jingle all the way!"],
      [144, "Oh, what fun it is to ride"],
      [151, "in a one-horse open sleigh – hey!"],
      [160, "Jingle bells, jingle bells,"],
      [168, "jingle all the way!"],
      [176, "Oh, what fun it is to ride"],
      [183, "in a one-horse open sleigh!"],
    ],
  };

  // The instruments, drawn to the elves' measure (1 unit = 1 px of an unscaled elf); each
  // piece stands with its bottom edge on the ground.
  const BAND_ART = {
    // Upright piano from the side; whoever plays sits at its left
    piano: {
      w: 110,
      h: 140,
      svg: `<svg viewBox="0 0 110 140">
        <rect x="48" y="132" width="58" height="8" rx="2" fill="#24150b" />
        <rect x="50" y="14" width="52" height="120" rx="3" fill="#3d2616" />
        <rect x="50" y="14" width="6" height="120" fill="#5e3d24" />
        <rect x="62" y="26" width="32" height="40" rx="2" fill="none" stroke="#6b4526" stroke-width="1.5" />
        <rect x="62" y="84" width="32" height="38" rx="2" fill="none" stroke="#6b4526" stroke-width="1.5" />
        <rect x="46" y="8" width="60" height="8" rx="3" fill="#24150b" />
        <path d="M47 10 Q53 2 62 5 Q72 0 82 4 Q93 0 101 6 Q106 7 105 10 Z" fill="#ffffff" />
        <path d="M66 6 q7 -9 14 -2 q6 -7 13 0" fill="none" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round" />
        <circle cx="74" cy="5" r="3" fill="#c8102e" />
        <circle cx="81" cy="7" r="2.4" fill="#c8102e" />
        <path d="M50 42 L39 27" stroke="#5e3d24" stroke-width="3" stroke-linecap="round" />
        <rect x="36" y="20" width="3" height="19" rx="1" fill="#fffaf0" transform="rotate(-28 37.5 29.5)" />
        <rect x="14" y="77" width="40" height="9" rx="2" fill="#24150b" />
        <rect x="17" y="72" width="34" height="5" rx="1" fill="#fffaf0" />
        <path d="M22 72 v3 M26 72 v3 M32 72 v3 M36 72 v3 M40 72 v3 M46 72 v3" stroke="#1c1c1c" stroke-width="2" />
        <rect x="12" y="69" width="5" height="17" rx="2" fill="#3d2616" />
        <rect x="19" y="86" width="6" height="46" fill="#24150b" />
        <rect x="16" y="130" width="12" height="5" rx="1.5" fill="#24150b" />
        <rect x="40" y="131" width="9" height="3" rx="1.5" fill="#d9a520" />
      </svg>`,
    },
    stool: {
      w: 40,
      h: 37,
      svg: `<svg viewBox="0 0 40 37">
        <path d="M10 8 L6 37 M30 8 L34 37 M20 8 L20 37 M8 24 L32 24" fill="none" stroke="#5e3d24" stroke-width="3" stroke-linecap="round" />
        <rect x="3" y="0" width="34" height="9" rx="4.5" fill="#c8102e" />
        <rect x="3" y="6" width="34" height="3" rx="1.5" fill="#8f0c21" />
      </svg>`,
    },
    // Drum kit from the front; the drummer sits behind it
    kit: {
      w: 180,
      h: 120,
      svg: `<svg viewBox="0 0 180 120">
        <path d="M18 42 L18 118 M18 112 L8 120 M18 112 L28 120" fill="none" stroke="#9aa5ad" stroke-width="2.5" stroke-linecap="round" />
        <g class="band-kit__hat">
          <ellipse cx="18" cy="44" rx="17" ry="3.6" fill="#c99f2c" stroke="#8a6d1c" />
          <ellipse cx="18" cy="40" rx="17" ry="3.6" fill="#e9c349" stroke="#a8821a" />
        </g>
        <path d="M166 34 L166 118 M166 112 L156 120 M166 112 L176 120" fill="none" stroke="#9aa5ad" stroke-width="2.5" stroke-linecap="round" />
        <g class="band-kit__ride">
          <ellipse cx="160" cy="32" rx="23" ry="4.6" fill="#e9c349" stroke="#a8821a" transform="rotate(-8 160 32)" />
          <circle cx="160" cy="31" r="2.4" fill="#a8821a" />
        </g>
        <path d="M50 76 L42 118 M50 76 L58 118" fill="none" stroke="#9aa5ad" stroke-width="2.5" stroke-linecap="round" />
        <rect x="32" y="62" width="36" height="14" fill="#c8102e" />
        <ellipse cx="50" cy="76" rx="18" ry="4.5" fill="#c8102e" />
        <ellipse cx="50" cy="62" rx="18" ry="5" fill="#f7f3ea" stroke="#9aa5ad" stroke-width="1.5" />
        <path d="M126 96 L122 118 M152 96 L156 118" fill="none" stroke="#9aa5ad" stroke-width="2.5" stroke-linecap="round" />
        <rect x="122" y="70" width="34" height="28" fill="#c8102e" />
        <ellipse cx="139" cy="98" rx="17" ry="4.5" fill="#c8102e" />
        <ellipse cx="139" cy="70" rx="17" ry="5" fill="#f7f3ea" stroke="#9aa5ad" stroke-width="1.5" />
        <path d="M66 108 L58 120 M114 108 L122 120" fill="none" stroke="#9aa5ad" stroke-width="2.5" stroke-linecap="round" />
        <g class="band-kit__kick">
          <circle cx="90" cy="88" r="30" fill="#f7f3ea" stroke="#c8102e" stroke-width="6" />
          <circle cx="90" cy="88" r="25.5" fill="none" stroke="#9aa5ad" stroke-width="1" />
          <text x="90" y="87" text-anchor="middle" font-size="9.5" font-weight="800" fill="#23303a" font-family="system-ui, sans-serif">HCIUSE</text>
          <text x="90" y="97" text-anchor="middle" font-size="5.5" font-weight="700" fill="#c8102e" font-family="system-ui, sans-serif" letter-spacing="0.8">JAZZ TRIO</text>
        </g>
      </svg>`,
    },
    // Double bass from the front, drawn for a player standing at its left: one hand on the
    // neck, the other arm reaching across to pluck the strings
    bass: {
      w: 84,
      h: 190,
      svg: `<svg viewBox="0 0 84 190">
        <defs>
          <linearGradient id="band-wood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#cf8433" />
            <stop offset="1" stop-color="#8f4a17" />
          </linearGradient>
        </defs>
        <path d="M42 180 L42 190" stroke="#333" stroke-width="2.4" stroke-linecap="round" />
        <path d="M42 92 C52 92 60 95 64 102 C68 109 62 114 60 119 C58 124 70 129 73 143 C76 158 66 180 42 180 C18 180 8 158 11 143 C14 129 26 124 24 119 C22 114 16 109 20 102 C24 95 32 92 42 92 Z" fill="url(#band-wood)" stroke="#5c2e0e" stroke-width="2" />
        <path d="M31 127 q-4 7 0 14 M53 127 q4 7 0 14" fill="none" stroke="#3b1d08" stroke-width="2" stroke-linecap="round" />
        <path d="M34 20 L38 20 M46 20 L50 20 M34 27 L38 27 M46 27 L50 27" stroke="#24150b" stroke-width="2.6" stroke-linecap="round" />
        <circle cx="42" cy="12" r="5.6" fill="#a65f22" stroke="#5c2e0e" stroke-width="1.5" />
        <rect x="38" y="15" width="8" height="17" rx="2" fill="#8f4a17" stroke="#5c2e0e" stroke-width="1" />
        <rect x="38.5" y="30" width="7" height="100" rx="2" fill="#24150b" />
        <path d="M37 158 L47 158 L45 176 L39 176 Z" fill="#24150b" />
        <rect x="33" y="147" width="18" height="3" rx="1" fill="#e8d3a8" />
        <path d="M40 30 L39.4 158 M42 30 L42 158 M44 30 L44.6 158" fill="none" stroke="#f1e7c8" stroke-width="0.7" />
        <circle class="band-bass__hold" cx="42" cy="86" r="5.6" fill="#f2c9a0" />
        <g class="band-bass__pluck">
          <rect x="-6" y="117" width="44" height="11.5" rx="5.7" style="fill: var(--tunic, #2f7d4f)" />
          <circle cx="40" cy="122.8" r="5.6" fill="#f2c9a0" />
        </g>
      </svg>`,
    },
    // A riser for singers who find no room beside the band (narrow screens)
    riser: {
      w: 380,
      h: 70,
      svg: `<svg viewBox="0 0 380 70" preserveAspectRatio="none">
        <rect x="0" y="0" width="380" height="70" rx="4" fill="#7d4f24" />
        <rect x="0" y="0" width="380" height="7" rx="3" fill="#c99a62" />
        <path d="M0 30 H380 M0 52 H380" stroke="#6a421d" stroke-width="2" />
      </svg>`,
    },
  };

  /** One piece of the stage; place(x, ground, scale, z, flip) stands its bottom centre at (x, ground). */
  const stagePiece = (w, name) => {
    const art = BAND_ART[name];
    const el = document.createElement("div");
    el.className = `band-piece band-${name}`;
    el.setAttribute("aria-hidden", "true");
    el.style.width = `${art.w}px`;
    el.style.height = `${art.h}px`;
    el.innerHTML = `<div class="band-piece__in">${art.svg}</div>`;
    w.container.appendChild(el);
    return {
      el,
      place(x, ground, scale, z, flip = false) {
        el.style.transform = `translate3d(${(x - art.w / 2).toFixed(1)}px, ${(ground - art.h).toFixed(1)}px, 0) scale(${(flip ? -scale : scale).toFixed(3)}, ${scale.toFixed(3)})`;
        el.style.zIndex = String(z);
        w.snow.burst(x, ground - art.h * scale * 0.5, { count: 10, speed: 150 });
      },
      remove() {
        el.classList.add("is-leaving");
        setTimeout(() => el.remove(), 350);
      },
    };
  };

  /** Walks to x; the row (depth) changes along the way. */
  function* takePlace(elf, x, depth, speed = 130) {
    const from = elf.depth;
    const x0 = elf.x;
    const dist = Math.max(1, Math.abs(x - x0));
    const walk = walkTo(elf, x, speed);
    let dt = 0;
    for (let step = walk.next(); !step.done; step = walk.next(dt)) {
      dt = yield;
      elf.depth = from + (depth - from) * clamp(Math.abs(elf.x - x0) / dist, 0, 1);
    }
    elf.depth = depth;
  }

  /** Onto the riser behind the band: walk there, then hop up `lift` px. */
  function* ontoRiser(elf, x, depth, lift, lookAt) {
    yield* takePlace(elf, x, depth);
    for (let t = 0; t < 0.35; ) {
      t += yield;
      const k = Math.min(1, t / 0.35);
      elf.y = lift * k + Math.sin(k * Math.PI) * 16 * elf.scale;
    }
    elf.y = lift;
    elf.face(lookAt);
  }

  /** The elf's newest bubble stays for `secs` only, not for as long as reading it would take. */
  const brief = (elf, secs) => {
    const w = elf.world;
    const bubble = w.bubbles[w.bubbles.length - 1];
    if (bubble && bubble.elf === elf) bubble.speak = secs;
    elf.speakingUntil = w.time + secs;
  };

  /** A sung line: its bubble lasts as long as the phrase. */
  const sing = (elf, text, secs) => {
    elf.say(`♪ ${text} ♪`, secs, "", false);
    brief(elf, secs);
  };

  const bandState = (w) => w.band || (w.band = { playing: false, next: 30, gigs: 0, song: { first: SONG.first, beat: SONG.beat } });

  /** True on December 24 of the card's date. */
  const isChristmasEve = (w) => {
    const date = w.today || new Date();
    return date.getMonth() === 11 && date.getDate() === 24;
  };

  /**
   * Where the card's date is in the year: "before" (November 1 – December 23: the elves hint
   * at a surprise), "xmas" (December 24 – January 6: Christmas mode, the band plays) or
   * "after" (January 7 – October 31: they look back and count the days). André's choice,
   * 2026-12-17: Christmas mode lasts until January 6.
   */
  const xmasSeason = (w) => {
    const date = w.today || new Date();
    const month = date.getMonth();
    const day = date.getDate();
    if ((month === 11 && day >= 24) || (month === 0 && day <= 6)) return "xmas";
    return month >= 10 ? "before" : "after";
  };

  /** Days from the card's date to the next December 24 (0 on the day itself). */
  const daysToEve = (w) => {
    const date = w.today || new Date();
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    let eve = new Date(today.getFullYear(), 11, 24);
    if (today > eve) eve = new Date(today.getFullYear() + 1, 11, 24);
    return Math.round((eve - today) / 86400000);
  };

  /** True in the weeks before December 24 of the card's date (November 1 to December 23). */
  const beforeChristmasEve = (w) => {
    const date = w.today || new Date();
    return date.getMonth() === 10 || (date.getMonth() === 11 && date.getDate() < 24);
  };

  /** A hint at the Christmas Eve band: one free elf wonders aloud what happens here on the 24th, the nearest one guesses (admin "eveHint"). */
  function* eveWonder(elf, listener) {
    if (listener) elf.face(listener.x);
    elf.setAnim("talk");
    elf.say(L(elf, "eveWonder"), 4.4, "", false);
    yield* wait(3.8);
    elf.setAnim("idle");
  }

  const eveHint = (w) => {
    const free = w.elves.filter((e) => e.available && e.visible && !e.dragging && !e.airborne);
    if (!free.length) return false;
    const asker = pick(free);
    const near = nearestTo(free.filter((e) => e !== asker), asker.x)[0];
    asker.stop();
    asker.run(eveWonder(asker, near), "eveHint");
    // the neighbour answers; if it is in the air or asleep by then, whoever stands nearest does
    w.later(3, () => {
      const able = (e) => e !== asker && e.visible && !e.dragging && !e.airborne && !e.sleeping;
      const answerer = near && able(near) ? near : nearestTo(w.elves.filter(able), asker.x)[0];
      if (answerer) respond(answerer, asker, L(answerer, "eveMaybe"), null);
    });
    return true;
  };

  /** Before Christmas Eve: the first hint one to one and a half minutes in, then every few minutes (not into a scene, not with automatic scenes off). */
  const hintBeforeChristmasEve = (w) => {
    if (!beforeChristmasEve(w)) return;
    let hintIn = rand(60, 90);
    w.every((dt) => {
      hintIn -= dt;
      if (hintIn > 0) return true;
      hintIn = w.stories > 0 || !w.autoScenes || !eveHint(w) ? 2 : rand(150, 240);
      return true;
    });
  };

  /**
   * After Christmas mode the elves look back and forward: one starts, the nearest answers, the
   * first adds a last word (shared afterXmas: "line | answer | line", {days} until the next
   * Christmas Eve; admin "afterXmas").
   */
  function* lookBack(elf, listener, lines) {
    if (listener) elf.face(listener.x);
    elf.setAnim("talk");
    elf.say(lines[0], 3.6, "", false);
    yield* wait(lines[2] ? 6.2 : 3.4);
    if (lines[2]) {
      elf.say(lines[2], 3.6, "", false);
      yield* wait(3.2);
    }
    elf.setAnim("idle");
  }

  const afterXmas = (w) => {
    const free = w.elves.filter((e) => e.available && e.visible && !e.dragging && !e.airborne);
    if (!free.length) return false;
    const lines = w.sharedLine("afterXmas", { days: daysToEve(w) }).split(" | ").filter(Boolean);
    if (!lines.length) return false;
    const asker = pick(free);
    const near = nearestTo(free.filter((e) => e !== asker), asker.x)[0];
    asker.stop();
    asker.run(lookBack(asker, near, lines), "afterXmas");
    if (lines[1]) {
      w.later(3.1, () => {
        const able = (e) => e !== asker && e.visible && !e.dragging && !e.airborne && !e.sleeping;
        const answerer = near && able(near) ? near : nearestTo(w.elves.filter(able), asker.x)[0];
        if (answerer) respond(answerer, asker, lines[1], null);
      });
    }
    return true;
  };

  /** After January 6: the first look back 45–70 s in, then every few minutes (not into a scene, not with automatic scenes off). */
  const lookBackAfterXmas = (w) => {
    if (xmasSeason(w) !== "after") return;
    let talkIn = rand(45, 70);
    w.every((dt) => {
      talkIn -= dt;
      if (talkIn > 0) return true;
      talkIn = w.stories > 0 || !w.autoScenes || !afterXmas(w) ? 2 : rand(140, 220);
      return true;
    });
  };

  function* bandStory(w, drummer, pianist, bassist, choir) {
    const s = w.baseScale;
    const state = bandState(w);
    const players = [drummer, pianist, bassist];
    const cast = [...players, ...choir];
    const home = new Map(cast.map((e) => [e, e.depth]));
    const music = w.music || null;
    const bits = [];
    const here = (list) => list.filter((e) => !lost(e));
    let phase = "call"; // then "stage", "song", "bow"
    state.playing = true;
    enlist(cast);
    w.container.style.setProperty("--beat", `${SONG.beat}s`);
    try {
      // 1. The call
      cast.forEach((e) => e !== drummer && e.face(drummer.x));
      anim(drummer, "wave");
      // December 24 has its own call; on the other days of Christmas mode it is "still Christmas"
      shout(drummer, L(drummer, xmasSeason(w) === "xmas" && !isChristmasEve(w) ? "bandCallXmas" : "bandCall"), 3.2);
      yield* wait(2.3);
      anim(drummer, "idle");
      speak(pianist, L(pianist, "bandPiano"), 2.2);
      yield* wait(0.9);
      speak(bassist, L(bassist, "bandBass"), 2.2);
      yield* wait(0.9);
      const voice = here(choir)[0];
      if (voice) speak(voice, L(voice, "bandChoir"), 2.8);
      yield* wait(1);

      // 2. The stage: piano on the left, drums in the middle (a row further back), bass on the right
      const half = 204 * s;
      const cx = clamp(w.width / 2, half + 6, Math.max(half + 6, w.width - half - 6));
      const rows = { drums: 0.85, front: 0.5, riser: 1 };
      const sizeAt = (depth) => s * (1 - depth * 0.2);
      const zAt = (depth) => 10 + Math.round((1 - depth) * 10);
      const fs = sizeAt(rows.front);
      const ds = sizeAt(rows.drums);
      const spots = { piano: cx - 180 * s, drums: cx + 12 * s, bass: cx + 180 * s };
      const pianoStool = stagePiece(w, "stool");
      pianoStool.place(spots.piano - 3 * fs, w.groundY(rows.front), fs, zAt(rows.front) - 1);
      const piano = stagePiece(w, "piano");
      piano.place(spots.piano + 70 * fs, w.groundY(rows.front), fs, zAt(rows.front));
      const drumStool = stagePiece(w, "stool");
      drumStool.place(spots.drums, w.groundY(rows.drums), ds, zAt(rows.drums) - 1);
      const kit = stagePiece(w, "kit");
      kit.place(spots.drums, w.groundY(rows.drums), ds, zAt(rows.drums));
      const bass = stagePiece(w, "bass");
      bass.place(spots.bass - 36 * fs, w.groundY(rows.front), fs, zAt(rows.front), true);
      bass.el.style.setProperty("--tunic", bassist.el.style.getPropertyValue("--tunic"));
      bits.push(pianoStool, piano, drumStool, kit, bass);
      const unmanned = () => {
        piano.el.classList.toggle("is-unmanned", lost(pianist));
        kit.el.classList.toggle("is-unmanned", lost(drummer));
        bass.el.classList.toggle("is-unmanned", lost(bassist));
      };
      bass.el.classList.add("is-unmanned"); // until the bassist has taken hold of it

      // How each one stands or sits once in place (set again when the song starts)
      const pose = (e) => {
        if (lost(e)) return;
        if (e === pianist) {
          e.face(e.x + 10);
          e.setAnim(phase === "song" ? "piano" : "sit");
        } else if (e === drummer) {
          e.setAnim(phase === "song" ? "drums" : "count");
        } else if (e === bassist) {
          e.face(e.x - 10);
          e.setAnim("bass");
        } else {
          e.face(cx);
          e.setAnim(phase === "song" ? "sing" : "idle");
        }
        if (phase === "song") e.feel("happy", SONG.end + 6);
      };
      const thenPose = (e) =>
        go(
          e,
          (function* settle() {
            pose(e);
            yield;
          })()
        );
      const seat = { piano: [pianist, rows.front], drums: [drummer, rows.drums], bass: [bassist, rows.front] };
      const toInstrument = (e) => {
        const name = Object.keys(seat).find((k) => seat[k][0] === e);
        go(e, takePlace(e, spots[name], seat[name][1]));
        thenPose(e);
      };
      players.forEach(toInstrument);

      // The choir: beside the band, alternating left and right; whoever finds no room
      // there stands on a riser behind the band
      const edge = half + 40 * s;
      const margin = 34 * s;
      const flank = Math.min(cx, w.width - cx) - edge - margin; // free snow on either side
      const perSide = (step) => Math.max(0, Math.floor(flank / step) + 1);
      // shoulder to shoulder where there is room, closer together where there isn't
      const step = [84, 70, 58].map((u) => u * s).find((u) => perSide(u) * 2 >= choir.length) || 44 * s;
      const room = perSide(step) * 2;
      const riserSlots = [-104, 64, -48, -160, 116, 170].map((u) => cx + u * s);
      let riser = null;
      const toChoir = (e) => {
        const i = choir.indexOf(e);
        if (i < room || i >= room + riserSlots.length) {
          const k = i < room ? i : i - riserSlots.length; // (more singers than room: they squeeze in at the edges)
          go(e, takePlace(e, cx + (k % 2 ? 1 : -1) * (edge + Math.floor(k / 2) * step), home.get(e), 120));
        } else {
          if (!riser) {
            riser = stagePiece(w, "riser");
            riser.place(cx, w.groundY(rows.riser), s, zAt(rows.riser) - 1);
            bits.push(riser);
          }
          go(e, ontoRiser(e, riserSlots[i - room], rows.riser, BAND_ART.riser.h * s, cx));
        }
        thenPose(e);
      };
      here(choir).forEach(toChoir);

      // Whoever is free again joins in: a player goes back to the instrument, anyone else
      // (also elves that missed the call, and nappers) to the choir
      let checkIn = 1;
      w.every((dt) => {
        if (phase !== "stage" && phase !== "song") return phase !== "over";
        checkIn -= dt;
        if (checkIn > 0) return true;
        checkIn = 1;
        for (const e of w.elves) {
          if (!lost(e) || !e.visible || e.dragging || e.airborne || e.protected || e.responding) continue;
          if (e.sleeping) e.stop(); // nobody sleeps through the concert
          if (!e.available) continue;
          enlist([e]);
          if (players.includes(e)) {
            toInstrument(e);
          } else {
            if (!cast.includes(e)) {
              home.set(e, e.depth);
              cast.push(e);
              choir.push(e);
            }
            toChoir(e);
          }
        }
        return true;
      });
      phase = "stage";

      yield* sync(cast, 12);
      if (!here(players).length) return;
      unmanned();
      yield* wait(0.6);

      // 3. The count-in: the music goes quiet and starts again from the top
      const counter = here(players)[0];
      if (music && !music.isOn()) remark(here(choir)[1] || counter, w.sharedLine("bandMuted"), 3);
      if (music) music.hush();
      yield* wait(0.5);
      // "One … two … one, two, three, four!": two slow counts, then one per beat
      const counts = L(counter, "bandCount")
        .split("… ")
        .map((part, i, all) => (i < all.length - 1 ? `${part}…` : part));
      const slow = Math.max(1, counts.length - 1);
      for (let i = 0; i < counts.length; i++) {
        const beats = i < slow ? 4 / slow : 4;
        if (!lost(counter)) {
          counter.shout(counts[i], 1, "", false);
          brief(counter, beats * SONG.beat * 0.9);
        }
        yield* wait(beats * SONG.beat);
      }
      if (music) music.playFrom(0);

      // 4. The song
      phase = "song";
      here(cast).filter(idle).forEach(pose);
      [piano, kit, bass].forEach((p) => p.el.classList.add("is-playing"));
      const lite = () => document.body.classList.contains("is-lite");
      let t = 0; // seconds into the song: the music's own clock while it is running
      let real = 0;
      let wasOn = music ? music.isOn() : false;
      let pulledAt = -9;
      let nextLine = 0;
      let lastBeat = -1;
      let turn = 0;
      while (t < SONG.end && real < SONG.end + 15) {
        const dt = yield;
        real += dt;
        if (music) {
          const on = music.isOn();
          if (on && !wasOn) {
            // switched on in the middle of the song: it joins the band where the band is
            music.playFrom(t);
            pulledAt = real;
          }
          wasOn = on;
        }
        if (music && music.moving()) {
          const heard = music.time();
          if (Math.abs(heard - t) < 2) t = heard;
          else {
            t += dt;
            if (real - pulledAt > 2) {
              music.playFrom(t); // drifted far apart (a long stall): back together
              pulledAt = real;
            }
          }
        } else {
          t += dt;
        }
        const at = (t - SONG.first) / SONG.beat; // beats since the first one

        const line = SONG.lines[nextLine];
        if (line && at >= line[0] - 0.6) {
          nextLine += 1;
          const next = SONG.lines[nextLine];
          const secs = clamp(((next ? next[0] : line[0] + 8) - line[0]) * SONG.beat * 0.95, 1.6, 3);
          const everyone = here(cast);
          const voices = here(choir);
          const lead = voices.length ? voices[turn++ % voices.length] : everyone[0];
          if (lead) sing(lead, line[1], secs);
          // everyone sings along: the mouths move for the phrase
          everyone.forEach((e) => e !== lead && (e.talkUntil = w.time + secs * rand(0.7, 0.85)));
        }

        const beat = Math.floor(at);
        if (beat > lastBeat) {
          lastBeat = beat;
          if (beat % 4 === 0) unmanned();
          if (beat >= 0 && beat % (lite() ? 4 : 2) === 0) {
            const e = pick(here(cast));
            if (e) {
              const head = e.headPoint();
              w.floater(head.x + rand(-14, 14) * e.scale, head.y - 70 * e.scale, pick(["🎵", "🎶", "🎵", "✨"]));
            }
          }
          if (SONG.hey.includes(beat)) {
            here(choir)
              .filter((e) => e.y === 0)
              .forEach((e) => go(e, hop(e, 300)));
          }
        }
      }

      // 5. The last chord, and a bow
      phase = "bow";
      [piano, kit, bass].forEach((p) => p.el.classList.remove("is-playing"));
      here(cast).forEach((e) => anim(e, "cheer"));
      w.snow.burst(cx, w.groundY(0.5) - 150 * s, { count: 60, speed: 380 });
      const caller = here(players)[0] || here(cast)[0];
      if (caller) shout(caller, L(caller, "bandEnd"), 3.6);
      yield* wait(1.8);
      const fans = shuffle(here(choir));
      if (fans[0]) speak(fans[0], L(fans[0], "bandEncore"), 2.2);
      if (fans[1]) w.later(0.7, () => speak(fans[1], L(fans[1], "bandBravo"), 2.2));
      yield* wait(1.5);
      here(players).forEach((e) => anim(e, "crouch"));
      const thanks = here(players)[1] || here(players)[0];
      if (thanks) speak(thanks, L(thanks, "bandThanks"), 2.4);
      yield* wait(1.9);
    } finally {
      phase = "over";
      if (music) music.release();
      bits.forEach((b) => b.remove());
      for (const e of cast) {
        if (!lost(e) && e.y > 0) {
          e.airborne = true; // off the riser
          e.vy = 0;
        }
      }
      wrap(cast);
      // Everyone back to their own row
      let k = 0;
      const from = new Map(cast.map((e) => [e, e.depth]));
      w.every((dt) => {
        k = Math.min(1, k + dt / 0.6);
        cast.forEach((e) => (e.depth = from.get(e) + (home.get(e) - from.get(e)) * k));
        return k < 1;
      });
      state.playing = false;
      state.gigs += 1;
      state.next = rand(150, 210); // seconds until the encore (Christmas Eve only)
    }
  }

  /**
   * Casts the band and starts it. Everybody joins: games and naps end (but not a scene, a
   * rescue or an answer to the visitor).
   * @param {Object} w - the world
   * @param {Object} [lead] - an elf that should drum (the admin button's pick)
   * @param {boolean} [anyDrummer] - don't wait for the `drums` elf if it is busy
   * @returns {boolean} false if the band can't be cast right now
   */
  const startBand = (w, lead = null, anyDrummer = false) => {
    const state = bandState(w);
    if (state.playing || w.water) return false;
    const joins = (e) =>
      e.visible && !e.airborne && !e.dragging && !e.protected && !e.responding && !(e.social && e.social.kind === "gift");
    const ready = w.elves.filter(joins);
    const drummers = w.elves.filter((e) => e.has("drums"));
    const drummer =
      (lead && lead.has("drums") && joins(lead) && lead) ||
      drummers.find(joins) ||
      (anyDrummer || !drummers.length ? (lead && joins(lead) && lead) || pick(ready) : null);
    if (!drummer || ready.length < 3) return false;
    const rest = shuffle(ready.filter((e) => e !== drummer));
    const take = (tag) => rest.splice(Math.max(0, rest.findIndex((e) => e.has(tag))), 1)[0];
    const pianist = take("piano");
    const bassist = take("bass");
    w.story(bandStory(w, drummer, pianist, bassist, rest), "band");
    return true;
  };

  /** Christmas mode (December 24 – January 6): the first concert half a minute after the card opens, then encores. */
  const bandOnChristmasEve = (w) => {
    if (xmasSeason(w) !== "xmas") return;
    const state = bandState(w);
    let waited = 0;
    w.every((dt) => {
      if (state.playing) return true;
      state.next -= dt;
      if (state.next > 0) return true;
      // not before the link's favourites, not into another scene, and encores only while automatic scenes are on (admin switch)
      if (w.first.length || w.santaDue || w.stories > 0 || (state.gigs > 0 && !w.autoScenes) || !startBand(w, null, waited > 20)) {
        state.next = 1.5;
        waited += 1.5;
        return true;
      }
      waited = 0;
      return true;
    });
  };

  // ---- Santa Claus on Christmas Eve ----
  function* santaStory(w, elf) {
    enlist([elf]);
    try {
      anim(elf, "talk");
      speak(elf, L(elf, "santaBrb"), 2.6);
      yield* wait(2.4);
      anim(elf, "idle");
      go(elf, hop(elf, 420));
      yield* wait(0.25);
      if (lost(elf)) return;
      w.snow.burst(elf.x, elf.groundY - 60 * elf.scale, { count: 80, speed: 300 });
      elf.setCostume("santa");
      yield* sync([elf], 2);
      anim(elf, "wave");
      shout(elf, w.recipient ? L(elf, "santaHo", { name: w.recipient }) : L(elf, "santaHoNoName"), 3.6);
      yield* wait(2.8);
      const able = (e) => e !== elf && e.visible && !e.dragging && !e.airborne && !e.sleeping;
      const doubter = nearestTo(w.elves.filter(able), elf.x)[0];
      if (doubter) respond(doubter, elf, L(doubter, "santaSpot", { name: elf.name }), null);
      yield* wait(2.4);
      if (doubter && !lost(elf)) elf.face(doubter.x);
      anim(elf, "talk");
      speak(elf, L(elf, "santaDeny"), 3);
      yield* wait(2.4);
      if (!lost(elf)) {
        anim(elf, "throw");
        const hand = elf.handPoint();
        w.dropGift(w.clampX(hand.x + elf.facing * 70 * elf.scale, elf), hand.y - 90 * elf.scale);
        yield* wait(0.6);
      }
    } finally {
      elf.setCostume("santa"); // also when it was dragged off in the middle of it
      wrap([elf]);
    }
  }

  const santaElf = (w) => w.elves.find((e) => e.has("santa"));

  /** Admin: dresses the `santa` elf up, or back into its own clothes. */
  const santaSuit = (w) => {
    const elf = santaElf(w);
    if (!elf || !elf.available) return false;
    if (elf.costume) {
      w.snow.burst(elf.x, elf.groundY - 60 * elf.scale, { count: 50, speed: 260 });
      elf.setCostume(null);
      return true;
    }
    w.story(santaStory(w, elf), "santaSuit");
    return true;
  };

  /** December 24: a few seconds in, as soon as the elf has arrived and no scene runs. */
  const santaOnChristmasEve = (w) => {
    if (!isChristmasEve(w) || !santaElf(w)) return;
    w.santaDue = true; // the favourites and the band wait for it
    let suitIn = 5;
    let tries = 0;
    w.every((dt) => {
      suitIn -= dt;
      if (suitIn > 0) return true;
      if (w.stories === 0 && !santaElf(w).costume && santaSuit(w)) w.santaDue = false;
      // busy for too long (or dressed by hand): the others needn't wait any more
      if (++tries > 20 || santaElf(w).costume) w.santaDue = false;
      suitIn = 1;
      return !santaElf(w).costume && !w.activeStories.some((s) => s.name === "santaSuit");
    });
  };

  // ---- Favourite scenes from the link ----
  /** Short performances that are no stories; a favourite doesn't cut them off. */
  const ANNOUNCING = new Set(["greet", "calendar", "eveHint", "dayFact"]);

  /**
   * Plays the scenes in `w.first` (names of scenes, in this order) before any random one. A
   * scene that can't be cast here (e.g. the screen is too narrow for it) is skipped after a while.
   */
  const favouritesFirst = (w) => {
    if (!w.first.length) return;
    let startIn = 7;
    let tries = 0;
    w.every((dt) => {
      w.nextScene = Math.max(w.nextScene, 25); // random scenes afterwards
      if (!w.autoScenes) return true;
      startIn -= dt;
      if (startIn > 0) return true;
      const arriving = w.elves.some((e) => e.visible && !e.dragging && (e.x < 0 || e.x > w.width));
      if (w.stories > 0 || w.santaDue || arriving || w.elves.some((e) => ANNOUNCING.has(e.task))) {
        startIn = 2.5;
        return true;
      }
      if (w.trigger(w.first[0])) {
        w.first.shift();
        tries = 0;
        startIn = 4;
      } else if (++tries >= 5) {
        w.first.shift();
        tries = 0;
        startIn = 0.5;
      } else {
        startIn = 1.5;
      }
      return w.first.length > 0;
    });
  };

  // ---- Registration ----------------------------------------------------------------
  const story = (fn, name) => (elf, w, ...args) => {
    w.story(fn(w, elf, ...args), name);
  };

  window.XmasElves.register({
    scenes: [
      {
        name: "muse",
        solo: true,
        cooldown: 0,
        warmup: 6,
        weight: (elf) => (elf.persona.musing ? elf.museWeight : 0),
        start: (elf) => elf.run(muse(elf), "muse"),
      },
      {
        name: "quote",
        solo: true,
        cooldown: 30,
        warmup: 25,
        weight: (elf) => (elf.has("quotes") ? 1.2 : 0),
        start: (elf) => elf.run(quote(elf), "muse"),
      },
      {
        name: "sneeze",
        solo: true,
        cooldown: 80,
        warmup: 30,
        weight: (elf, w) => (w.elves.some((e) => e !== elf && e.has("epidemic")) ? 0.3 + elf.snow * 0.8 : 0),
        start: (elf) => elf.run(sneeze(elf), "sneeze"),
      },
      {
        name: "benchPress",
        solo: true,
        cooldown: 120,
        warmup: 50,
        weight: (elf, w) => (elf.persona.benchStart && !w.water ? 0.7 : 0),
        start: (elf) => elf.run(benchPress(elf), "bench"),
      },
      {
        name: "mushroom",
        solo: true,
        cooldown: 100,
        warmup: 40,
        weight: (elf, w) => (elf.persona.mushroom && !w.water ? 0.9 : 0),
        start: (elf) => elf.run(findMushroom(elf), "mushroom"),
      },
      {
        name: "heliRide",
        cooldown: 360,
        warmup: 120,
        weight: (elf, w) => (elf.persona.rideCall && elf.has("ride") && withTag(w, "ride", [elf]) && !w.water ? 0.6 : 0),
        start(elf, w) {
          const partner = withTag(w, "ride", [elf]);
          if (!partner) return false;
          w.story(rideStory(w, elf, partner), "heliRide");
        },
      },
      {
        name: "sarex",
        cooldown: 360,
        warmup: 150,
        weight: (elf, w) => (elf.persona.sarex && elf.has("ride") && withTag(w, "ride", [elf]) && !w.water ? 0.5 : 0),
        start(elf, w) {
          const partner = withTag(w, "ride", [elf]);
          if (!partner) return false;
          w.story(rideStory(w, elf, partner, "sarex"), "sarex");
        },
      },
      {
        name: "dayFact",
        cooldown: 90,
        warmup: 60,
        weight: (elf, w) => (dayQueue(w).length && othersAvailable(w, [elf]).length ? 0.9 : 0),
        start: (elf, w) => (dayFact(w, elf) ? undefined : false),
      },
      {
        name: "heliExercise",
        cooldown: 360,
        warmup: 140,
        weight: (elf, w) => (elf.persona.exerciseCall && elf.has("exercise") && !w.water && othersAvailable(w, [elf]).length ? 0.5 : 0),
        start(elf, w) {
          const partner = pick(othersAvailable(w, [elf]));
          if (!partner) return false;
          w.story(rideStory(w, elf, partner, "exercise"), "heliExercise");
        },
      },
      {
        name: "bowling",
        cooldown: 300,
        warmup: 120,
        weight: (elf, w) => (elf.persona.bowlCall && elf.has("bowl") && !w.water && w.width >= 700 && othersAvailable(w, [elf]).length >= 3 ? 0.6 : 0),
        start(elf, w) {
          const pins = shuffle(othersAvailable(w, [elf])).slice(0, 3 + Math.floor(Math.random() * 3));
          if (pins.length < 3) return false;
          w.story(bowlingStory(w, elf, pins), "bowling");
        },
      },
      {
        name: "quidditch",
        cooldown: 420,
        warmup: 150,
        weight: (elf, w) =>
          elf.persona.ladybugCall && elf.has("ladybug") && withTag(w, "ladybug", [elf]) && !w.water && w.width >= 900 ? 0.6 : 0,
        start(elf, w) {
          const partner = withTag(w, "ladybug", [elf]);
          if (!partner) return false;
          const batter = withTag(w, "bats", [elf, partner]);
          const dj = withTag(w, "dj", [elf, partner, batter].filter(Boolean));
          const crowd = shuffle(othersAvailable(w, [elf, partner, batter, dj].filter(Boolean))).slice(0, 7);
          w.story(quidditchStory(w, elf, partner, batter, dj, crowd), "quidditch");
        },
      },
      {
        name: "mushroomQuiz",
        cooldown: 240,
        warmup: 90,
        weight: (elf, w) => (elf.persona.mushroom && !w.water && othersAvailable(w, [elf]).length >= 2 ? 0.8 : 0),
        start: (elf, w) => startQuiz(w),
      },
      {
        name: "streusel",
        cooldown: 150,
        weight: (elf, w) => (elf.has("aachen") && withTag(w, "aachen", [elf]) ? 1 : 0),
        start(elf, w) {
          const guests = w.elves.filter((e) => e !== elf && e.has("aachen") && e.available);
          if (!guests.length) return false;
          story(streuselStory, "streusel")(elf, w, guests);
        },
      },
      {
        name: "bake",
        cooldown: 150,
        weight: (elf, w) => (elf.has("baker") && elf.persona.bake && othersAvailable(w, [elf]).length >= 2 ? 1 : 0),
        start(elf, w) {
          const guests = shuffle(othersAvailable(w, [elf])).slice(0, 4);
          if (guests.length < 2) return false;
          story(bakeStory, "bake")(elf, w, guests);
        },
      },
      {
        name: "sar",
        cooldown: 120,
        weight: (elf, w) => (elf.has("sar") && withTag(w, "sar", [elf]) ? 1.2 : 0),
        start(elf, w) {
          const partner = withTag(w, "sar", [elf]);
          if (!partner) return false;
          const [spotter, model] = elf.has("ai") && !partner.has("ai") ? [partner, elf] : [elf, partner];
          w.story(sarStory(w, spotter, model), "sar");
        },
      },
      {
        name: "rumour",
        cooldown: 150,
        weight: (elf, w) => (!elf.has("disinfo") && withTag(w, "disinfo", [elf]) ? 1 : 0),
        start(elf, w) {
          const debunker = withTag(w, "disinfo", [elf]);
          if (!debunker) return false;
          const pool = nearestTo(
            othersAvailable(w, [elf, debunker]).filter((e) => !e.has("disinfo") && !e.has("factcheck")),
            elf.x
          );
          const believers = pool.slice(0, pool.length >= 2 && chance(0.6) ? 2 : 1);
          if (!believers.length) return false;
          const checker = withTag(w, "factcheck", [elf, debunker, ...believers]);
          w.story(rumourStory(w, elf, believers, debunker, checker), "rumour");
        },
      },
      {
        name: "lecture",
        cooldown: 180,
        weight: (elf, w) => (elf.has("teacher") && elf.persona.quiz && othersAvailable(w, [elf]).length >= 2 ? 1 : 0),
        start(elf, w) {
          const students = nearestTo(othersAvailable(w, [elf]), elf.x).slice(0, 3);
          if (students.length < 2) return false;
          story(lectureStory, "lecture")(elf, w, students, elf.own("quiz"));
        },
      },
      {
        name: "calibrate",
        cooldown: 180,
        weight: (elf, w) => (elf.has("abm") && elf.persona.calibrate && othersAvailable(w, [elf]).length >= 2 ? 1 : 0),
        start(elf, w) {
          const agents = shuffle(othersAvailable(w, [elf])).slice(0, 3);
          if (agents.length < 2) return false;
          story(calibrateStory, "calibrate")(elf, w, agents);
        },
      },
      {
        name: "usb",
        cooldown: 180,
        weight: (elf) => (elf.has("security") ? 0 : 0.8),
        start(elf, w) {
          w.story(usbStory(w, elf, withTag(w, "security", [elf])), "usb");
        },
      },
      {
        name: "flood",
        cooldown: 180,
        weight: (elf) => (elf.has("flood") && elf.persona.drill ? 1 : 0),
        start: (elf, w) => startFlood(w, elf, "drill"),
      },
      {
        // Christmas Eve starts it by itself (bandOnChristmasEve); on other days admin only
        name: "band",
        cooldown: 0,
        weight: () => 0.0001,
        auto: false,
        start: (elf, w) => (startBand(w, elf, true) ? undefined : false),
      },
      {
        // Admin only (weight 0): a flood drill where someone ends up in the water
        name: "heli",
        cooldown: 0,
        weight: (elf) => (elf.has("flood") && elf.persona.drill ? 0.0001 : 0),
        auto: false,
        start: (elf, w) => startFlood(w, elf, "drill", "heli"),
      },
      {
        // Admin only: as above, but the DGzRS sends a rescue boat
        name: "boat",
        cooldown: 0,
        weight: (elf) => (elf.has("flood") && elf.persona.drill ? 0.0001 : 0),
        auto: false,
        start: (elf, w) => startFlood(w, elf, "drill", "boat"),
      },
    ],

    topics: [
      {
        name: "rwth",
        pattern: /RWTH/,
        cooldown: 9,
        react(w, speaker) {
          let delay = 0.7;
          let sighed = false;
          const listeners = w.elves.filter((e) => e !== speaker && e.visible && !e.dragging && !e.airborne && !e.sleeping);
          for (const e of shuffle(listeners)) {
            if (e.has("aachen")) {
              if (!chance(0.85)) continue;
              const line = L(e, "agreeRwth");
              w.later(delay, () => respond(e, speaker, line, "cheer", "👍"));
              delay += rand(0.6, 1);
            } else if (!sighed && chance(0.3)) {
              sighed = true;
              w.later(delay + 0.8, () => respond(e, speaker, w.sharedLine("rwthSigh"), null));
            }
          }
        },
      },
      {
        name: "streusel",
        pattern: /Streusel/,
        cooldown: 30,
        react(w, speaker) {
          const fans = shuffle(w.elves.filter((e) => e !== speaker && e.has("aachen") && e.visible && !e.sleeping)).slice(0, 2);
          fans.forEach((e, i) => w.later(0.8 + i * 0.9, () => respond(e, speaker, L(e, "agreeStreusel"), "cheer", "🥯")));
        },
      },
      {
        name: "sneeze",
        pattern: /Hatschi|Achoo|🤧/,
        cooldown: 60,
        react(w, speaker) {
          const lead = w.elves.find(
            (e) => e !== speaker && e.has("epidemic") && (e.available || (e.task === "talk" && !e.responding))
          );
          if (lead && !speaker.el.classList.contains("has-mask")) {
            w.story(maskStory(w, lead, speaker), "masks");
          } else {
            const near = nearestTo(w.elves.filter((e) => e !== speaker && e.visible && !e.sleeping), speaker.x)[0];
            if (near) w.later(0.6, () => remark(near, w.sharedLine("bless"), 1.8));
          }
        },
      },
    ],

    /** Things the admin panel (?admin) can start directly. */
    actions: { birds, drone, star, greeting, eveHint, afterXmas, calendarTug, santaSuit },

    hooks: {
      /** Clicking the snowy floor plants a mushroom there (during a quiz round a click on a mushroom answers). */
      floorClick(w, x, depth, y) {
        if (quizClick(w, x, y)) return; // an answer in André's quiz, not a new mushroom
        if (w.inWater(x)) return;
        const row = Math.round(depth * 3) / 3; // snap to the nearest row of elves
        if (w.mushrooms.length >= MAX_PLANTED) {
          // tidy away the oldest – but never one André's quiz is using right now
          const patch = w.quiz.active ? w.quiz.active.patch : [];
          const oldest = w.mushrooms.find((m) => !patch.includes(m));
          if (!oldest) return;
          oldest.hide();
        }
        const mushroom = sprout(w, x, row);
        // Five or more on the snow (three kinds at least, one per round): André starts a quiz with them
        if (!w.quiz.active && w.time - w.quiz.at > 30 && w.mushrooms.length >= QUIZ_PLANTED && new Set(w.mushrooms.map((m) => m.kind)).size >= QUIZ_ROUNDS && startQuiz(w, w.mushrooms.slice())) return;
        const reporter = w.elves.find((e) => e.persona.mushroom && e.available);
        if (reporter && chance(0.7) && w.time - (w.reportedAt ?? -1e9) > 15) {
          w.reportedAt = w.time;
          reporter.stop();
          reporter.run(reportMushroom(reporter, mushroom), "mushroom");
        }
      },
      /** Birds, drones and shooting stars, now and then (not while the sleigh is out). */
      start(w) {
        // The season, for everything that depends on it (decor.js reads these too)
        w.xmas = xmasSeason(w);
        w.daysToEve = daysToEve(w);
        // A tap on a mushroom hidden behind an elf (phones) still answers the quiz
        w.quizTap = (x, y) => quizClick(w, x, y);
        watchBoard(w);
        // Scores from earlier visits on this machine: the board stands from the start and an elf writes them up
        loadScores(w);
        if (w.quiz.scores.size && quizBoard(w)) w.quiz.boardDue = true;
        // Group scenes have no warm-up of their own: the first quiz comes after 90 s at the earliest
        if (w.sceneAt.mushroomQuiz === undefined) w.sceneAt.mushroomQuiz = w.time + 90 - 240;
        // Greetings from the rest of IMIS, within the first half minute (tried again until an elf is free)
        let greetIn = rand(12, 22);
        w.every((dt) => {
          greetIn -= dt;
          if (greetIn > 0) return true;
          if (greeting(w)) return false;
          greetIn = 1.5;
          return true;
        });
        // An elf dangles from the Advent calendar's corner, so the visitor notices it
        tugEarlyOn(w);
        // December 24: Santa Claus is here
        santaOnChristmasEve(w);
        // The scenes picked for this link, before the random ones
        favouritesFirst(w);
        // December 24: the band, half a minute in
        bandOnChristmasEve(w);
        // The weeks before: now and then an elf wonders what happens here on Christmas Eve
        hintBeforeChristmasEve(w);
        // After January 6: they look back on Christmas and count the days to the next
        lookBackAfterXmas(w);
        // Sung lines get their own bubble style
        w.bubbleStyles.push((elf, text) => (text.startsWith("♪") ? "bubble--song" : ""));
        // The first fact about today's date (days.js), after the greeting
        let factIn = rand(40, 50);
        w.every((dt) => {
          factIn -= dt;
          if (factIn > 0 || w.first.length) return true; // after the link's favourites
          if (!dayQueue(w).length || dayFact(w)) return false;
          factIn = 2;
          return true;
        });
        let next = rand(14, 24);
        w.every((dt) => {
          next -= dt;
          if (next > 0 || w.sleigh) return true;
          next = rand(24, 44);
          pick([birds, birds, drone, star, star])(w);
          return true;
        });
      },
      fell(w, elf) {
        if (w.time - (w.helpAt ?? -1e9) < 14 || !chance(0.55)) return;
        const helper = withTag(w, "helper", [elf]);
        if (!helper) return;
        w.helpAt = w.time;
        w.story(helpStory(w, helper, elf), "help");
      },
      snowmanMelting(w) {
        if (w.stories > 0 || w.time - (w.sceneAt.flood ?? -1e9) < 60) return;
        const lead = w.elves.find((e) => e.has("flood") && e.persona.melt && e.available) || withTag(w, "flood");
        if (lead) startFlood(w, lead, "melt");
      },
      sleigh(w, sleigh, talker) {
        const santa = w.elves.find((e) => e.costume === "santa" && e.visible && !e.dragging);
        if (santa && chance(0.6)) {
          w.later(2.6, () => remark(santa, L(santa, "santaColleague"), 3.2));
          return;
        }
        const model = w.elves.find((e) => e.has("ai") && e.visible && !e.dragging && e.own("objectDetect"));
        if (model && chance(0.45)) {
          detectSanta(w, sleigh, model);
          return;
        }
        const worrier = w.elves.find((e) => e.has("security") && e !== talker && e.visible && e.own("santa"));
        if (worrier && chance(0.4)) w.later(2.6, () => remark(worrier, L(worrier, "santa"), 3.2));
      },
    },
  });
})();
