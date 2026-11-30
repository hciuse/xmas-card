# Quiz chalkboard – design (short)

## Intent
After the first mushroom-quiz round a chalkboard stands on the snow at the left;
André walks to it after each round and writes the top three, so the standings
stay visible. Part of the easter egg, no new UI.

## Decided by André
- On the left of the screen; shown only on wide screens.
- The board stays where it is during the flood (in the water); André waits until
  after the drill.
- The spoken top three stays.

## Approaches
1. **World element on the snow (chosen):** a DOM element like the bench or USB
   stick, André walks to it. Fits "André goes there" and "stays in water".
2. Fixed panel at the screen edge – André can't walk to it; rejected.
3. Canvas drawing – more code for no gain over DOM text; rejected.

## Design
- Appears (pop-up with a little snow burst) when the first round ends; only if
  the viewport is ≥ 900 px wide (my call). Far left of the snow, back row
  (depth 1), elves pass in front; it is not an obstacle.
- Dark green slate with a wooden frame on two legs, about elf size. Title
  "🍄 Pilzquiz" / "🍄 Mushroom quiz", up to three lines "1. Maged 3".
  Font: "Chalkboard SE", "Chalkboard", "Segoe Print", "Comic Sans MS", cursive
  (my call; system fonts only).
- After each round (after the spoken list) André walks to the board, wipes it,
  writes the lines one by one (letters appear), steps back. Then he is free.
- If André is not free (flood drill, dragged, asleep, in a scene), the update
  waits and he goes as soon as he is free, writing the latest scores. Old lines
  stay until then.
- With reduced motion: no board (the village doesn't run).

## Left to the builder
Exact sizes, timing of the writing, how "free" is checked (a light `every` loop).
