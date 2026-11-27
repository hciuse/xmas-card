# Mouse play and acrobatics – round 1 (short design)

## Why

The recipient should be delighted while playing with the card after reading it:
more things to do with the mouse, and elves that move in more surprising ways.
Round 2 (snowstorm on mouse shake, drawn polonaise path, mistletoe, waking a
sleeper, shooting star on double-click) follows later.

## Goals

- New elf moves: somersault (forwards/backwards), cartwheel, handstand, head
  spin (breakdance) and a pyramid of three elves. They also happen on their own
  (director, more often with music), and the winner of a present race sometimes
  celebrates with a somersault.
- Click in the sky: something drops at the cursor (present, cookie, Streusel-
  brötchen, Printe, Marzipan …). The two nearest elves race for it as for
  Santa's presents; food gets eaten by the winner.
- Cursor chase: when the mouse rests low over the scene for a moment, one or two
  elves creep up and jump for it. If the cursor gets away, they look around.
- Laser pointer: press and hold on the empty scene (sky or floor) → a red dot
  follows the pointer while held; up to four elves chase it like cats and jump
  when it is above them. Works with touch (long press) too.

## Non-goals / anti-goals

- Nothing may interrupt rescues, scenes or elves answering the recipient
  (`elf.protected`), and nobody may run into flood water.
- No clutter: at most 3 dropped things lie around; they disappear like presents.
- A normal floor click still sprouts a mushroom; a click on an elf, the card or
  the chat does what it did before.
- `prefers-reduced-motion`: none of the new movement.

## Approaches

- **A – picked:** moves as behaviours in `elves.js` (next to dance/walk, usable
  by everyone, exported in `kit`), mouse play in a new `play.js` that hooks in
  via `XmasElves.register` like `scenes.js`. Keeps `scenes.js` (~2000 lines)
  from growing; easy to find and switch off. Cost: one more file in
  `index.html` and `scripts/deploy.sh`.
- B: everything in `scenes.js` – no new file, but even longer.

## Decisions (builder's calls, stated to André)

- Moves use the existing `elf.spin` rotation (`.elf__spin`, origin 50% 60%);
  head spin adds a CSS `rotateY` animation; pyramid uses `elf.y` for the
  elves on top.
- Moves are admin triggers (`?admin`) for testing.
- Sky clicks: above the ground line, not on card/chat/admin/elves/sleigh.
  Laser starts after holding 350 ms; the click after a hold drops nothing.
- Cursor chase only with a real mouse (touch has no hover); at most every 20 s.
- Short German/English lines for the new moments in `LINES`.
