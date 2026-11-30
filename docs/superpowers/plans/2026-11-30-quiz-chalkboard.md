# Quiz Chalkboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After the first quiz round a chalkboard stands at the left of the snow (wide screens); André walks over after each round and writes the top three.

**Architecture:** scenes.js gets a board element (like the bench) and a solo walk-and-write script for the quiz host; `quizStory`'s `finally` marks the board as due, and a light `w.every` loop sends André as soon as he is free and there is no water. CSS in styles.css.

**Tech Stack:** Vanilla JS classic scripts, CSS; Playwright tests in the session scratchpad `pw/`.

**Spec:** docs/superpowers/specs/2026-11-30-quiz-chalkboard-design.md

## Global Constraints

- Only if `w.width >= 900`; hidden by CSS below 900 px too (resize).
- Left of the snow, back row (depth 1), not an obstacle; stays during the flood.
- André waits while `w.water`, while not `available`, or while a story runs.
- Spoken top three stays as it is.
- System fonts only: "Chalkboard SE", "Chalkboard", "Segoe Print", "Comic Sans MS", cursive.
- Title "🍄 Pilzquiz" / "🍄 Mushroom quiz" (new shared line `quizBoard`, de/en).

## Review Focus

1. André is dragged while walking to the board: the update stays due and happens later.
2. Two rounds end before André gets there: he writes the latest scores once.
3. Window resized narrow after the board appeared: board hidden, André does not walk to an invisible board.
4. Board text longer than the board (long link name): text is cut, not overflowing.
5. Elves and snowballs pass the board without collisions or errors.

---

### Task 1: Board, writing trip, waiting rules

**Files:**
- Modify: `scenes.js` (quiz section: `quizBoard(w)`, `boardTrip(host)`; `quizStory` finally; `start` hook loop)
- Modify: `styles.css` (`.chalkboard`, `__title`, `__line`, media query)
- Modify: `team.js` (shared `quizBoard` de/en), `CLAUDE.md`, `README.md`
- Test: `scratchpad/pw/chalkboard.mjs`; add `chalkboard` to `suite.sh`

**Interfaces:**
- Produces: `w.quiz.board` = `{ el, x, lines: string[] } | null`; `w.quiz.boardDue: boolean`.
- `quizBoard(w) -> board|null` — creates the board once (null below 900 px): `x = 70 · baseScale + 40`, depth 1, z-index behind the back-row elves.
- `function* boardTrip(host)` — walk to `board.x + 46·scale`, face it, wipe (lines fade), write `topThree` lines one by one (characters appear over ~0.6 s each), `boardDue = false`, step back.
- Loop in the `start` hook (every frame, cheap): if `boardDue && board && w.width >= 900 && !w.water && w.stories === 0` and the host (`persona.mushroom`) is `available` → `host.stop(); host.run(boardTrip(host), "board")`. If the trip is cut short (dragged), `boardDue` stays true.

- [ ] **Step 1: Write `chalkboard.mjs`** (autoScenes off; trigger retried like quiz-fixes `begin`). Checks:
  - `no board before the first round`
  - `board appears after the first round` (`.chalkboard` visible, title "Pilzquiz")
  - `André writes the leader on it within 20 s` (board text contains the first entry of the spoken/derived top three, e.g. "1. Maged 1")
  - `André stood at the board` (host x within 90 px of board x while writing)
  - `with water André waits` (set water during round 2; 6 s after the round: board text unchanged and André not at the board; board still shown)
  - `after the water he updates it` (clear water; within 20 s board shows the new top three)
  - `narrow screen (800 px): no board after a round`
  - `no page errors`
- [ ] **Step 2: Run** `node chalkboard.mjs` — Expected: FAIL (`board appears`).
- [ ] **Step 3: Implement** board, trip, loop, CSS, line, docs.
- [ ] **Step 4: Run** `node chalkboard.mjs`, `node quiz.mjs`, then `bash suite.sh` — Expected: ALL PASS.
- [ ] **Step 5: Commit message** `feat(scenes): chalkboard with the quiz top three` (commit only when André asks)
