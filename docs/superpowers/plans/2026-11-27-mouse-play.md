# Mouse Play and Acrobatics (Round 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** New elf moves (somersault, cartwheel, handstand, head spin, pyramid) and mouse play (drop things from the sky, laser pointer, cursor chase).

**Architecture:** Moves are generator behaviours in `elves.js` (exported in `kit`, used by the director and admin triggers). Mouse play lives in a new classic script `play.js` that registers a `start` hook via `XmasElves.register` and attaches its own pointer listeners.

**Tech Stack:** Vanilla JS (classic scripts, works from `file://`), CSS animations; tests are headless Playwright scripts (playwright-core, channel chrome) in the session scratchpad `pw/` folder, as for earlier features.

**Spec:** `docs/superpowers/specs/2026-11-27-mouse-play-design.md`

## Global Constraints

- No external dependencies; relative paths; classic scripts.
- `prefers-reduced-motion` (`world.reducedMotion`): no new movement, no laser, no chase, no drops.
- Never enlist `elf.protected` elves (rescue, scene, answering); never send elves into flood water (`world.clampX` / `dryX`).
- At most 3 dropped things on the floor at once; they vanish like presents (40 s).
- Floor click still sprouts a mushroom; clicks on `.elf, button, a, input, .card, .talk, .admin, .intro, .sleigh` unchanged.
- German and English lines for every new spoken moment.

## Review Focus

1. Press-and-hold on an elf must still drag it, not start the laser.
2. The click that ends a laser hold must not also drop an item or sprout a mushroom.
3. Dropping into the flooded stretch: item floats away (existing `inWater` removal), nobody runs into the water.
4. Touch: a long press must not open the context menu or select text; a short tap in the sky drops an item.
5. Elves mid-move that get dragged/thrown must reset `spin` and the head-spin class.

---

### Task 1: Solo acrobatics

**Files:** Modify `elves.js` (behaviours near `hop`, `LINES` de/en, `direct()` options, `trigger()`/`triggerNames()`, `kit`, `raceForGift` winner), `styles.css` (`.elf.is-headspin`, `.elf.is-handstand`), `card.js` (`ADMIN_TEXT` labels).

**Interfaces – Produces:** generators `somersault(elf, dir = 1)`, `cartwheel(elf)`, `handstand(elf)`, `headSpin(elf)`; exported in `kit`; trigger names `somersault`, `cartwheel`, `handstand`, `headspin`; director option `acro` (weight 0.9, with music 1.4) picking one at random.

- [ ] Test `pw/acro.mjs`: for each trigger name, `world.trigger(name)` returns true; within 2 s some elf has `spin !== 0` (or class `is-headspin`); after 6 s that elf is back to `spin === 0`, `y === 0`, no `is-headspin`; no page errors.
- [ ] Run → fails (unknown trigger names).
- [ ] Implement: rotation via `elf.spin` (degrees, `.elf__spin` origin 50% 60%). Somersault: `jump(600)`, spin `dir*360` proportional to airtime. Cartwheel: ~1 s, moves `facing*150*baseScale` (clamped by `clampX`), spin `facing*360`, `y = sin(πt)*18*scale`. Handstand: rotate to 180 in 0.3 s, hold 1.6–2.4 s with anim `dangle` (kicking legs), rotate back. Head spin: spin 180, class `is-headspin` (CSS `rotateY` 0.35 s linear infinite on `.elf__figure`) 1.5–2.5 s. Every move ends with `spin = 0` (also in a `finally`), says a `LINES.acro` line (de: "Hopp!", "Tadaa!", "Olé!", "Kann ich auch!"; en: "Hup!", "Ta-da!", "Olé!", "I can do that too!"). Drag start and `stop()` reset spin/class. Gift winner: 50 % somersault instead of `hop`.
- [ ] Run → passes. Commit.

### Task 2: Pyramid

**Files:** Modify `elves.js` (`pyramid` social behaviour, director option weight 0.25 with ≥2 free, trigger `pyramid`, `LINES.pyramid`).

**Interfaces – Produces:** trigger `pyramid`; `world.startActivity("pyramid", elf)` like `conga`.

