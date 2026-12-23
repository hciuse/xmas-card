# CLAUDE.md - AI Assistant Guide for xmas-card Repository

**Last Updated:** 2026-12-18
**Repository:** xmas-card
**Purpose:** Interactive Christmas card application

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Repository Structure](#repository-structure)
3. [Development Workflow](#development-workflow)
4. [Key Conventions](#key-conventions)
5. [Technology Stack](#technology-stack)
6. [Common Tasks](#common-tasks)
7. [Testing Guidelines](#testing-guidelines)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)
10. [AI Assistant Guidelines](#ai-assistant-guidelines)

---

## Project Overview

### Purpose
This is a **simple static HTML Christmas card** that can be sent to friends. It's a single-page website that displays a festive background image and plays holiday music.

### Key Features
- Static HTML/CSS/JavaScript (no build process required)
- Background image support (customizable by replacing image file)
- MP3 audio playback from assets folder
- **Dancing Christmas elves with face photos** (NEW!)
- Festive holiday greeting message
- Responsive design for viewing on any device
- Easy to customize and share

### Target Audience
- Personal use: Sending holiday greetings to friends and family
- Anyone who wants a simple, customizable digital Christmas card
- AI Assistants: Automated development support

---

## Repository Structure

### Directory Layout

```text
xmas-card/
├── .github/workflows/deploy.yml   # Auto-deploy to GitHub Pages
├── index.html                     # Page structure: envelope, card, layers
├── styles.css                     # All styling + elf animations
├── config.js                      # Card texts (de/en), UI strings, tap phrases – edit this
├── team.js                        # Team members: photo, tags, prop, facts, personal lines (de/en), pair dialogues
├── team-extra.js                  # Additional facts from tools/team-answers.html (de/en per entry), merged by applyTeamExtras()
├── dialogues.js                   # Dialogue templates + grammar, filled with members' facts; chat replies
├── dialogues-extra.js             # Additions to dialogues.js from tools/dialogue-editor.html (de/en per entry), merged by applyDialogueExtras()
├── talk.js                        # Chat with the elves: rule-based replies + optional on-device LLM
├── advent.js                      # Advent wreath on the card (a candle per Advent Sunday), the star that comes closer until Dec 24, the Advent calendar on the back of the card
├── days.js                        # On this day: facts per December day (de/en, year, reply) for the elves' "Kalenderblatt" – edit this
├── advent-doors.js                # The calendar's 24 doors: one HCI concept each (icon, name + text de/en, reference) – edit this
├── card.js                        # Link params, envelope, music, countdown
├── snow.js                        # Canvas snow (back/front), pointer trail, hat catching
├── elves.js                       # Elf village simulation (behaviours, physics, sleigh, gifts)
├── scenes.js                      # Personality scenes cast by tags (RWTH, SAR, masks, rumour, flood …)
├── decor.js                       # Decorations in the snow: clickable trees with fairy lights, presents, lanterns, candy canes, signpost; what the season does to them
├── play.js                        # Mouse play: sky drops, laser, cursor chase, shooting star, storm, drawn polonaise, mistletoe
├── url-generator.html             # Builds personalised ?msg= links (batch, live preview, DE/EN interface); form of address du/ihr/Sie, greeting formula per batch and gender per recipient ("Frau …"/"Herr …" in the list), first name for the elves (`call`), an email per recipient (subject, body, mailto) with its short link on imis.sh/hciuse.sh
├── scripts/deploy.sh              # Upload to the server in .env.deploy (SFTP/FTP; never commit .env.deploy); `--subdir=dev` puts a copy to try out in dev/ below the card, `--subdir=dev --remove` deletes it again
├── scripts/serve-tailnet.sh        # `start`/`stop`: the repo on the tailnet (face cropper from another device); scripts/serve-safe.py on 127.0.0.1:8001 (no dotfiles) behind Tailscale Serve :8000
├── scripts/crop-faces.py          # Writes faces/web/*.jpg (+ web/<name>/<mood>.jpg) from faces/face-crops.js; picks up mood folders
├── tools/face-cropper.html        # Drag a circle (and a mouth line) on each original photo, one per mood; saves face-crops.js
├── tools/dialogue-editor.html     # Shows all chat/dialogue lines (de|en); "+" adds lines, AI topics, chat rules, dialogues, word lists → saves dialogues-extra.js
├── tools/team-answers.html         # Reads team.js: who answered which questionnaire field (de/en), answers by person or question; "+" adds answers, pasted questionnaires are taken over → saves team-extra.js
├── tools/extras-file.js           # Shared saving for the two editing tools (file picker remembered in IndexedDB, download fallback, drafts)
├── tools/model-bakeoff.html       # Compares WebLLM models on fixed elf situations with the card's real prompts; ratings in localStorage, JSON export
├── tools/training-review.html     # Review generated training dialogues: reject dialogues or single elf lines → rejected.txt
├── training/                      # Fine-tuning data: generate.mjs (Claude via `claude -p` writes dialogues), render.mjs (→ mlx-lm chat examples with talk.js prompts), LoRA configs, compare.mjs (base vs. fine-tuned), convert.sh (→ WebLLM q4f16_1, reuses the prebuilt wasm; the bake-off lists the local "Elf-Qwen2.5 1.5B"); see training/README.md
├── .claude/skills/deploy-card/    # Skill: how to deploy safely
└── assets/
    ├── images/background*.jpg     # Four card backgrounds, one picked at random per visit by the script in index.html head (?bg=1…4); og-image.jpg for link previews
    ├── images/.htaccess          # Browsers may keep all images for a day (mod_expires); uploaded by deploy.sh
    ├── images/faces/web/*.jpg     # Optimised faces used by the card (320px)
    ├── images/mushrooms/*.svg     # Mushroom drawings from André's Pilzmap (13 species)
    ├── images/faces/*             # Original photos (not loaded)
    ├── audio/music.mp3
    └── logo/HCIUSE.svg
```

### Key Files

- **config.js** - `CARD_CONFIG`: default texts per language, UI strings, `elfPhrases`, `messageForms.de.{du,ihr,sie}` (card message and signature per form of address for url-generator.html; `ihr` equals the default). A top-level `const`, so other scripts reference `CARD_CONFIG` directly (not `window.CARD_CONFIG`).
- **team.js** - `CARD_TEAM = { members, shared }`. Each member: `name`, `file`, `tags`, `prop`, `museWeight`, `lines.{de,en}`, optional `moods` (mood faces in `web/<file name>/<mood>.jpg`; happy is the everyday face, neutral shows for 4 s after a scene in `wrap()`). Personal versions of `LINES` keys override the generic line now and then (`Elf.line()`); `Elf.own(key)` returns a personal line.
- **Favourites and Santa Claus** - `CARD_CONFIG.favouriteScenes` (config.js): the scenes url-generator.html offers, in groups with de/en labels; a new group scene that should be pickable goes in there. The link carries `first: ["sar", "sarex"]` (order = order of clicks; one list for all cards, a row can have its own), card.js checks the names and sets `world.first`; `favouritesFirst(w)` (scenes.js, `start` hook) plays them with `world.trigger()` from 7 s in, one after the other, skips one that can't be cast after 5 tries (e.g. Quidditch on a phone), and holds back random scenes, the band and the calendar page until the list is empty. On December 24 of `world.today`, `santaOnChristmasEve(w)` turns the elf with the tag `santa` (André) into Santa Claus about 5–10 s in (`santaStory`; `elf.setCostume("santa")` → `.elf--santa`, beard and moustache in `ELF_MARKUP`, the moustache moves with the talking head), for the rest of the visit; `w.santaDue` makes favourites and band wait. With reduced motion card.js dresses the elf from the start. Admin action `santaSuit` toggles the costume on any day.
- **scenes.js** - Registers scenes, topics and hooks with `XmasElves.register()`. Scenes are cast by tag, never by name. Group scenes run as `world.story()` generators; actors are taken over with `enlist()` and given jobs (`go`, `sync`); `lost(elf)` is true once an actor was dragged, tapped or otherwise pulled out. Topics react to text said via `Elf.say()` (e.g. `/RWTH/`). `World.directScene()` starts one group scene about once a minute. Also: sky visitors (birds, drone, shooting star) via the `start` hook, the calendar page `dayFact` (`CARD_DAYS` from days.js; `world.today` is the card's date from card.js, `?date=` too: `dayQueue(w)` lists today's facts first, then yesterday's … back to December 1, each told once per visit, only in December; the first one 40–50 s after opening from the `start` hook, then as a group scene (cooldown 90 s); one elf gives the intro (`intro.today`/`yesterday`/`past`, {date}) and the fact ({years} = card year − `year`), the nearest elf answers with the fact's `reply` or `intro.react`; admin button "Kalenderblatt (heute zuerst)"), the greeting (`greeting(w)`, once per visit 12–22 s after the card opens, retried every 1.5 s until an elf is free: one elf calls out the shared `greeting` line – regards from the rest of IMIS and from Anja and Carola – and the nearest two answer with `greetCheer`; admin button "Grüße vom IMIS"), the USB-stick scene, the mushroom scene (`MUSHROOMS`: 13 Pilzmap drawings in `assets/images/mushrooms/`, Latin names, a fact each; only the fly agaric is `poisonous` and gets `mushroomWarn`, the edible ones `mushroomSafe`; André's `mushroomPhoto` uses `{name}` and `{latin}`), the mushroom quiz (`startQuiz(w, field)`: André, the elf with `mushroom` lines, grows a patch of 4–5 species or uses the visitor's planted ones (`QUIZ_PLANTED` = 5, of `QUIZ_ROUNDS` = 3 kinds at least); a quiz (`quizStory`) is three rounds (`quizRound`) in a row, each calling a species not asked yet with `quizCall` (`quizNext`/`quizLast` before rounds 2 and 3), 2–4 racers run to it, the first at a right one scores; `w.quiz` = `{ scores, rounds, at, active }`; the scores are kept in localStorage (`xmas-quiz-scores`, `[[name, points], …]`, `loadScores()`/`saveScores()`), and with saved scores the board stands from the start and an elf writes them up; `quizClick()` in the `floorClick` hook, which now gets `clientY`, takes the visitor's answer instead of planting – also for taps that land on an elf in front of a mushroom (`world.quizTap`, checked first in the elf click handler); a fresh patch clears older mushrooms; at most `MAX_PLANTED` (12) on the snow, then planting tidies away the oldest, never one of the running round's; visitor name = `world.recipient` from the link or `quizYou`; top three after the third round; chalkboard: `quizBoard(w)` creates it after the first scored round (≥ 900 px wide, far left, back row, `.chalkboard`), `w.quiz.boardDue` + `watchBoard()` send the available elf standing closest to the board (`boardTrip`, `board.writer`) once no story runs and there is no water; 35–70 s after the board appears an oyster mushroom (`austernseitling.svg`, `.chalkboard__oyster`, not one of the 13 `MUSHROOMS`) grows out of its frame and `w.quiz.oysterDue` sends André once (`oysterTrip`, his `oyster` line, same waiting rules); group scene `mushroomQuiz`, 90 s warm-up via `sceneAt`, a planted patch starts a round only 30 s after the last one started; planting-started rounds also take elves that are only playing), Maged's wish `bowling` (tag `bowl`: Maged is the ball, 3–5 others stand as pins, he rolls into them with `world.checkBowling`; strike, or a second roll for a spare; admin button "Bowling (Maged ist die Kugel)"), Marthe's wish `heliRide` (tag `ride`, Marthe and Toni: the NH90 winches both aboard, flies a lap, sets them down; aboard, their face photos look out of the two cabin windows as squares (`heli.board(v)`/`heli.leave(v)`, `.heli__face`); admin button "Rundflug (NH90)"), Marthe's SAREX `sarex` (same flight code, `rideStory(…, "sarex")`: the NH90 turns up unasked, `sarex`/`sarexYes` lines, once around the card on wide screens; admin button "SAREX (NH90 um die Karte)"), Toni's wish `heliExercise` (tag `exercise`, any free elf as the second passenger: `rideStory(…, "exercise")`, the NH90 shakes (`heli.shake`, not with reduced motion), Toni watches the monitors and notes things down (`exerciseMonitor`, `exerciseNote` with 📝), the other gets airsick (shared `airsick`, its window face tinted green via `heli.sick(v)`, `.heli__face.is-sick`) and wobbles off (`airsickDown`); the zigzag search pattern flies in the free strip beside the card, narrow screens over the village; admin button "SAR-Übung (Toni am Monitor)"), Philipp's wish `quidditch` (tags `ladybug`, `bats`, `dj`: two elves become a `.ladybug` and fly to the bats elf, extreme Quidditch through a `.hoop`, the others cheer on a `.stand`, the DJ's `.spincat` on every point; ≥ 900 px wide; admin button "Marienkäfer-Quidditch"), and the water rescue inside the flood drill (`waterRescue`: DGzRS boat or NH90 of MFG 5, only if no `sar` elf is in the water). The Christmas Eve band (`bandStory`, tag `drums`; optional tags `piano`, `bass`, else two free elves): only on December 24 of `world.today` (`isChristmasEve`), `bandOnChristmasEve(w)` in the `start` hook starts it 30 s after the card opens (waits while a story runs; without a free `drums` elf it takes anyone after 20 s) and again `rand(150, 210)` s after each concert (`w.band` = `{ playing, next, gigs }`; encores only with automatic scenes on); `startBand()` takes every elf that is not in a scene, a rescue, a gift race or answering. Stage pieces are `stagePiece(w, name)` from `BAND_ART` (inline SVG `piano`, `stool`, `kit`, `bass`, `riser`; `.band-piece`): piano left, drum kit in the middle a row back, bass right (mirrored, with the player's two hands drawn on it; `.is-unmanned` hides them); the choir stands on both flanks, overflow on a riser behind the band (phones). Poses are elf animations `sit`, `piano`, `count`, `drums` (drumsticks `.elf__stick` in every elf's arms, shown only then), `bass`, `sing`, timed by `--beat` on `.world`. `SONG` describes `assets/audio/music.mp3` (first beat 0.41 s, 0.3429 s per beat, chorus – verse – chorus of 64 beats, end 69.2 s; measured from the file, not checked by ear) and lists the lyric lines by beat; the count-in hushes the music (`world.music.hush()`), then `playFrom(0)`; during the song the story follows `world.music.time()` while the music is `moving()`, runs on its own clock otherwise, and pulls the music to its own time when it is switched on mid-song. Lines are sung with `sing()` (`♪ … ♪`, `.bubble--song` via `world.bubbleStyles`, bubble length cut to the phrase with `brief()`), by the choir in turn, while everyone's mouth moves (`talkUntil`). A ticker re-enlists whoever is free again (players go back to their instrument, others and nappers join the choir). The visitor's sponge on the quiz chalkboard (`bindSponge(w, board)`, called by `quizBoard`): `.chalkboard__slate` takes pointer events and shows a drawn sponge as the cursor (`spongeImage(px)` → PNG data URLs from a canvas, set by a style rule from `styleSponge()`, plain and as `image-set` for dense screens); a press starts a rub (pointer capture; the slate stops `pointerdown`/`pointermove`/`click` from reaching the document, so no polonaise path, laser, sky drop or storm), `rubAt()` takes chalk off the line under the pointer (`board.chalk`, `SPONGE.rub` px per line, `.is-rubbed` + inline opacity); lines rubbed out stay in place until the sponge lifts, then `eraseLine()` removes the row, its `board.shown` entry (rows now carry `name`) and the score (`saveScores`); the owner elf says `boardMine`, for the visitor's own line the nearest says `boardOwn`; the last visible line gone clears all scores (`boardWiped`); otherwise `boardDue` and `watchBoard()` sends an elf once `SPONGE.idle` (2.5 s) has passed since `board.rubbedAt`; while an elf writes (`board.writing`) rubbing does nothing and the writer says `boardBusy`; `boardTrip` gives half-rubbed lines their chalk back. The elf at the Advent calendar (`calendarTug(w)`, an action; `tugEarlyOn(w)` in the `start` hook: once per visit 9–13 s after the card opens, retried for half a minute, not in the `"after"` season, with a 35 % chance once `calendarSeen()` finds `seen` in an `xmas-advent-<year>` entry): the free elf nearest `.card__corner--front` (`frontCorner()`, null while the card is flipped) runs `tugCorner` (task `calendar`, with a scene-kind `social` so no gift race or band takes it): walks under the corner, `calPeek`, jumps (`elf.y`, `dangle`) so its hands (`TUG.hands` px below its top) hold the card's lower edge, `calTug`, the corner gets `.is-tugged`; after 1.5 s the nearest elf answers with `calHands` ({name} = `world.recipient`) or `calHandsNoName`; after `TUG.hang` s it drops and says `calSorry`/`calSorryNoName`; admin button "Elf hängt am Adventskalender". Admin button "Band (Heiligabend: Jingle Bells)" (scene `band`, `auto: false`) works on any day. The hint before it (`eveHint(w)`, an action like `greeting`): from November 1 to December 23 of `world.today` (`beforeChristmasEve`), `hintBeforeChristmasEve(w)` in the `start` hook lets a free elf wonder aloud what happens here on Christmas Eve (shared `eveWonder`) 60–90 s after the card opens and then every 150–240 s (not into a story, not with automatic scenes off); the nearest elf that can speak answers 3 s later with `eveMaybe` ("Vielleicht eine Überraschung?"); admin button "Hinweis auf Heiligabend". Pair dialogues (`CARD_TEAM.pairs`, lines `"Name[prop]: text"`) are played from the chat behaviour in elves.js, alternating with `CARD_DIALOGUES` templates (`fillTemplate()`: `{A.field}`, `{#rule}`, `^` capitalises; a template is skipped if a needed fact is missing). Speech bubbles are world-level elements positioned by `World.updateBubbles()`. Admin mode: `?admin` or `iddqd` typed in the chat (talk.js `onCommand`, card.js `toggleAdmin()`; Maged says his `iddqd` line; body class `is-admin`) → `World.trigger(name)` / `triggerNames()`. A member's `trick` (team.js) makes that acrobatic move likelier and wins its admin button.
- **talk.js** - `XmasTalk.create({ world, ui, chat, lang, recipient })`, shown via `talk.show()` after the card opens. Rule intents from `CARD_DIALOGUES[lang].chat`; without a name in the link `withoutName()` fills `{R}`: "{R}, du …" → "Du …", "Hallo {R}!" / "Für dich, {R}!" → "Hallo!" / "Für dich!", any other {R} → "du"/"you"; optional AI (Chrome `LanguageModel` or WebLLM 0.2.88 from jsDelivr, loaded only after opt-in, in a module worker; the visitor picks the size from `WEBLLM_SIZES`: Qwen2.5 1.5B/3B (7B in admin mode only), labels in `ui.talk.aiSizes`). With the AI on, `raiseTopic()` brings up hidden `CARD_DIALOGUES[lang].chat.aiTopics` (own 45 s pause, chance `aiTalk.topic` every 10 s); AI-written lines get `.bubble--ai` via `world.bubbleStyles` (tinted only under `.is-admin`). Pacing: `queueAI()` times every request (`pace`); once the average reply takes over `SLOW_MS` (3.5 s), new elf conversations (`overhear` without a thread, `raiseTopic`) start only when `aiRested()` (nothing queued, `REST` × reply time since the last one) and half as often; replies inside a conversation are delayed by `restLeft()`, not dropped; visitor replies never wait; `unloadAI()` starts a fresh queue (`pace.gen`), so a request that died with its worker can't block the next model; the status line shows `ui.talk.aiSlow`/`aiSlowBig` once. `aiStats()` reports it. Each request carries the system prompt (two example lines) and the last `HISTORY` (4) messages. The built-in model keeps a session per elf, which would grow with every message: after `SESSION_PROMPTS` (3) prompts the elf gets a fresh session that starts with its last `HISTORY` messages. Replies are cleaned in `tidy()`: `ownTurn()` keeps only the elf's own turn when the model writes a script for several people (team members or the visitor), and `aiReply` drops an answer that `echoes()` a line it reacts to or one on screen (the rule reply or silence takes over); the history keeps the cleaned line only. The large model is offered only with `shader-f16`. "Klein" and "Mittel" are fine-tuned (labelled "klein-hciuse", "mittel-hciuse"): a size's `own: { model, path }` (small → Qwen2.5-1.5B-Elf, medium → Qwen2.5-3B-Elf, trained in `training/`) loads from `models/` next to the card through a WebLLM `appConfig` that reuses the prebuilt model's wasm; q4f16 only, so without `shader-f16` the prebuilt model runs; uploaded with `scripts/deploy.sh --models`. Sizes with `admin: true` (a model under test) are offered in admin mode only. Without WebGPU or `shader-f16` (our own models can't run), the elf with a `noF16` line (Toni) says so once when the chat is first opened. WebLLM is offered only if the adapter allows 10 storage buffers per shader stage (`WEBLLM_MIN_BUFFERS`; Firefox has 9, so it gets no AI button); a failed start logs its reason with `console.warn`. This is the one place that loads external code, and only on request. `window.XmasTalk` also exposes `ABOUT`, `promptFor(about, elf, recipient)`, `tidy`, `echoes` and `BLOCKED` for `tools/model-bakeoff.html` (Qwen3/3.5 there get `extra_body.enable_thinking: false`, which the card would need too).
- **elves.js** - Each elf runs a generator "script" that receives `dt` on every `yield`; the `World.direct()` director assigns behaviours to idle elves. Shared activities use a `social` object (`cancelled`, `ready`) so either elf can abort. Behaviour lines live in `LINES`. Acrobatics (`somersault`, `cartwheel`, `handstand`, `headSpin`, in `kit`) turn the elf with `elf.spin` and lift it with `elf.y`; `stop()` drops a lifted elf under gravity. `pyramid` is a three-elf activity. Mood faces: `elf.feel(mood, secs)` swaps to a preloaded mood photo (false if the person has none); a face photo that fails to load (e.g. while the chat model downloads from the same server) shows the initial and is tried again after 2, 5, 15 and 30 s (`PHOTO_RETRY_SECS`, `showFace()`), a failed mood photo falls back to the everyday face; every face photo is fetched once and kept in memory as a blob: URL for the whole visit (`keepPhoto()`; plain addresses from file://), so face swaps never ask the server again; `setAnim` maps animations via `ANIM_MOODS` (cheer/dance → happy, hit → sad, dizzy/shiver/dangle/holdhat → concerned; dangle and holdhat hold it while they last); scenes call `feel` for the rumour, flood and sneezes; `trigger("moods")` plays all. `elf.shout()` (scenes: `shout()`) is `say()` in a bold `.bubble--shout`, for calls to the visitor such as André's `quizCall`. Talking heads: a crop's `mouth: [x1, y1, x2, y2]` (face-crops.js, loaded by index.html) splits the face; while `world.time < elf.talkUntil` (set in `showBubble`, about as long as saying the line takes) `updateJaw()` swings `.elf__top` (lid + hat + snowpile) open around the line's left end; not with reduced motion. Hooks registered under the same name are chained.
- **play.js** - Mouse play via a `start` hook: sky clicks drop items (`world.dropGift(x, y, {emoji, food})`, food is eaten by the race winner, max 3), press-and-hold laser (350 ms; the click that ends a hold is swallowed), cursor chase (mouse only; `window.XmasPlay.settings`). Round 2: a sky click drops after 280 ms so a double-click can send a shooting star instead (`world.action("star", {at, wishes})`); mouse shake (5 swings ≥ 30 px in 1 s) → 6 s storm (`snow.setWind`, `snow.setIntensity`, task `storm`, every 15 s at most); a press on the snow that moves 24 px before the laser starts draws a path → `world.congaAlong(leader, followers, [{x, depth}])`; mouse resting 0.8 s above two elves ≤ 110 px apart → mistletoe (task `mistletoe`, uses up the rest so no cursor chase). Admin actions `storm`, `mistletoe`. Elves in a rescue, scene, shared activity or answering are never recruited. Sleepers (elves.js): mouse over → `elf.snoring` (big red Zs), click → `grumpyWake`.
- **decor.js** - Decorations via a `start` hook, all inline SVG, lines in its own `TEXT` (de/en, as in play.js). Seasons come from scenes.js, which sets `world.xmas` (`xmasSeason(w)`: `"before"` November 1 – December 23, `"xmas"` December 24 – January 6, `"after"` January 7 – October 31; André's choice, 2026-12-17: Christmas mode lasts until January 6) and `world.daysToEve` in its own `start` hook, which runs first. Pieces are made with `add(kind, art, spot)` and placed by `place()` from `layout()` (again after a resize): `spot(L)` returns `{ x, ground, k, z }` or null to hide the piece at this width. Trees (`treeA/B/C`, z 7), lanterns and the signpost stand behind the elves; presents, candy canes and the bauble box get the z of their row like mushrooms. Tall pieces must stay clear of the card (its folded corner): a tree whose upper half would overlap the card's width is capped at the height of the ground (`--ground`), a signpost there is left out. Clicks: only `[data-hit]` shapes take them, `bind()` stops `pointerdown`/`click`/`dblclick` from reaching the document (no mushroom, sky drop or laser). Trees: `data-lights` = one of `PATTERNS` (twinkle, chase, blink, rainbow, warm; `off` after Christmas until clicked), bulbs carry `--i`, `--r`, `--c`; `FUSE` (8 clicks in 4 s) → `blowFuse()`: `.is-dark` on all trees, a free elf runs `fixFuse` (task `fuse`), back by itself after 14 s; while `world.band.playing` every tree has `data-concert` (blink in `--beat`), put on the beat with `--phase` from `world.band.song` and `world.music.time()` once the music moves. Baubles: `BAUBLE_SLOTS`, `setBaubles(tree, n)`: before = share of December gone (at least 2, at most all but 2), xmas = all, after = 5. Presents (`GIFT_SPOTS`, `GIFT_LOOKS`): before 1–4 per tree by date and locked (`giftWait`), xmas 6/5/2 plus the visitor's (`.decor-gift--yours`, tag from `world.recipient`), opened ones show what was inside (`GIFTS`); none after. Elves at the trees (own ticker, every 80–130 s, not into a story, not with automatic scenes off): `decorHang` (before), `decorPack` into the `.decor-box` (after), `decorAdmire`; `comment(x, text, opts)` lets the nearest elf that can speak say a line. `world.decor` = `{ lights, fuse, decorHang, decorPack, decorAdmire, state }`; actions of the same names for the admin panel. Not shown with reduced motion (hooks don't run there). The post-Christmas talk is in scenes.js: `afterXmas(w)` (shared `afterXmas`, entries `"line | answer | line"` with `{days}`), `lookBackAfterXmas(w)` 45–70 s in, then every 140–220 s; the band (`bandOnChristmasEve`) now starts in the whole `"xmas"` season, with the shared call `bandCallXmas` on the days after December 24.
- **snow.js** - `XmasSnow.create()` returns `{ start, burst, setCatchers, setIntensity, setWind, setQuality }`. Catchers (hat tops) are queried every frame. `setQuality(q)` (q < 1: fewer flakes, canvases at 1×) is used by the frame-rate watchdog.
- **advent.js** - `XmasAdvent.create({ date, ui, card })` (called by card.js): `.wreath` on the card's snow cap from the 1st Advent to Dec 26, candles = Advent Sundays passed (`season(date)`, `adventSundays(year)`; the 4th is the last Sunday before Dec 25), burning candles 3 px shorter per week; `.advent-star` (fixed, behind the card) from the 1st Advent to Jan 6: progress = time since the 1st Advent / until Dec 24, first up the sky right of the card, from 75 % along above the card to the middle above the wreath, growing; narrow screens keep it along the top edge. Advent calendar (`createCalendar`): a folded corner (`.card__corner`, bottom right on both sides) flips the card (`.card.is-flipped`, 3D; front parts `backface-visibility: hidden`, `.card__back` is turned already; the hidden side is `inert`). 24 doors from `CARD_ADVENT_DOORS` in a fixed shuffled order (seeded by the year); only today's door opens, then shows its icon, a click on the icon shows the concept (`.calendar__note`, closes on any click away or Escape). Opened doors are kept in localStorage (`xmas-advent-<year>`: `opened`, `begged`, `seen`); missed doors are locked until the visitor begs once in the chat (`beg(text)`, wired as talk.js `outsideReply`; `isPlea()`: two please words such as "bitte bitte" (stretched "biiitte", "bütte", "pretty please" count too), a please word with an opening or door word, an opening word with a door word ("Tür auf!"), or a door word with an old one ("die alten Türchen"); a mere "bitte bitte" is ignored when no door is locked; answer `ui.calendar.beg3`, `beg1/2` are left from the three-plea version). Future doors shake. Strings `ui.advent`, `ui.calendar` (de/en). `?date=2026-12-24` (or `…T18:00`) in card.js pretends another day for the countdown, wreath and star.
- **card.js** - `world.music` for the band in scenes.js: `isOn()`, `time()` (seconds into the song), `moving()` (audibly running), `hush()` (fade out and mute, still "on"), `playFrom(secs)` (un-hushed, full volume at once; only moves there if the music is off), `release()`. Decodes `?msg=` (base64 or base64url JSON: `to`, `call`, `lang`, `title`, `subtitle`, `message`, `closing`, `signature`, `first`; `to` is the envelope's name, `call` the name the elves and the quiz use, falling back to `to`), then starts snow and elves. Frame-rate watchdog `watchFrames()`: under 75 % of the screen's rate (learnt from the quickest frames, max 60; so 45 fps at 60 Hz, 22.5 at 30 Hz) for 3 s → `setQuality(level)` (level 1: `snow.setQuality(0.5)`, `body.is-lite` drops drop-shadow filters and decorative loops; level 2: snow 0.3, `world.frameSkip = 2`: drawn every other frame, updated in two steps of ≤ 0.05 s), back up after 30 s at full speed (at most twice); `?quality=high` disables it; `body[data-quality]` shows the level.

Scripts are classic (non-module) scripts so the card also works from `file://`.

---

## Development Workflow

### Branch Strategy

**Main Branches:**
- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - Feature development branches
- `bugfix/*` - Bug fix branches
- `claude/*` - AI assistant working branches

**Branch Naming Convention:**
```
feature/description-of-feature
bugfix/issue-number-bug-description
claude/claude-md-[session-id]
```

### Git Workflow

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/new-animation
   ```

2. **Make Changes**
   - Write code following conventions
   - Test thoroughly
   - Commit with clear messages

3. **Commit Guidelines**
   ```bash
   git commit -m "type(scope): brief description"
   ```

   **Types:**
   - `feat` - New feature
   - `fix` - Bug fix
   - `docs` - Documentation changes
   - `style` - Code style changes (formatting)
   - `refactor` - Code refactoring
   - `test` - Adding tests
   - `chore` - Maintenance tasks

4. **Push and Create PR**
   ```bash
   git push -u origin feature/new-animation
   ```

### Code Review Process

- All changes require review before merging
- Automated tests must pass
- Code must follow style guidelines
- Documentation must be updated if needed

---

## Key Conventions

### Code Style

**JavaScript/TypeScript:**
- Use ES6+ syntax
- Prefer `const` over `let`, avoid `var`
- Use arrow functions for callbacks
- Use async/await over promises where possible
- Use descriptive variable names (camelCase)
- Add JSDoc comments for functions

**Example:**
```javascript
/**
 * Generates a personalized greeting message
 * @param {string} recipientName - Name of the card recipient
 * @param {Object} options - Customization options
 * @returns {string} Formatted greeting message
 */
const generateGreeting = (recipientName, options = {}) => {
  const { style = 'formal', includeEmoji = true } = options;
  // Implementation
};
```

**CSS/Styling:**
- Use BEM naming convention for classes
- Organize styles by component
- Use CSS variables for theming
- Mobile-first responsive design
- Prefer flexbox/grid over floats

**Example:**
```css
.card {
  /* Block */
}

.card__header {
  /* Element */
}

.card--festive {
  /* Modifier */
}
```

### File Naming

- **Components:** PascalCase (e.g., `SnowAnimation.js`)
- **Utilities:** camelCase (e.g., `dateFormatter.js`)
- **Styles:** kebab-case (e.g., `card-animation.css`)
- **Tests:** Match source file with `.test` or `.spec` suffix (e.g., `SnowAnimation.test.js`)

### Component Structure

```javascript
// Component header
import { dependency } from 'library';
import './ComponentName.css';

// Constants and configuration
const DEFAULT_CONFIG = {};

// Main component
class ComponentName {
  constructor(options) {
    this.options = { ...DEFAULT_CONFIG, ...options };
    this.init();
  }

  init() {
    // Initialization logic
  }

  // Public methods

  // Private methods (prefix with _)
  _privateMethod() {}
}

export default ComponentName;
```

---

## Technology Stack

### Core Technologies (No Dependencies Required!)
- **HTML5** - Semantic markup for card structure
- **CSS3** - Styling, animations, and responsive design
- **JavaScript (Vanilla)** - Audio controls and interactivity
- **Git** - Version control

### No Build Process
This is a **static website** - no Node.js, npm, or build tools required. Simply open `index.html` in a browser!

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Works offline once downloaded

---

## Common Tasks

### Setup and View

```bash
# Clone repository
git clone <repository-url>
cd xmas-card

# Open in browser (no build step needed!)
open index.html
# or double-click index.html in file explorer
```

### Customizing the Card

**Change Background Image:**
1. Replace `assets/images/background.jpg` with your own image
2. Keep the same filename or update the path in `index.html`
3. Supported formats: JPG, PNG, GIF, WebP

**Change Music:**
1. Replace `assets/audio/music.mp3` with your own audio file
2. Keep the same filename or update the path in `index.html`
3. Supported formats: MP3, OGG, WAV

**Add Elves with Face Photos:**
1. Crop a square ~320px JPG into `assets/images/faces/web/` (see the README there)
2. Add `{ name: "Name", file: "name.jpg" }` to `members` in `team.js` (no photo yet → the elf shows the initial)
3. Optional: `tags`, `prop` and `lines` for a personality (tags are listed at the top of `team.js`)
4. Recommended: 6-10 faces

**Edit Greeting Message:**
1. Open `index.html` in any text editor
2. Find the greeting text section
3. Edit the message to your liking
4. Save and refresh browser

**Modify Styling:**
1. Open `styles.css` in any text editor
2. Adjust colors, fonts, animations
3. Save and refresh browser

### Sharing Your Card

**Option 1: Direct File Sharing**
- Zip the entire folder and send it
- Recipient opens `index.html` in their browser

**Option 2: Host on Web**
- Upload to GitHub Pages (free)
- Use Netlify Drop (drag & drop, free)
- Use any static hosting service

**Option 3: Screen Recording**
- Record the card playing in browser
- Share as video file

---

## Testing Guidelines

### Manual Testing Checklist

Since this is a simple static site, testing is straightforward:

**Visual Testing:**
- [ ] Background image displays correctly
- [ ] Text is readable against background
- [ ] Animations work smoothly
- [ ] Layout is centered and pleasing
- [ ] Responsive on mobile devices

**Audio Testing:**
- [ ] Music plays when page loads (or on user interaction)
- [ ] Audio controls work (play/pause)
- [ ] Volume control functions properly
- [ ] Audio file loads without errors

**Browser Testing:**
- [ ] Test in Chrome
- [ ] Test in Firefox
- [ ] Test in Safari
- [ ] Test on mobile device
- [ ] Check console for errors (F12 Developer Tools)

**Accessibility Testing:**
- [ ] Can navigate with keyboard
- [ ] Alt text provided for images
- [ ] Sufficient color contrast
- [ ] Works with screen readers

---

## Deployment

### No Build Required!
This is a static HTML site - all files can be deployed as-is.

### Deployment Options

**GitHub Pages (Free) - AUTOMATED:**
This repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that automatically deploys to GitHub Pages on every push to `main`.

```bash
# One-time setup:
# 1. Go to repository Settings → Pages
# 2. Under "Source", select "GitHub Actions"
# 3. Push to main branch
# 4. Your site will auto-deploy at: https://username.github.io/xmas-card/
```

**Manual deployment trigger:**
- Go to repository "Actions" tab
- Select "Deploy to GitHub Pages" workflow
- Click "Run workflow"

**Netlify Drop (Free, No Account Needed):**
1. Go to https://app.netlify.com/drop
2. Drag and drop your entire `xmas-card` folder
3. Get instant URL to share

**Netlify with Git (Free):**
1. Connect repository to Netlify
2. No build command needed
3. Publish directory: `/` (root)
4. Auto-deploys on every push

**Other Options:**
- Vercel
- Surge.sh
- Firebase Hosting
- Any web hosting service with FTP

### Pre-Deployment Checklist

- [ ] Test card in multiple browsers
- [ ] Verify background image displays correctly
- [ ] Confirm audio plays properly
- [ ] Check mobile responsiveness
- [ ] Ensure all file paths are relative (not absolute)
- [ ] Test audio file size (keep under 5MB for fast loading)
- [ ] Optimize image file size if needed

---

## Troubleshooting

### Common Issues

**Background Image Not Showing:**
- Check file path in `index.html` matches actual file location
- Verify image file exists in `assets/images/` folder
- Check browser console (F12) for 404 errors
- Ensure file extension matches (jpg vs jpeg vs png)

**Audio Not Playing:**
- Check file path in `index.html` matches actual file location
- Verify audio file exists in `assets/audio/` folder
- Check browser console (F12) for errors
- Note: Some browsers block autoplay - may need user interaction
- Try different audio format (MP3 vs OGG)
- Ensure file isn't corrupted

**Styles Not Applied:**
- Verify `styles.css` is in the same directory as `index.html`
- Check for typos in `<link>` tag
- Clear browser cache (Ctrl+F5 or Cmd+Shift+R)
- Check browser console for CSS errors

**File Paths Broken After Deployment:**
- Use relative paths (e.g., `./assets/images/background.jpg`)
- Don't use absolute paths (e.g., `/Users/name/xmas-card/...`)
- Test locally by opening from different directory

### Debug Tips

**Check Browser Console:**
```
Open Developer Tools: F12 (Windows/Linux) or Cmd+Option+I (Mac)
Look for red error messages
Check Network tab for failed file loads
```

---

## AI Assistant Guidelines

### When Working on This Repository

**DO:**
- ✅ Read this CLAUDE.md file first
- ✅ Follow established conventions and patterns
- ✅ Write tests for new functionality
- ✅ Update documentation when making changes
- ✅ Use TodoWrite tool to track multi-step tasks
- ✅ Make small, focused commits
- ✅ Ask for clarification when requirements are unclear
- ✅ Consider accessibility in all implementations
- ✅ Optimize for performance
- ✅ Handle errors gracefully

**DON'T:**
- ❌ Push to main branch directly
- ❌ Add external dependencies (keep it simple!)
- ❌ Commit commented-out code
- ❌ Use absolute file paths (breaks portability)
- ❌ Ignore console warnings or errors
- ❌ Use deprecated HTML/CSS features
- ❌ Make the project complex (it's meant to be simple)
- ❌ Commit large media files without checking .gitignore
- ❌ Remove or replace anything (scenes, lines, features, settings, files) unless André explicitly says so. A changed idea goes in as something new next to the old: e.g. the SAREX flight became its own scene `sarex` beside the joyride `heliRide`, not a rewrite of it
- ❌ Remove or replace a team member's existing `tags`, `facts` or `lines` in team.js. When new answers (questionnaire, photos) arrive, add them next to what is there: append to the arrays, keep the roles and the scene lines they need, and add new pair dialogues beside the old ones (several per pair are fine)
- ❌ Place face crops yourself: André sets the circles and mouth lines in the web editor (`tools/face-cropper.html`). For new photos, only put them into `assets/images/faces/<name>/`, add `moods` in team.js and point him to the cropper and `scripts/crop-faces.py`

### Task Approach

1. **Understand Requirements**
   - Read the task description carefully
   - Ask clarifying questions if needed
   - Check related issues/PRs

2. **Plan Implementation**
   - Use TodoWrite to track steps
   - Identify affected files
   - Consider edge cases

3. **Implementation**
   - Follow code conventions
   - Write clean, readable code
   - Add appropriate comments
   - Handle errors properly

4. **Testing**
   - Write unit tests
   - Run existing tests
   - Manual testing if needed

5. **Documentation**
   - Update relevant docs
   - Add inline comments for complex logic
   - Update CLAUDE.md if conventions change

6. **Review & Commit**
   - Review your changes
   - Commit with clear messages
   - Push to feature branch
   - Create PR with description

### Code Quality Checklist

Before committing, verify:
- [ ] Code is simple and readable
- [ ] No console.log statements left in code
- [ ] All file paths are relative, not absolute
- [ ] HTML is semantic and valid
- [ ] CSS is organized and commented
- [ ] JavaScript is vanilla (no dependencies)
- [ ] Works in major browsers
- [ ] Tested on both desktop and mobile
- [ ] Accessibility requirements met
- [ ] Documentation updated if needed

### Security Considerations

- No user input in this simple card (minimal security concerns)
- Don't commit personal data or private photos
- If adding external resources, use HTTPS
- Be cautious with any JavaScript added later
- Safe to share - no server-side code or data collection

### Performance Considerations

- Keep background image under 1MB (compress if needed)
- Keep audio file under 5MB for fast loading
- Use CSS animations over JavaScript when possible
- Optimize images with tools like TinyPNG or ImageOptim
- Consider providing thumbnail/preview while assets load
- Test load time on slow connections

### Accessibility Guidelines

- Use semantic HTML
- Provide alt text for images
- Ensure keyboard navigation works
- Maintain color contrast ratios
- Add ARIA labels where needed
- Test with screen readers
- Support reduced motion preferences

---

## Project Milestones

### ✅ Phase 1: Foundation (Complete)
- [x] Create project structure
- [x] Add basic HTML structure
- [x] Set up CSS styling
- [x] Create assets folders
- [x] Set up GitHub Actions for auto-deployment

### ✅ Phase 2: Core Features (Complete)
- [x] Add background image display
- [x] Implement audio player
- [x] Add greeting message
- [x] Style with festive theme
- [x] Add dancing elves with face photos

### Phase 3: Polish (Current)
- [x] Add animations (dancing elves, floating snowflakes, etc.)
- [x] Mobile responsive design
- [ ] Cross-browser testing
- [ ] Performance optimization

### Phase 4: Launch
- [ ] Final testing on multiple devices
- [ ] Deploy to web hosting
- [ ] Create README with instructions
- [ ] Share with friends!

---

## Resources

### Documentation Links
- [Project README](./README.md) - User-facing instructions

### External References
- [MDN HTML Reference](https://developer.mozilla.org/en-US/docs/Web/HTML)
- [MDN CSS Reference](https://developer.mozilla.org/en-US/docs/Web/CSS)
- [MDN JavaScript Reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [HTML5 Audio Element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio)
- [Web Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

### Inspiration & Resources
- Free Christmas images: [Unsplash](https://unsplash.com/s/photos/christmas), [Pexels](https://www.pexels.com/search/christmas/)
- Free Christmas music: [Free Music Archive](https://freemusicarchive.org/), [YouTube Audio Library](https://www.youtube.com/audiolibrary)
- CSS Animation examples: [Animate.css](https://animate.style/), [CSS-Tricks](https://css-tricks.com/)

---

## Changelog

### Favourite scenes and Santa Claus - 2026-12-23
- URL generator: pick scenes that play first ("Szenen zuerst"), for all cards and per recipient, in the order you click them; carried in the link as `first` (André's wish: SAR scenes first for SAR contacts). Links without it behave as before
- On December 24 André slips away and comes back as Santa Claus for the rest of the visit: red coat, beard, a present for the elves, and he denies everything (André's wish; the lines and the present are Claude's)
- Admin button "Weihnachtsmann-Kostüm an/aus (André)"; `?date=2026-12-24` to see it by itself

### Sponge and calendar corner - 2026-12-18
- Over the quiz chalkboard the mouse pointer is a sponge: rubbing over a line erases it and deletes that name's points (also the saved ones); an elf rewrites what is left, and with the last line gone everybody starts from zero
- Early in a visit an elf jumps up to the card's folded corner and dangles from it; a neighbour calls "Hey, das ist der Adventskalender von NAME! Loslassen!" (André's wish, 2026-12-18), and the elf tells the visitor to click the corner
- New `IDEAS.md` for things brought up while something else is under way

### Version stamps on scripts and styles - 2026-12-18
- `scripts/deploy.sh` adds `?v=<version>` to every local script and stylesheet link in the uploaded `index.html`. Before, a browser could show the new page with a stylesheet it had kept from an earlier visit: the new trees had black blobs where the lights are (the server sends no cache rules for these files)

### Decorations and seasons - 2026-12-17
- New `decor.js`: Christmas trees with fairy lights (a click switches the pattern; eight quick clicks blow the fuse and an elf fixes it), presents (locked until December 24, then they open; one is addressed to the visitor), lanterns, candy canes, a signpost (North Pole, Aachen, days to Christmas Eve)
- Christmas mode lasts from December 24 to January 6 (André's choice, 2026-12-17): the band plays on all those days, every bauble hangs, the stars glow, the tree lights blink on the band's beat
- In December the trees fill up day by day and elves hang baubles; after January 6 the elves take them down into a box, look back on Christmas and count the days to the next ("Nach Weihnachten ist vor Weihnachten!")
- Claude's calls, to be confirmed by André: which decorations, the light patterns, the fuse gag, what is in the presents, the signpost's distances (great-circle from Lübeck, computed), the post-Christmas lines, and that post-Christmas mode runs until October 31
- Admin buttons for the lights, the fuse, hanging, packing and admiring; `?date=2026-12-26` and `?date=2027-01-20` show the other seasons

### Hint at Christmas Eve - 2026-12-17
- In the weeks before December 24 (from November 1) an elf wonders now and then: "Ob hier an Heiligabend wohl etwas Besonderes passiert?", and a neighbour answers "Vielleicht eine Überraschung?" (André's wish, 2026-12-17; three wordings each, de/en, shared lines `eveWonder` and `eveMaybe` in team.js)
- First about a minute after the card opens, then every 2.5–4 minutes; not on December 24 or after it
- Admin button "Hinweis auf Heiligabend" on any day

### Christmas Eve band - 2026-12-17
- On December 24, 30 s after the card opens, the elves form a jazz band: Leonard on drums (new tag `drums`), two other elves on an upright piano and a plucked double bass, everyone else sings; the instruments are drawn (SVG) and pop out of the snow
- Leonard counts in, the music starts again from the top, and "Jingle Bells" is sung line by line on the beat of the recording (chorus, verse, chorus; timing measured from `music.mp3`, see `SONG` in scenes.js – another recording needs new numbers)
- The music still starts when the envelope opens, as on every other day (Claude's call: no silent half minute); after the song a bow, then an encore every 2.5–3.5 minutes
- Elves pulled out of the band walk back; with the music off the band plays silently and the music rejoins it in time when switched on
- Admin button "Band (Heiligabend: Jingle Bells)" on any day; `?date=2026-12-24` to see the automatic start

### Short-code buttons in the URL generator - 2026-12-07
- Per recipient: „Kurzcode kopieren“ copies only the part after `/s/` (for short links made by hand), „Kurzlink öffnen“ opens `https://<domain>/s/<path>` in a new tab to check it; both hidden without a path or when the path belongs to another card
- Copy buttons are icons (hover text and screen-reader name) next to what they copy: long link by „Öffnen“, short code and an open icon by the short-link field, subject at the end of its line, email text in the corner of the text box; „In Mail öffnen“ stays below. Greeting and short link get a line each

### Formal greetings in the URL generator - 2026-12-05
- "Frau Wiebke Krogmann" / "Herr …" in the name list sets the gender; the envelope shows "Für Wiebke Krogmann" (Frau/Herr only stays when there is no first name, "Frau Krogmann"); first word = first name, the rest = surname ("Calero Valdez"), Prof./Dr. kept
- Greeting formula per batch (`#formula`, by language and du/ihr/Sie): Sie "Liebe/r Frau/Herr …" (default), "Sehr geehrte/r …", "Guten Tag Frau/Herr …"; du "Liebe/r Vorname", "Hallo Vorname"; ihr "Hallo zusammen", "Liebe alle", "Ihr Lieben"; without a gender the neutral form ("Guten Tag Wiebke Krogmann,", "Hallo Anna,")
- Per recipient: gender (Frau / Herr / –) and "Elfen sagen" (first name; empty for ihr groups)
- Links carry `call` (the first name) next to `to`: the elves and the quiz board use `call`, the envelope `to`; old links unchanged
- New default email text ("Wir wollen uns bei Ihnen/Dir/Euch für die tolle Zusammenarbeit bedanken …"), English translated

### Emails and short links in the URL generator - 2026-12-03
- Form of address per batch: du / ihr / Sie; changes the card text („Deine/Eure/Ihre Weihnachtszeit", „Dein/Euer/Ihr HCIUSE-Team") and the email; texts edited by hand stay, with a hint to check them
- Per recipient: greeting line (editable; „Hallo Anna,", „Hallo zusammen,", „Guten Tag Frau Krogmann,"), subject, email text with copy buttons and „In Mail öffnen" (mailto); signed „André", with Sie „André Calero Valdez"
- Short links: each recipient gets a path (`xmas-<name>`, editable) on imis.sh or hciuse.sh, and the email names `https://imis.sh/s/<path>` right away; „Liste für Kurzlinks kopieren" gives one JSON line per link (`key`, `domain`, `url`, `to`). short.imis.sh has no public API and its backend (`api.short.imis.sh`) only accepts its own site with André's login, so the links are created in André's logged-in Chrome (Claude in Chrome), one year valid
- „Alle Links kopieren" and each row's „Link kopieren" still give the long links; „Alle E-Mail-Links kopieren" gives the short ones. Two different cards never share a default path (`-2`, `-3` …); a typed path that another card already uses is flagged, and spaces or slashes in a typed path become hyphens
- Idea parked: Lübeck weather from Open-Meteo (`ideas/luebeck-weather.md`)

### Calendar page and no-name lines - 2026-12-03
- New `days.js`: positive facts for each December day (first SMS "Merry Christmas" on Dec 3, Engelbart's demo on Dec 9, "Stille Nacht" on Dec 24 …); two elves talk about today's date about 40–50 s in, then about the days before, the longer someone watches
- Chat replies without a recipient name no longer start with a comma ("{R}, du bist lustig!" → "Du bist lustig!")

### Advent calendar: one plea - 2026-12-03
- The missed doors open after a single plea in the chat instead of three; many phrasings work ("bitte bitte bitte", "Bitte aufmachen!", "Macht die alten Türchen auf!", "Tür auf!", "please open the old doors", "can I see the missed doors?")

### Toni - 2026-12-02
- Toni's answers added next to his existing facts and lines (cognitive load in airborne rescue, AI recommendations under time pressure, trust in AI target detection, "SecOps nimmt überhand!", Schoki, Weihnachtsbäckerei, four books, streamer, three extra tasks and no time, "Jemand muss sich um Software XY kümmern."); two new pair dialogues (Weihnachtsbäckerei with Maged, software XY with André)
- His wish as a new scene `heliExercise`: a SAR exercise in the NH90 with a second elf; the flight shakes, Toni handles the monitors and takes notes, the other one gets airsick (green face in the window); joyride and SAREX stay as they were

### Greetings from IMIS - 2026-12-02
- In the first half minute an elf calls out "Auch schöne Weihnachtsgrüße vom Rest des IMIS und von Anja und Carola! 🎄" (en: "Merry Christmas from the rest of IMIS, and from Anja and Carola too!"), two neighbours cheer; admin button "Grüße vom IMIS"

### Helicopter windows and quiz rounds - 2026-12-02
- Joyride and SAREX: Marthe's and Toni's faces look out of the NH90's two cabin windows while they fly
- Mushroom quiz: always three rounds in a row (another species each round), so scores climb faster; the top three after the third round; fresh patches have 4–5 species, and planted mushrooms start a quiz at five (three kinds at least)
- Quiz chalkboard 250 px wide instead of 170, so longer names fit
- Up to 12 planted mushrooms on the snow (was 6); the board is updated by the free elf standing closest to it, not always André (the oyster mushroom stays his)
- Quiz scores stay on the visitor's machine (localStorage `xmas-quiz-scores`); the board is there from the start when scores are saved

### Maged - 2026-12-01
- Maged's answers added next to his existing facts and lines (misinformation on social media, LLMs, chocolate chip cookies, skipped second grade, youth centre, "Mein Onkel hat das gemacht."), his full Christmas wish; two new pair dialogues (his uncle with André, the cold with Toni)
- His wish as a scene: bowling, with Maged as the ball (tag `bowl`)

### Marthe - 2026-12-01
- New scene `sarex`: the NH90 turns up unasked ("Oh, eine SAREX – und der Hubschrauber holt uns ab!"), flies Marthe and Toni once around the card and sets them down; the joyride stays as it was
- AI model "Groß" (Qwen2.5 7B) only in admin mode
- Marthe's answers added next to her existing facts and lines (cake, publisher interfaces, "Let's go!"), two new pair dialogues (cake with Maged, heli or boat with Toni)
- Her wish as a scene: she and Toni take a lap in the NH90 of MFG 5 (tag `ride`)

### Leonard and Philipp - 2026-12-01
- Mood photos for Leonard and Philipp (`faces/leonard/`, `faces/philipp/`, `moods` in team.js); crops to be set in the face cropper
- Philipp's earlier facts, lines and pair dialogues are back next to his new ones (nothing in team.js is replaced, only added)

### Advent calendar - 2026-12-01
- A folded corner turns the card over: an Advent calendar with 24 shuffled doors, one HCI concept each (from `ideas/advent-calendar-hci-concepts.md`; German texts drafted)
- Only today's door opens; doors opened on this machine stay open; missed ones are locked – unless you beg the elves three times in the chat ("Bitte öffnet die alten Türchen!")
- talk.js: `outsideReply` lets other parts of the card answer a chat message

### Advent - 2026-12-01
- Advent wreath on top of the card: one more candle burns on each Advent Sunday, all four from the 4th Advent until Dec 26
- A golden star comes a little closer every day and stands above the wreath on Dec 24 (until Jan 6)
- `?date=YYYY-MM-DD` to see any day of the season

### Backgrounds - 2026-12-01
- Three new backgrounds in the same style (gpt-image-2 with the old picture as style reference): VR headset and eye-tracker, sticky notes and rating scale, CRT monitor and laptop tent; each visit shows one of the four at random, `?bg=1`…`4` picks one

### Philipp - 2026-12-01
- Philipp's real profile from his answers (football coaches and technology, GLAM data, VR, Unreal/Unity, NicNacs, HSV, Call of Duty on YouTube); new lines and pair dialogues; his roles (`flood`, `vis`) stay
- His wish as a scene: he and Marvin turn into a ladybug, fly to Maged, who hands out baseball bats; extreme Quidditch, and on every point DJ Lilian plays the spinning cat (OIIA OIIA) while the team cheers on a stand; when someone congratulates early, Philipp: "Abwarten, es ist schließlich immer noch mein HSV!"
- New tags `ladybug` (Philipp, Marvin), `bats` (Maged), `dj` (Lilian); existing tags unchanged

### Shouts and shaders - 2026-12-01
- André calls the mushroom quiz in a bold bubble (`elf.shout()`, `.bubble--shout`), so visitors see it's their turn
- On devices without WebGPU or `shader-f16` Toni says once, when the chat opens: "Oha, kein 16-Bit-Shader – dann bleiben wir etwas dümmer!"
- AI size button "Klein" is now labelled "klein-hciuse", the name of our fine-tuned model
- "Mittel" is our fine-tuned Qwen2.5 3B too ("mittel-hciuse"; Qwen Research License, non-commercial)

### Editing tools - 2026-11-30
- `tools/team-answers.html`: everyone's questionnaire answers from team.js by person or by question, gap overview, pasted answers → `facts` block; "+" per person and question adds answers in one language (translation later), a pasted questionnaire of a team member is taken over in one click; saved to `team-extra.js`, merged at load (`applyTeamExtras()` in team.js)
- `tools/dialogue-editor.html`: all chat replies, AI topics, suggestions, pair dialogues and word lists side by side in German and English; "+" adds new ones in one language, the translation can follow; saved to `dialogues-extra.js`, which the card merges at load (`applyDialogueExtras()` in dialogues.js; a line without its translation is left out in that language)

### Oyster mushroom - 2026-12-01
- A while after the quiz chalkboard appears, an oyster mushroom grows out of its frame; André walks over: "Oh, ein Austernseitling. Eigentlich der beste Winterpilz!" (new drawing `assets/images/mushrooms/austernseitling.svg`)
- Chalkboard: rank and name on the left, points right-aligned; André wipes and rewrites only what changed (just the points if only they changed, a whole line if rank or name changed)

### Mushroom quiz - 2026-11-30
- Flood drill: the elf who misses the warning wears drawn headphones (`elf.setHeadphones()`, `.elf__phones`) instead of holding 🎧, and after the rescue takes them off and owns up (shared line `headphones`); rescued elves (task `rescued`) are `protected`, so a gift race no longer cuts their thanks short
- Leonard's game lines: Balatro and Factorio stay, new ones from Mario Kart, Zelda: Breath of the Wild, Subnautica, Dave the Diver, The Planet Crafter, Portal, Hades and Stardew Valley
- Envelope page: small viewing tip under "Zum Öffnen tippen" (`ui.envelopeNote`, de/en), fades out when the card opens
- AI in Firefox: not offered there any more (its WebGPU allows 9 storage buffers per shader stage, WebLLM needs 10); a failed AI start now names its reason in the console
- AI chat: an elf no longer says lines for other people ("Klar! Maged: Ich auch.") and no longer just repeats what someone said; the prompt asks for that too
- Quiz chalkboard at the left (wide screens): André writes the top three after each round, waits out the flood drill
- André's easter-egg quiz: "Wer zeigt mir den Pfifferling?" – elves race to the named mushroom, the visitor can click it first and lands on André's top three (name from the link or "Du"); also starts when the visitor has planted three mushrooms; admin button "Pilzquiz"

### Performance and mushrooms - 2026-11-30
- The intro overlay is really removed after opening (`.intro[hidden]`): its invisible full-screen blur was redrawn every frame (about 7 % of the browser's work, 11 % on the graphics side)
- AI pacing on slow devices: elf chatter rests after slow replies, visitor answers never wait, status tip to switch to the small model; shorter prompts (two example lines, four history messages); large model only with `shader-f16`
- Frame-rate watchdog with two lighter levels (`body.is-lite`, less snow, village at half rate); `?quality=high` to compare
- André finds 13 mushroom species (Pilzmap drawings) and names them in Latin; only the fly agaric is called poisonous; admin button "Pilzfund"

### Admin and Antonia - 2026-11-27
- Admin panel: buttons stay inside it; it scrolls and ends above the chat button
- Typing `iddqd` in the chat switches admin mode on and off (Maged: "Watch out, we got a badass over here!")
- AI-written lines are only tinted in admin mode
- Antonia's photo, facts and lines from her answers; `trick: "handstand"` in team.js
- New member Soumya (visiting professor, SEMinR, creative work with AI): photo, facts, lines, a `teacher` quiz (open science, AI methods, SEM, creativity) and a pair dialogue with everyone
- Mood faces: photo folders per person (`faces/andre/`), mood tabs in the face cropper, `elf.feel()` reactions on the card (happy, sad, concerned); André's neutral photo is his everyday face; admin button "Gefühle"
- Talking heads: mouth lines in the face cropper; the top of the head flaps open while an elf talks; the cropper's elf preview cycles through the person's moods (mood animation, then talking) or four animations
- AI replies: a leading own-name label ("André: …") is dropped from the bubble (talk.js `dropOwnName`)
- New HCIUSE logo (`assets/logo/HCIUSE.svg`)
- URL generator: DE/EN switch for its own interface (browser language first, remembered, `?ui=en`); separate from the card language

### Mouse play, round 2 - 2026-11-27
- Double-click the sky for a shooting star with wishes; shake the mouse for a snowstorm (elves hold their hats)
- Draw a path on the snow and a polonaise follows it (depth too)
- Mistletoe above two elves standing close: blush and high five
- Sleepers snore louder under the mouse and wake up grumpily when clicked

### Mouse play - 2026-11-27
- Acrobatics (somersault, cartwheel, handstand, head spin) and a pyramid of three elves; admin triggers for each
- `play.js`: drop presents and treats from the sky, laser pointer, elves chasing a resting cursor
- Quote scene: Maged's memes, André's mushroom facts, Leonard's game lines

### Christmas 2026 Edition - 2026-11-26
- Envelope intro addressed to the recipient; opening it starts the music
- Elf village: generator-based behaviours (wander, dance, nap, chat, high five, tag, snowball fights with retaliation, snowman building, conga line), drag & throw physics with bowling, Santa's sleigh with gift races
- Snow lands on the elves' hats and piles up until they shake it off
- Canvas snow in two layers with pointer-driven wind and touch support
- German/English texts in `config.js`, date-aware countdown, `{nextYear}` placeholder
- Team personalities in `team.js` and scenes in `scenes.js`: RWTH talk and Aachen agreement, Streuselbrötchen break, SAR search with AI highlighting, masks after sneezes, rumour spreading and debunking, bake sale and helping, IT-security lecture, model calibration, flood drill with dashboard
- New members Antonia (initial placeholder until her photo arrives) and Philipp
- Pair dialogues for every pair of team members, USB-stick and fly-agaric jokes, birds/drones/shooting stars, NH90 rescue during the flood drill
- Rising speech bubbles that make room for each other; admin mode (`?admin`) to trigger scenes
- Template dialogues from per-person facts (`dialogues.js`); water rescue by DGzRS boat (called via 124 124) or NH90 of MFG 5
- URL generator: batch links per recipient, language choice, live preview, base64url links (old links still decode)
- Images optimised (~15 MB → ~0.4 MB), Open Graph tags for link previews

### Added GitHub Actions Deployment - 2025-11-19
- Created GitHub Actions workflow for automatic deployment to GitHub Pages
- Deploys on every push to main branch
- Manual trigger option available from Actions tab
- Zero configuration needed - just enable GitHub Actions in Pages settings
- Updated documentation with deployment instructions

### Added Dancing Elves Feature - 2025-11-19
- Added dancing Christmas elves that display face photos
- Elves move around the screen with various animations
- Includes hat wiggling, body bouncing, and leg kicking animations
- CSS-only elf design (no external images needed)
- Face photos loaded from assets/images/faces/ folder
- Configurable via FACE_IMAGES array in index.html
- Mobile responsive elf sizing
- Updated documentation with setup instructions

### Updated with Actual Scope - 2025-11-19
- Updated to reflect static HTML Christmas card project
- Simplified to match no-build, no-dependencies approach
- Added specific instructions for customizing background and audio
- Included deployment options for static sites
- Added troubleshooting for common static site issues

### Template Created - 2025-11-19
- Initial CLAUDE.md structure
- Comprehensive guidelines for AI assistants
- Development workflow documentation
- Code conventions and best practices

---

## Questions or Suggestions?

If you notice this documentation is out of date or have suggestions for improvement:
1. Open an issue with the `documentation` label
2. Submit a PR with proposed changes
3. Discuss in team channels

**Remember:** This file should evolve with the project. Keep it updated!
