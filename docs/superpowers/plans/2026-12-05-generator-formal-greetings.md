# Formal greetings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gendered, selectable greeting formulas per batch, and a first name for the elves in the link.

**Architecture:** Name parsing, formulas and the email text live inline in `url-generator.html`; card.js reads the new `call` field. Rows keep their per-row edits in `overrides`.

**Tech Stack:** Vanilla JS; tests drive headless Chrome over CDP (scratchpad `gentest.mjs`, `TASK=3`).

**Spec:** `docs/superpowers/specs/2026-12-05-generator-formal-greetings-design.md`

## Global Constraints

- Old links keep working; `call` is optional.
- New interface strings in `UI.de` and `UI.en`.
- Nothing removed; the placeholder gets an extra example line.

## Review Focus

- "Frau Krogmann" (no first name) → envelope "Frau Krogmann", greeting "Liebe Frau Krogmann,", no `call`.
- Multi-word surname "André Calero Valdez" → "Lieber Herr Calero Valdez,".
- ihr group "Team Halle" → no `call`, elves say "Team Halle".
- Per-row gender / call edits survive typing elsewhere and formula switches.
- Default short path built from the envelope name, not from "Frau …".

---

### Task 1: Names, formulas, email text, `call` (url-generator.html, card.js)

**Interfaces:**
- `parseName(line) → { to, gender: "f"|"m"|"", titles, first, last }`
- `FORMULAS[lang][form] = [{ id, label, f, m, n, t? }]`; `greetingFor(parsed, gender, lang, form, formulaId) → string`
- `buildLink(to, call)`; link data gets `call` when it differs from `to`
- Row fields `[data-field=gender]` (select f/m/""), `[data-field=call]`; batch select `#formula`
- card.js: elves and talk get `custom.call || custom.to`

- [ ] Step 1: tests (TASK=3) – parseName cases; Sie "Frau Wiebke Krogmann" → "Liebe Frau Krogmann,", link `{to:"Wiebke Krogmann", call:"Wiebke"}`; formula/gender switches; Prof. kept; du/ihr cases; body pronouns; card gets "Wiebke" for the elves and "Für Wiebke Krogmann" on the envelope.
- [ ] Step 2: run, expect FAIL.
- [ ] Step 3: implement.
- [ ] Step 4: run TASK=all, expect PASS (the old Sie test now expects "Liebe Frau Krogmann,").
- [ ] Step 5: CLAUDE.md, commit, deploy (André asked).
