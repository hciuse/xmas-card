# Mushroom Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** André's quiz round "Wer zeigt mir den Pfifferling?": elves race to the named mushroom, the visitor can win by clicking it, André reads out the top three.

**Architecture:** One group scene in scenes.js (`mushroomQuiz`, run via `w.story()`), started by the director now and then, by the admin button, or by the `floorClick` hook once the visitor has planted three mushrooms. Scores live on the world (`w.quiz`). Visitor clicks are hit-tested in the existing `floorClick` hook (which now also receives `clientY`), so no CSS pointer-events change is needed.

**Tech Stack:** Vanilla JS classic scripts; Playwright (playwright-core, channel chrome) tests in the session scratchpad `pw/` with `lib.mjs` `openCard()`.

**Spec:** docs/superpowers/specs/2026-11-30-mushroom-game-design.md

## Global Constraints

- No external dependencies, classic scripts, works from file://.
- Mouse and tap only; no keyboard play.
- The fly agaric is never picked, eaten or called edible; when it is called, André adds a look-only line.
- A click on a mushroom during a round never plants another mushroom.
- Scores per visit only (no storage). Visitor name: link `to`, else "Du" / "You".
- All new lines in de and en; no `{placeholder}` may reach a bubble.
- Scene casting by tag/persona, never by name (`persona.mushroom` = quizmaster).

## Review Focus

1. Visitor clicks a mushroom while André is still calling (before racers start): counts as a click in the round, not a plant.
2. The quizmaster or a racer is dragged mid-round: the round carries on or ends cleanly; no elf stays stuck in `scene`.
3. Patch near the flood water or the screen edge: no mushroom in the water or off screen.
4. Visitor-planted trigger while another story runs or André is asleep: no round, planting still works.
5. Two mushrooms of the called species: either one counts.

---

### Task 1: The round (elves only) and the admin button

**Files:**
- Modify: `scenes.js` (MUSHROOMS: `fem: true` on Krause Glucke; new section after `reportMushroom`; registration)
- Modify: `elves.js` (World: `this.quiz = { scores: new Map(), rounds: 0, at: -1e9, active: null }`, `this.recipient`)
- Modify: `card.js` (pass `recipient` to `XmasElves.create`; admin label `mushroomQuiz`: "Pilzquiz" / "Mushroom quiz")
- Modify: `team.js` (shared lines de/en)
- Test: `scratchpad/pw/quiz.mjs`

**Interfaces:**
- Produces: `mushroomPatch(w, host) -> mushroom[]` (3–4 distinct species via `sprout`, spaced ≥ 90·baseScale, `w.clampX`, never `w.inWater`, rows 0, 1/3, 2/3; hides oldest so `w.mushrooms.length ≤ 6`).
- Produces: `startQuiz(w, patch = null) -> boolean` — false if no available `persona.mushroom` elf, fewer than 2 other available elves, `w.stories > 0`, or `w.water`; otherwise sets `w.quiz.at = w.time` and runs `quizStory(w, host, racers, patch || mushroomPatch(w, host))` with `w.story(…, "mushroomQuiz")`. Racers: 2–4 random available elves.
- Produces: `w.quiz.active = { target: kind, patch, over: false, winner: null }` while a round runs; `null` otherwise.
- Produces: `addPoint(w, name) -> void`, `topThree(w) -> string` ("1. Maged 3 · 2. Du 2 · 3. Lilian 1"; points desc, then earlier scorer first).
- Shared line keys (team.js, de and en): `quizCall` ("Wer zeigt mir {den} {name}? 🍄", "Wo ist {den} {name}? Wer ist zuerst da?"), `quizRight` ("Richtig, {who}! {name}!", "{who} hat ihn: {name}, {latin}!"), `quizWrong` ("Nein, {who}, das ist {ein} {name}!"), `quizNobody` ("Keiner? Das da ist {den} {name}!"), `quizLookOnly` ("Aber nur anschauen! 🍄"), `quizTop` ("Bestenliste: {list}"), `quizVisitor` ("Wow, {who} war schneller als alle Elfen! 🏆"), `quizYou` ("Du"). `{den}`/`{ein}`: "den"/"ein", "die"/"eine" when `kind.fem`; en "the"/"a".

- [ ] **Step 1: Write `quiz.mjs`** (autoScenes off; `w.trigger("mushroomQuiz")`; record bubbles with the MutationObserver from mushrooms.mjs). Checks, over 6 rounds:
  - `trigger returns true`
  - `patch has ≥ 3 visible mushrooms of distinct species` (read `w.quiz.active.patch` right after trigger)
  - `André's call names a visible species` (call bubble contains `target[lang]`, target is in patch)
  - `an elf scores within 15 s in most rounds` (≥ 4 of 6 rounds: `w.quiz.scores` grows)
  - `the top three is read out at least once` (bubble matches `/1\. .+ \d/`)
  - `fly agaric call gets the look-only line` (force target via `w.quiz.force = "amanita-muscaria.svg"` test hook, one extra round)
  - `no mushroom in water or off screen`, `no placeholder left`, `no elf left in a scene 20 s after the last round` (`w.elves.every(e => !(e.social && e.social.kind === "scene"))`)
