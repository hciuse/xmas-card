# Mouse Play Round 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Snowstorm on mouse shake, drawn polonaise path, mistletoe, waking a sleeper, shooting star on double-click.

**Architecture:** Gestures in `play.js` (shared pointer state with the laser). New entry points: `world.congaAlong(points)` and `world.action(name, ...args)` in `elves.js`; `star(w, opts)` in `scenes.js`; `snow.setWind(extra)` in `snow.js`; sleeper hover/click in `elves.js` `bindPointer`.

**Tech Stack:** Vanilla JS classic scripts, CSS; Playwright tests in the scratchpad `pw/` folder (as round 1).

**Spec:** `docs/superpowers/specs/2026-11-27-mouse-play-round2-design.md`

## Global Constraints

- No external dependencies; relative paths; classic scripts.
- `world.reducedMotion`: none of the new gestures.
- Never take `protected`, `responding` or `social` elves (use `playful()` in play.js).
- German and English lines for every new spoken moment.

## Review Focus

1. A press on the snow that moves must draw, not start the laser; a still hold must still start the laser.
2. The click after a drawing must not sprout a mushroom; a single sky click must still drop (after 280 ms).
3. The polonaise along a line must not walk into flood water (`clampX`).
4. A storm or a mistletoe must not grab elves in a rescue, scene or shared activity.
5. Clicking a sleeping elf that is being dragged must still drag.

---

### Task 1: Shooting star on double-click
**Files:** `scenes.js` (`star(w, opts)`), `elves.js` (`action()`), `play.js` (delayed drop, `dblclick`), `pw/drop.mjs` (wait 400 ms).
- [ ] Test `pw/star.mjs`: dblclick at (400,120) → a `.shooting-star` appears near x 400, no new gift within 600 ms; within 4 s ≥ 2 bubbles with a wish line; a single click still drops after ≤ 400 ms.
- [ ] Implement; run star + drop; commit.

### Task 2: Wake a sleeper
**Files:** `elves.js` (nap uses `elf.snoring`; pointerenter/leave; click on sleeper → `grumpyWake`; `LINES.snore`, `LINES.grumpy`), `styles.css` (`.floater--zz`).
- [ ] Test `pw/sleeper.mjs`: start `nap` on an elf; hover → `.floater--zz` appears; click → bubble with a grumpy line and 💢 floater, no tap phrase.
- [ ] Implement; run; commit.

### Task 3: Snowstorm on mouse shake
**Files:** `snow.js` (`setWind`), `play.js` (shake detector, `storm()`, action `storm`), `elves.js` (`LINES.storm`? → in play.js TEXT), `styles.css` (`.elf.is-holdhat`).
- [ ] Test `pw/storm.mjs`: give elves snow, zig-zag the mouse 8× 80 px in 0.6 s → some elf has class `is-holdhat`, all hat snow 0; after 8 s no `is-holdhat`; a second shake within 15 s starts no storm.
- [ ] Implement; run; commit.

### Task 4: Mistletoe
**Files:** `play.js` (rest detector, `mistletoe(a, b)`), `styles.css` (`.mistletoe`, `.elf.is-blush`).
- [ ] Test `pw/mistletoe.mjs`: place two idle elves 80 px apart, rest mouse above their midpoint 1.2 s → `.mistletoe` visible, both have `is-blush`, a high-five floater ✋ appears within 5 s; no `chaseCursor` task.
- [ ] Implement; run; commit.

### Task 5: Draw a polonaise path
**Files:** `elves.js` (`congaAlong(points)`, `congaLeader` with path, followers take depth), `play.js` (drawing on press-and-move on the snow, `.path` SVG), `styles.css` (`.path`).
- [ ] Test `pw/path.mjs`: press on the snow, move 300 px in steps, release → `.path` shown, no laser, no new mushroom; within 2 s an elf has task `conga`; the leader's x passes the line's end within 15 s; a still hold on the snow still shows the laser.
- [ ] Implement; run; commit.

### Task 6: Docs, admin labels, full suite
**Files:** `README.md`, `CLAUDE.md`, `card.js` (admin labels), `pw/suite.sh`.
- [ ] Run the round 1 + round 2 suite; commit.