- [ ] Test `pw/pyramid.mjs`: `trigger("pyramid")` → within 8 s one member has `y > 20` while two members stand 25–60 px apart at `y === 0`; after 16 s all members `y === 0`, task empty; no errors.
- [ ] Implement: base elves walk to x0 ± 24*scale, top elf walks next to them, hops to `y = 0.55*ELF_H*scale` above their midpoint (not `airborne` while standing), all `cheer`, line ("Pyramide!", "Haltet still!", "Ta-da!" / "Pyramid!", "Hold still!", "Ta-da!"), 2.5 s, top elf jumps down (somersault 50 %). Cancel (any member dragged/lost) → top elf falls (`airborne = true`).
- [ ] Run → passes. Commit.

### Task 3: play.js – drop things from the sky

**Files:** Create `play.js`; modify `elves.js` (`dropGift(x, y, item = {emoji:"🎁"})`, winner eats `item.food`), `index.html` (script after `scenes.js`), `scripts/deploy.sh` (`FILES`), `elves.js` `bindFloor` unchanged.

**Interfaces – Produces:** `ITEMS` (🎁 present; food: 🍪, 🥨 Brezel, 🥯 Streuselbrötchen, 🍫, 🍬, Printe "🟫"→ use 🍪 variants; Marzipan 🐷), `dropAt(x, y)`.

- [ ] Test `pw/drop.mjs`: click at (300, 150) in the sky → a `.gift` element appears and falls; within 6 s an elf carries it (`gift.carrier`) or food was eaten (gift removed + bubble with an `eat` line); a 4th rapid click while 3 lie around adds nothing; click on the floor still emits `floorClick` (mushroom appears); no errors.
- [ ] Implement: document `click` listener in `play.js` (same exclusions as `bindFloor`, only `clientY < height - ground`); cooldown 0.4 s; food winner: line `LINES.eat` (de "Mmh, lecker!", "Meins! 😋"; en "Yum!", "Mine! 😋"), gift removed after 1 s.
- [ ] Run → passes. Commit.

### Task 4: Laser pointer

**Files:** Modify `play.js`, `styles.css` (`.laser` red dot with glow).

**Interfaces – Produces:** `laser` state `{x, y, active}`; chase behaviour `chaseLaser(elf, laser)`.

- [ ] Test `pw/laser.mjs`: mouse down on empty sky, hold 600 ms, move to 3 positions over 3 s → `.laser` visible; ≥1 elf has task `laser` and moved toward the dot; mouse up → `.laser` gone, no new `.gift` from that click, no new mushroom; pointer down on an elf + move still drags it (no `.laser`); no errors.
- [ ] Implement: `pointerdown` on document (target not excluded, not `.elf`), timer 350 ms → active; `pointermove` updates dot; up to 4 nearest available, non-protected elves run toward `clampX(dot.x)` (speed 230*baseScale), jump (`hop 560`) when dot is within 90*scale horizontally and above their head < 160 px; on release: they stop, line `LINES.laserDone` ("Puh! 😮‍💨", "Wo ist er hin?" / "Phew! 😮‍💨", "Where did it go?"). Suppress the following click (capture-phase `click` handler stops propagation once). Touch: `touch-action`/`contextmenu` prevented only while laser active.
- [ ] Run → passes. Commit.

### Task 5: Cursor chase

**Files:** Modify `play.js`.

- [ ] Test `pw/chase.mjs`: with `pointerType` mouse, move cursor to (x of an idle elf + 150, height - 140) and rest 3 s (fake clock) → within 5 s one or two elves have task `chaseCursor` and approach; moving the cursor away to the sky → they say a `LINES.lostCursor` line; a second rest within 20 s starts no chase; no errors.
- [ ] Implement: rest = pointer moved < 6 px for 2.5 s, `y > height - ground - 220`, mouse only; cooldown 20 s, chance 0.6; creep with `walk` at 60 then `run` at 180 toward pointer x (re-targeting), jump when within 40*scale; if pointer moved > 120 px from start → `lookAround` + line; give up after 7 s. Lines `LINES.gotCursor` ("Hab dich! ✨" / "Got you! ✨"), `LINES.lostCursor` ("Wo ist er hin? 👀" / "Where did it go? 👀").
- [ ] Run → passes. Commit.

### Task 6: Docs and deploy list

**Files:** `README.md`, `CLAUDE.md` (structure + key files + changelog), `scripts/deploy.sh` (already in Task 3).

- [ ] Run all `pw/*.mjs` above plus `pw/live.mjs`-style smoke test locally; commit.