- [ ] **Step 2: Run** `node quiz.mjs` — Expected: FAIL (`trigger returns true` fails: unknown scene).
- [ ] **Step 3: Implement** `mushroomPatch`, `startQuiz`, `quizStory`, `addPoint`, `topThree`, the shared lines, `w.quiz`, `w.recipient`, admin label. Register `{ name: "mushroomQuiz", cooldown: 240, warmup: 90, weight: (elf, w) => elf.persona.mushroom && !w.water && othersAvailable(w, [elf]).length >= 2 ? 0.8 : 0, start: (elf, w) => startQuiz(w) }`.
  `quizStory`: `enlist([host, ...racers])` in try/finally with `wrap` and `w.quiz.active = null`. Host faces the patch, `speak(host, quizCall)`, plus `quizLookOnly` if `target.poisonous`; after 1.2 s each racer runs (like `raceForGift`: `rand(150, 210)·baseScale`) to a mushroom of the target species, or with chance 0.25 to a wrong one (only if the patch has one). First racer within 16·scale of a correct mushroom → winner: `addPoint`, cheer + `hop`, host says `quizRight` (`{who}` = name). Wrong arrival → host says `quizWrong`, that racer stops. Ends on winner, `active.winner` set by the visitor (Task 2), or 12 s (`quizNobody`, host `wobble()`s a correct mushroom). `w.quiz.rounds += 1`; host says `quizTop` when rounds is even or the visitor scored. Mushrooms stay and snow in as usual. Test hook: `w.quiz.force` (file name) picks that species and adds it to the patch.
- [ ] **Step 4: Run** `node quiz.mjs`, then `bash suite.sh` — Expected: ALL PASS, suite green.
- [ ] **Step 5: Note the commit message** `feat(scenes): André's mushroom quiz – elves race to the named mushroom` (commit only when André asks)

### Task 2: The visitor plays

**Files:**
- Modify: `elves.js` `bindFloor()` (emit `floorClick` with `e.clientY` as 4th argument)
- Modify: `scenes.js` `floorClick(w, x, depth, y)` hook; `quizClick(w, x, y) -> boolean`
- Test: `scratchpad/pw/quiz-visitor.mjs`

**Interfaces:**
- Consumes: `w.quiz.active`, `addPoint`, `topThree`, shared lines from Task 1.
- Produces: `quizClick(w, x, y)` — true (click used) if a round is active and the click hits a mushroom of the patch: `|x − m.x| ≤ max(28, 22·s)` and `m.top − 16 ≤ y ≤ groundY(m.depth) + 12`, nearest wins. Right species and no winner yet → `active.winner = "visitor"`, `addPoint(w, w.recipient || quizYou)`, host says `quizVisitor`, `m.wobble()`. Wrong → host says `quizWrong` with `{who}` = visitor name; round goes on. The hook returns before planting whenever `quizClick` is true.

- [ ] **Step 1: Write `quiz-visitor.mjs`**: trigger a round, wait 0.5 s, click (page.mouse at the mushroom's screen point) a wrong mushroom, then the right one. Checks:
  - `wrong click: André names that species` (bubble contains its name)
  - `right click: visitor gets the point` (`w.quiz.scores.get("Du") === 1`)
  - `André names the visitor` (bubble contains "Du" and matches `quizVisitor` or the top three)
  - `no mushroom planted by these clicks` (`.mushroom` count unchanged)
  - `with ?msg= to "Lena" the list says Lena` (second page with a base64url `{"to":"Lena"}` link)
  - `a click on bare snow during a round still plants`
- [ ] **Step 2: Run** — Expected: FAIL (`visitor gets the point`).
- [ ] **Step 3: Implement** `quizClick` and the hook change.
- [ ] **Step 4: Run** `node quiz-visitor.mjs`, `node quiz.mjs`, `bash suite.sh` — Expected: ALL PASS.
- [ ] **Step 5: Note the commit message** `feat(scenes): the visitor can win André's mushroom quiz` (commit only when André asks)

### Task 3: Planting three starts a round; docs

**Files:**
- Modify: `scenes.js` `floorClick` hook
- Modify: `CLAUDE.md` (scenes.js entry, tree unchanged, changelog "Mushroom quiz - 2026-11-30"), `README.md` (one paragraph)
- Test: `scratchpad/pw/quiz-plant.mjs`; add `quiz quiz-visitor quiz-plant` to `suite.sh`

**Interfaces:**
- Consumes: `startQuiz(w, patch)`.
- Produces: after planting, if `!w.quiz.active`, `w.time − w.quiz.at > 30`, and the mushrooms in `w.mushrooms` number ≥ 3 with ≥ 2 species → `startQuiz(w, w.mushrooms.slice())` (target picked from them). The reporter walk-over (`reportMushroom`) is skipped when a round starts.

- [ ] **Step 1: Write `quiz-plant.mjs`**: autoScenes off; plant mushrooms one by one (up to 8 clicks) until ≥ 3 are showing with ≥ 2 species. Checks:
  - `three planted mushrooms start a round within 3 s` (`w.quiz.active` set)
  - `the call names one of the planted species`
  - `not again within 30 s` (plant 3 more right after the round: no new round)
  - `no round while a story runs` (start `w.trigger("streusel")` or any story, plant 3: no round)
- [ ] **Step 2: Run** — Expected: FAIL (`start a round`).
- [ ] **Step 3: Implement** the hook change; write the docs.
- [ ] **Step 4: Run** `bash suite.sh` — Expected: all ALL PASS.
- [ ] **Step 5: Note the commit message** `feat(scenes): planting three mushrooms starts André's quiz; docs` (commit only when André asks)
