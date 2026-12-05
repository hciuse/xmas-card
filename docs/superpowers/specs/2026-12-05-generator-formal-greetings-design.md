# URL generator: formal greetings, gender, first name for the elves

Date: 2026-12-05 · Size: small change (url-generator.html, card.js)

## Why

André greets Sie-level colleagues as "Liebe Frau Krogmann," in the email,
while the elves on her card should call her "Wiebke". He wants to pick the
greeting formula per batch ("Liebe/r", "Sehr geehrte/r", "Hallo" …) and have
each person get the right gendered form.

## Goals

- Name line "Frau Wiebke Krogmann" / "Herr …" sets the gender; Frau/Herr is
  dropped from the envelope ("Für Wiebke Krogmann", André's choice). First
  word after Frau/Herr and titles = first name, the rest = surname
  ("André Calero Valdez" → "Calero Valdez"). Prof./Dr. stay as typed.
- Per row: gender (Frau / Herr / –), "Elfen sagen" (first name, editable;
  empty for ihr groups), greeting line (editable, as before).
- Per batch: greeting formula, options by form of address; rows with "–" get
  the neutral form.
  - Sie: **Liebe/r Frau/Herr {last}** · Sehr geehrte/r Frau/Herr {last} ·
    Guten Tag Frau/Herr {last}; neutral "Guten Tag {full name},"
  - du: **Liebe/r {first}** · Hallo {first}; neutral "Hallo {first},"
  - ihr: **Hallo zusammen** · Liebe alle · Ihr Lieben
  - en: Dear Ms/Mr {last} (neutral "Dear {full name}"), Hi/Dear {first},
    Hi everyone/Dear all
- The link gets `call` (first name) next to `to`; card.js gives the elves
  `call || to`, the envelope keeps `to`. Old links unchanged.
- New default email text (André's), pronouns by form: Dir / Euch / Ihnen;
  English translated by Claude.

## Non-goals

- Guessing gender from first names.
- Changing the signature (André / André Calero Valdez stay).

## Approaches

Only one fits: a separate first-name field in the link. Deriving the first
name in card.js from `to` would turn "Familie Schmidt" into "Familie" and
change existing links.

## Left to the builder

Labels, layout of the new row fields, English formula wording.
