# Generator emails Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The URL generator gives a ready email (subject, body, short link) per recipient, in du / ihr / Sie.

**Architecture:** Card text variants live in `config.js` (`CARD_CONFIG.messageForms`); everything else is inline in `url-generator.html` (classic script, no build). Recipient rows are reconciled by name instead of rebuilt, so their inputs keep focus.

**Tech Stack:** Vanilla HTML/CSS/JS; tests drive headless Chrome over CDP (scratchpad `*.mjs`, real Chrome, killed on exit).

**Spec:** `docs/superpowers/specs/2026-12-03-generator-emails-design.md`

## Global Constraints

- No dependencies; works from `file://` and the server.
- All new interface strings in `UI.de` and `UI.en`.
- Existing defaults stay: `CARD_CONFIG.messages.de` is the "ihr" form; nothing removed.
- Sender: du/ihr "André", Sie "André Calero Valdez".
- Short URL: `https://<domain>/s/<path>`, domain `imis.sh` (default) or `hciuse.sh`.

## Review Focus

- Typing in a row's greeting or path field while other rows exist: focus and caret stay. → test in Task 2.
- Name with umlauts/ß/punctuation ("Prof. Dr. Jürgen Groß") → path `xmas-prof-dr-juergen-gross`, max 40 chars. → Task 1.
- Switching form after editing the message keeps the edit and shows the hint. → Task 1.
- Empty path → email contains the long link. → Task 2.
- No names → one general row, path `xmas-2026`, greeting without a name. → Task 2.

---

### Task 1: Forms of address and presets

**Files:**
- Modify: `config.js` (add `messageForms` after `messages`)
- Modify: `url-generator.html` (form select, sender/subject/body fields, preset logic)
- Test: scratchpad `gentest.mjs`

**Interfaces:**
- Produces: `CARD_CONFIG.messageForms.de.{du,ihr,sie} = { message, signature }`; in the page: `FORMS = ["du","ihr","sie"]`, `presetsFor(lang, form) → { message, signature, subject, body, sender, greeting }` (greeting is a template with `{first}`/`{name}`), `slugFor(name) → string`, `applyForm()` (replaces only fields whose value equals any preset of that field; else sets `#formHint` visible).

- [ ] Step 1: test – `slugFor("Prof. Dr. Jürgen Groß") === "xmas-prof-dr-juergen-gross"`, `slugFor("") === "xmas-2026"`; switching to Sie sets message containing "Ihre Weihnachtszeit", signature "Ihr HCIUSE-Team", sender "André Calero Valdez"; editing message then switching to du keeps the edit and shows `#formHint`.
- [ ] Step 2: run, expect FAIL.
- [ ] Step 3: implement. Email body presets (de): `{greeting}\n\nwir haben dir/euch/Ihnen dieses Jahr eine kleine digitale Weihnachtskarte gebastelt:\n{link}\n\nAm besten am Computer und mit Ton öffnen. 🎶 Die Elfen freuen sich über Besuch – und reden auch mit dir/euch/Ihnen.\n\nFrohe Weihnachten und herzliche Grüße\n{sender}`; subject "Frohe Weihnachten vom HCIUSE-Team 🎄" (en: "Merry Christmas from the HCIUSE team 🎄", body analogous). Greetings per spec.
- [ ] Step 4: run, expect PASS.

### Task 2: Recipient rows with email and short link

**Files:**
- Modify: `url-generator.html` (render, row markup, CSS, "copy list for shortener", domain select)
- Modify: `CLAUDE.md` (url-generator line, changelog)
- Test: scratchpad `gentest.mjs`

**Interfaces:**
- Consumes: `presetsFor`, `slugFor`, `buildLink(to)`.
- Produces: per row `.recipient` with inputs `[data-field=greeting]`, `[data-field=path]`, `.recipient__subject`, `.recipient__body`; `#copyShort` copies JSON lines `{"key","domain","url","to"}`; `emailFor(entry) → { subject, body, mailto }`.

- [ ] Step 1: test – with names "Anna" and "Team Halle" in du: row 1 greeting "Hallo Anna,", body contains `https://imis.sh/s/xmas-anna`; typing in row 2's path keeps `document.activeElement` on it and changes only row 2's link; clearing the path puts the long `index.html?msg=` link in the body; no names → one row with path `xmas-2026`; `#copyShort` text parses as JSON lines.
- [ ] Step 2: run, expect FAIL.
- [ ] Step 3: implement; overrides kept in `Map name → { greeting?, path? }`; values set into inputs only when they are not `document.activeElement`.
- [ ] Step 4: run, expect PASS; screenshot for a look.
- [ ] Step 5: commit only when André asks.
