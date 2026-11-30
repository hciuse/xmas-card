# Mushroom game ("Wer zeigt mir den Pfifferling?") – design

## Intent
A small easter egg: André holds a quick identification round with the mushrooms
on the snow. The elves race to point at the right one; the visitor can beat
them by clicking it. Well-known species, light fun, no learning programme.

## Goals
- André calls a species that is visible; the first elf to reach a mushroom of
  that species, or the visitor clicking one, gets a point.
- Now and then André reads out the top three in a speech bubble.
- The visitor is on the list under the name from the link (`to`), else "Du" / "You".

## Non-goals
- No keyboard or screen-reader play (mouse and tap only, André's call).
- No on-screen scoreboard, no scores kept between visits.

## Anti-goals
- The fly agaric is never picked, eaten or called edible. It may be the called
  species ("nur anschauen!"), never the winning elf's snack.
- Clicking a mushroom during a round must not plant another one.

## Approaches
1. André starts rounds by himself now and then – visitors can't bring it back.
2. Only the visitor starts it by planting three mushrooms – most never find it.
3. **Both (chosen):** a rare automatic round, plus an immediate round once the
   visitor has planted three or more mushrooms. Same round code either way.

## How it works
- **Starting.** Automatic: a group scene (`directScene`, long cooldown, about
  every few minutes, warm-up first) in which André grows a patch of 3–4
  different species near the elves, away from the water. By the visitor:
  in the `floorClick` hook, once ≥ 3 mushrooms are visible with at least two
  species and no round ran in the last ~30 s, André starts a round with them.
  Admin button "Pilzquiz" / "Mushroom quiz".
- **Quizmaster.** The elf with `mushroom` lines (André). If he is busy, dragged
  or asleep, no round.
- **The call.** "Wer zeigt mir den {name}?" (en: "Who can show me the {name}?"),
  only for a species that is visible.
- **Racers.** 2–4 available elves run (like the gift race). Each picks the
  right mushroom most of the time, sometimes a wrong one: a wrong elf points,
  André corrects ("Das ist ein Steinpilz!"). Running elves may still trip
  over mushrooms on the way.
- **Visitor.** During a round the mushrooms take clicks/taps. Right one first:
  visitor point, André praises the visitor by name. Wrong one: André names
  what it is. Outside a round, clicks on mushrooms behave as today.
- **Win.** The first to arrive points/crouches, cheers; André confirms with the
  name (and sometimes the Latin name). A round ends after ~12 s with nobody.
- **Scores.** Per visit, in `world`. After a visitor point and on about every
  second round André says the top three ("1. Maged 3 · 2. Du 2 · 3. Lilian 1").
- **Texts.** New lines in team.js (André) and shared lines, de and en.

## Left to the builder
Exact cooldowns and chances, the patch layout, how often elves choose wrong,
wording of the lines, how the round hands elves back to the director.
