# Mouse play – round 2 (short design)

Follows round 1 (`2026-11-27-mouse-play-design.md`); same why, same anti-goals
(never interrupt rescues, scenes or elves answering; nobody into flood water;
`prefers-reduced-motion` → none of it; German and English lines).

## The five ideas (as André approved them)

1. **Shake the mouse → snowstorm.** Shaking the mouse fast brings a snowstorm:
   the elves hold on to their hats and the snow on their hats blows off.
2. **Draw a path.** Dragging along the snow draws a line, and a polonaise
   follows exactly that line.
3. **Mistletoe.** Holding the cursor over two elves standing close shows a
   mistletoe; the two turn to each other, blush and give each other a high five.
4. **Wake a sleeper.** Hovering over a sleeping elf makes it snore louder;
   clicking wakes it up grumpily.
5. **Shooting star.** Double-clicking the night sky sends a shooting star, and
   the elves make a wish (in speech bubbles).

## Approach

Same as round 1: gestures live in `play.js`; things that need elf internals
(the polonaise generators, sleeping, the shooting star) get a small entry point
in `elves.js` / `scenes.js`. One alternative was a new `play2.js`; rejected –
the gestures share pointer state with the laser (who owns a press), so they
belong in one file.

## How the gestures stay apart (builder's calls)

- **Press on the snow:** held still 350 ms → laser (as before); moved more than
  24 px before that → drawing. Presses in the sky never draw. The click that
  ends a drawing sprouts no mushroom. A line shorter than 120 px is dropped.
- **Polonaise along the line:** the nearest free elf leads (it first runs to
  the start of the line), up to four follow in its footsteps. The line's height
  in the snow sets the walking depth. The line fades as it is walked.
- **Sky click vs double-click:** the drop waits 280 ms; a double-click cancels
  it and sends the shooting star from where you clicked. 2–3 elves say a wish
  (their own wish line if they have one). At most one star every 3 s.
- **Shake:** mouse only, while no button is pressed: at least 5 direction
  changes of ≥ 30 px within 1 s. Storm for 6 s (heavier snow, wind), at most
  every 15 s. Free elves hold their hats; every elf's hat snow blows off.
- **Mistletoe:** mouse only: cursor rests 0.8 s within reach above two free
  elves standing at most 110 px apart. The resting cursor is then used up, so
  no cursor chase starts as well. At most every 12 s.
- **Sleeper:** mouse over a sleeping elf → bigger, faster "Z"s and a snore
  bubble once per hover. Clicking (or tapping) a sleeper → grumbles with 💢
  instead of the usual tap reaction; half the time it goes back to sleep.
- Admin triggers: `storm`, `wish` (shooting star with wishes), `mistletoe`.
