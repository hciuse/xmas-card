# URL generator: emails, forms of address, short links

Date: 2026-12-03 · Size: small change (url-generator.html, config.js)

## Why

André sends the card to colleagues by email, group by group. Today he builds
each link in the generator, shortens it by hand on `short.imis.sh` (no API),
and writes the email himself. The generator should hand him a finished email
per recipient, with a short link, in the right form of address.

## Goals

- Form of address per batch: **du / ihr / Sie**. It changes the card text
  (message, signature) and the email.
- Per recipient: subject line and email body, each with a copy button, plus
  "open in mail program" (mailto, no address).
- Per recipient a short-link path; the email uses `https://<domain>/s/<path>`
  right away (the short URL is known before the link exists).
- One button copies the list (path, long link, name) for creating the short
  links.

## Non-goals

- Calling the shortener from the generator: its backend allows only
  `https://short.imis.sh` as origin and needs André's login.
- Email addresses, sending, attachments (the card is a link).
- Saving the generator's state between visits.

## Approaches (shortening)

1. **Claude creates the links in André's logged-in Chrome** through the
   dashboard's own backend (`POST https://api.short.imis.sh/links`), checking
   each path with `/links/check` first. Picked: works now, fast for a batch.
2. A bookmarklet on `short.imis.sh` doing the same – later, if André wants to
   do it without Claude.
3. By hand – always possible: the path field just names the link to make.

## Decisions

- Card text variants (de): ihr = today's default in `config.js`
  ("Eure/Euch/Euer HCIUSE-Team"); du ("Deine/Dir/Dein HCIUSE-Team"); Sie
  ("Ihre/Ihnen/Ihr HCIUSE-Team", as in André's link `xmas-wkr`). Stored next
  to the defaults in `config.js` (`messageForms`); English has one form.
- Switching the form replaces message, signature, subject, body template and
  sender only where the field still holds a preset text; edited fields stay
  and a hint asks to check them.
- Sender: du/ihr → "André", Sie → "André Calero Valdez" (André's request).
- Greeting line per recipient, editable, default by form:
  du "Hallo {first name}," · ihr "Hallo zusammen," · Sie "Guten Tag {name},"
  (en: "Hi {first name}," · "Hi everyone," · "Dear {name},").
- Path default `xmas-<name slug>` (umlauts → ae/oe/ue/ss, lowercase,
  hyphens); empty name → `xmas-2026`. Domain select: imis.sh (default) or
  hciuse.sh. An empty path puts the long link into the email.
- Short links expire one year after creation (André).
- Rows update in place, so typing in a row's fields keeps focus.

## Left to the builder

Exact email wording (draft in the plan), layout of the recipient rows.
