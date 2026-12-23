# 🎄 HCIUSE Christmas Card

An interactive Christmas card from the HCIUSE team at the University of Lübeck.
Plain HTML, CSS and JavaScript: no build step and no dependencies. Open
`index.html`, or host the folder anywhere that serves static files.

## What the recipient sees

1. **An envelope** addressed to them ("Für Anna"). Opening it starts the music and lets the card fly out.
2. **The card.** It shows the greeting, a snow cap, and a date-aware line ("Noch 28 Tage bis Heiligabend", "Guten Rutsch ins Jahr 2027!", …).
3. **An elf village** at the bottom of the screen, with the team's faces on the elves. The elves:
   - wander, dance (more often while the music plays), nap and chat in emoji
   - high-five, play tag, dance in a conga line and build snowmen together
   - have snowball fights, and the elf that gets hit often throws back
   - collect snow on their hats while they stand around. Sleeping elves collect it faster. Once they are snowed in they shake it off with a "Brrr!"
   - can be **tapped** (they jump and say something), and **dragged and thrown** (they spin, bounce, knock over the elves they hit and land dizzy)
   - do acrobatics: somersaults, cartwheels, handstands, head spins and a pyramid of three (more often while the music plays)
   - have **personalities**: each team member's elf talks about their own work now and then, and they play short scenes together (see below)
4. **Santa's sleigh** flies past now and then. The elves run out to wave, and the present it drops starts a race. The winner gives it to the elf who lost. Clicking the sleigh drops another present.
5. **Snow** that follows the mouse or finger, plus wind that shifts with the pointer position.
6. **Mouse play** (`play.js`):
   - **click the sky** and something drops: a present or a treat (cookie, pretzel, Streuselbrötchen, chocolate, marzipan pig …). The nearest elves race for it; treats get eaten. At most three lie around at once.
   - **press and hold** on the empty scene: a red laser dot follows the pointer and up to four elves chase it like cats (also with a long press on touch screens)
   - **rest the mouse** low over the scene: one or two elves sneak up ("Psst …") and jump for the cursor
   - **double-click the sky**: a shooting star flies from there and two or three elves make a wish
   - **shake the mouse** fast: a snowstorm – the elves hold on to their hats and the snow blows off them
   - **drag along the snow**: you draw a dotted line, and a polonaise follows it (holding still on the snow still gives the laser)
   - **rest the mouse above two elves standing close**: a mistletoe appears, they blush and high-five
   - **hover over a sleeping elf** and it snores louder; click it and it wakes up grumpily (and sometimes goes straight back to sleep)

## The team's scenes

About once a minute one of these starts, cast from the tags in `team.js`:

- **RWTH:** André often mentions the RWTH, and the Aachen elves (André, Maged, Leonard, Lilian) agree with anything RWTH-related. Someone else may sigh. They also gather for a Streuselbrötchen break.
- **Search and rescue:** Marthe scans with binoculars while Toni's model puts a pulsing AI box around a "person in the snow" (usually a napping elf). Sometimes it is a false positive, and Marthe brings up automation bias and Parasuraman. Marthe also talks situation awareness when she throws snowballs.
- **Masks:** when someone sneezes, Lilian puts on a mask and asks the others to join, then reports the compliance rate. Leonard models the outbreak.
- **Rumour:** a rumour spreads from elf to elf (purple glow) until Marvin debunks it and Maged fact-checks it with his LLM.
- **Bake sale and help:** Maged bakes cookies for everyone and runs over to help elves that fell.
- **Lecture:** Toni quizzes a few students on IT security.
- **Model calibration:** Leonard has the others walk around randomly, then asks for 👍/👎 feedback.
- **Flood drill:** Antonia sounds the alarm, water rises on one side and everyone evacuates while Philipp's dashboard counts who is safe. A SAR elf fetches whoever is missing. It also starts when a snowman melts.
- **Water rescue:** sometimes someone misses the flood warning (headphones on, or napping) and ends up in the water. If Marthe and Toni are both on dry ground, Marthe tells Toni to call 124 124 (the DGzRS from a mobile phone). Either the DGzRS sends a rescue boat that takes the elf to dry ground, or the rescue coordination centre requests the NH90 of the Navy's MFG 5, which winches the elf to the assembly point.
- **USB stick:** an elf finds a USB stick in the snow and wants to see what's on it. Toni stops them just in time (otherwise the screen goes red).
- **Bench press:** Lilian now and then lies down on a bench and presses a barbell (also on request in the chat: "Training", "Bankdrücken").
- **Pair dialogues:** every pair of team members has its own short dialogue about their work (`pairs` in `team.js`), played now and then when those two meet for a chat.
- **Template dialogues:** on top of those, `dialogues.js` holds templates with gaps that are filled from each person's `facts` in `team.js` (topics, methods, a one-sentence pitch, pet peeves, favourite snacks, hobbies, …). Any two people with facts can talk, and a template switches on once both people have the facts it needs. More facts mean more, and more personal, dialogues.

Maged quotes memes now and then (holding his phone), André mushroom facts and Leonard game lines (Balatro, Factorio, Mario Kart, Zelda, Subnautica, Dave the Diver, The Planet Crafter, Portal, Hades, Stardew Valley).

Smaller things happen in between: birds, drones and shooting stars fly by (Toni's model sometimes boxes a drone, not always correctly), Toni's model sometimes "detects" Santa's sleigh, and André now and then finds a mushroom in the snow, says "Oh, ein Pilz – den muss ich melden!" and photographs it, naming the species with its Latin name ("Steinpilz, Boletus edulis. Gemeldet! ✅"), often with a fact about it. The 13 species are drawings from André's Pilzmap (`assets/images/mushrooms/`): the fly agaric turns up now and then, and only then someone says "Nicht essen!"; for the twelve edible ones someone reminds you to pick only what you know for sure. The mushroom slowly gets snowed in. Clicking the snowy floor plants a mushroom
there (André usually comes to report it), and elves that run over a mushroom
stumble.

A small easter egg: André's mushroom quiz. Every few minutes (or as soon as you
have planted five mushrooms of at least three kinds) he asks "Wer zeigt mir den
Pfifferling?" and a few elves race to the right one. A quiz is three rounds in a
row, each with another species. Click or tap the right
mushroom before they get there and the point is yours, under the name from your
link or as "Du"; a wrong one and André tells you what it is. After the third round
he reads out the top three. Scores are kept in the browser on your machine (localStorage), so they grow from visit to visit and the board is up as soon as the card opens; planted mushrooms: up to 12 on the snow; nobody picks or eats a
mushroom, and for the fly agaric André adds "Aber nur anschauen!". Admin button
"Pilzquiz".
On wide screens (900 px and more) a chalkboard appears at the left after the first
round, and after every round André walks over, wipes it and writes the top three.
During a flood drill the board stays in the water and he waits until it is over.
A while later an oyster mushroom grows out of the board's frame, and André walks
over: "Oh, ein Austernseitling. Eigentlich der beste Winterpilz!"

Over the board's slate the mouse pointer turns into a sponge. Rubbing over a line
(press and move; a finger works too) takes its chalk off, and a line rubbed out is
gone for good: that name's points are deleted, also from the saved scores. The elf
whose points they were complains ("Hey, meine Punkte! 😱"). When the visitor has put
the sponge down, an elf rewrites the ranks that are left; with the last visible line
gone the whole list is cleared and everybody starts from zero.

**The Advent calendar's corner.** About ten seconds after the card opens, an elf
walks under the folded corner, jumps up and dangles from it ("Hnnng … geht … nicht
… auf!"). A neighbour calls it off: "Hey, das ist der Adventskalender von Anna!
Loslassen!" (the name from the link; without one "… nicht dein Adventskalender!"),
and the elf lets go: "Na gut, Anna – dann klick du auf die Ecke!" Once per visit,
not after January 6, and only now and then once the visitor has opened the calendar
before. Admin button "Elf hängt am Adventskalender".

**Santa Claus.** On December 24, a few seconds after the card opens, André has "noch einen
Termin", vanishes in a puff of snow and is back as Santa Claus, with beard and red coat, for the
rest of the visit. The others have their suspicions; he denies everything and leaves a
present. Admin button "Weihnachtsmann-Kostüm an/aus (André)" on any other day.

**Christmas mode.** From December 24 to January 6 the village is a jazz band (on the
days after the 24th the call is "Es ist immer noch Weihnachtszeit!"). Half a minute after
the card opens, Leonard calls everyone together; an upright piano, a double bass
and a drum kit pop out of the snow. Leonard drums, two other elves take the piano
and the (plucked) bass, and everybody else is the choir, left and right of the band
(on phones some stand on a riser behind it). Leonard counts in, the music starts
again from the top and everyone sings "Jingle Bells" in time with it – although the
recording is instrumental. After the last chord they take a bow, and an encore
follows every few minutes. Elves that were pulled away walk back to their place,
and with the music switched off the band plays on silently until it is switched
on again. `?date=2026-12-24` shows it on any day, and so does the admin button
"Band". The beat and the lyric timing belong to `assets/audio/music.mp3` (`SONG`
in `scenes.js`): another recording needs new numbers there.

In the weeks before (November 1 to December 23) the elves drop a hint now and then:
one wonders "Ob hier an Heiligabend wohl etwas Besonderes passiert?", a neighbour
answers "Vielleicht eine Überraschung?". Admin button "Hinweis auf Heiligabend".

After January 6 (until the end of October) they look back instead: "War das schön an
Weihnachten!" – "Und unsere Band erst!" – "Nächstes Jahr wieder – nur noch 338 Tage!"
Admin button "Rückblick nach Weihnachten".

**Decorations.** Christmas trees with fairy lights, presents, lanterns, candy canes and
a signpost stand in the snow, behind the elves (`decor.js`). All of it can be clicked:

- A **tree** switches its lights to the next pattern: twinkling, running, blinking,
  rainbow, warm white. An elf nearby comments (and dances to the blinking). Eight
  clicks within four seconds blow the fuse: every tree goes dark until an elf has
  walked over and fixed it. While the band plays, all lights blink on its beat.
- A **present** only wiggles before December 24 ("Finger weg – erst an Heiligabend!").
  In Christmas mode it opens and something comes out – socks, a USB stick nobody
  wants to plug in, Streuselbrötchen. One present under the first tree carries the
  visitor's name from the link ("Für Anna", otherwise "Für dich").
- A **lantern** is blown out or lit again, a **candy cane** wobbles, and the
  **signpost** tells the way to the North Pole (4017 km from Lübeck) and to Aachen
  (465 km; both great-circle distances, computed) and counts the days to Christmas Eve.

The season changes them: in December the trees get fuller day by day (more baubles,
more presents) and now and then an elf hangs another bauble; in Christmas mode
everything hangs and the stars glow; after January 6 the presents are gone, the lights
are off until someone clicks, and the elves take the baubles down into a box, one at
a time. On phones there is room for one small tree and a lantern; next to the card
the trees are tall, below it they stay as low as the snow, so the card's folded
corner is never covered. Admin buttons: "Lichterketten: nächstes Muster", "Sicherung
raus", "Kugel aufhängen", "Kugel abhängen", "Baum bewundern". `?date=2026-12-26` and
`?date=2027-01-20` show the other two seasons.

Speech bubbles rise slowly and drift away when an elf finishes speaking, so they overlap less.

### Talking to the elves (experimental)

After opening the card, a 💬 button (bottom right) opens a text field. The elf
named in the message answers ("Hallo Marthe!"), otherwise the one you last
talked to or a free one. Answers come from rules in `dialogues.js` (`chat`):
greetings, "Was machst du?" (the person's research pitch), RWTH, cookies,
snow, music, Santa (launches the sleigh), presents (one drops from the sky),
jokes and more. This works everywhere and needs no download.

Several elves answer: everyone on screen turns to the chat box, the addressed
elf answers first (glowing, a step forward, darker bubble) and others chime in;
messages to everyone ("ihr", "alle", "Wer seid ihr?") get an answer from each
elf. Suggestion chips above the field start with "Wer seid ihr?" and then offer
follow-ups and new questions. Keywords set things off: winken, springen,
Schneeball (one hits your screen), müde, kalt (Maged brings cocoa), Forschung,
Polonaise, Schneemann, and the scenes (Hochwasser, Drohne, Sternschnuppe,
Vögel, Pilz, USB, Hatschi, Gerücht, Vorlesung, Seenotrettung).

On desktop browsers with WebGPU, a button "✨ KI-Elfen (experimentell)"
appears. The visitor picks a model: Chrome's built-in one (if there is one) or
a download via WebLLM from jsDelivr – small (Qwen2.5-1.5B, about 1 GB),
medium (Qwen2.5-3B, about 2 GB) or large (Qwen2.5-7B, about 4.5 GB; only
offered on GPUs with 1 GB storage buffers). The model runs on the device.
Afterwards the button reads "✨ KI: … · wechseln": the visitor can switch to
another size or switch the AI off, which frees the graphics memory.
With the AI on, elves now and then bring up a hidden topic with a neighbour
(`aiTopics` in `dialogues.js`, e.g. "BMBF heißt jetzt BMFTR"), and every line
the AI wrote gets a light yellow bubble. Each elf gets its own
personality prompt from `team.js`. Answers are cut to two sentences, filtered,
and replaced by a rule-based answer if anything goes wrong. Nothing leaves the
device. The code is in `talk.js`.

The model shares the graphics chip with the animation, so the card times every
reply. If replies take longer than 3.5 seconds (a slow computer), the elves
rest 1.5 times as long after each one before the next line of their own
conversations (they still answer each other, just later), and conversations
start half as often; questions from the visitor are always
answered at once. The status line then says so, with a tip to switch to the
small model if a bigger one is loaded.

### Slow computers

The card watches its own frame rate. If it stays under three quarters of the
screen's rate (45 fps on a 60 Hz screen; a 30 Hz screen or iOS low-power mode
counts as 30) for three seconds, it switches to lighter effects: first half the snow at normal
resolution and no soft shadows or decorative loops (`body.is-lite`), then
even less snow and the elves moving at half the frame rate. After 30 seconds
at full speed it tries the richer level again (at most twice). The elves keep
all their moves. `?quality=high` switches this off, e.g. to compare.

### Admin mode

Add `?admin` to the link (or `&admin` after `?msg=…`), or type `iddqd` in the chat (again to hide it), to get a small panel with a button for every scene (including both water rescues and both kinds of dialogue), the sky visitors and the sleigh, plus a switch to pause the automatic scenes. Sliders set how often the AI elves talk to each other (chance to start, chance to answer a reply, how much of it is kept each round, pause); they are remembered in the browser. If a button says no elf is free, wait for the running scene to finish. Lines written by the AI get a yellow tint only in admin mode.

With "reduced motion" turned on in the system settings, the snow is still, the
elves stand in a row and only answer when tapped.

## Sending personalised links

Open `url-generator.html` (locally or on the hosted site). The DE / EN switch
at the top changes the page's own language (it follows the browser at first and
is remembered; `?ui=en` forces English). It does not change the card.

1. Enter one name per line. Each name gets its own link, and the name appears on the envelope.
2. Pick the card's language (Deutsch / English).
3. Optionally change the texts. Only fields that differ from the defaults go into the link.
4. Optionally pick scenes that play first ("Szenen zuerst"), e.g. the SAR search and the SAREX
   for someone from search and rescue. They play in the order you click them, then the village goes on
   at random. The choice at the top applies to all cards; each recipient can have their own.
   The list of scenes is `favouriteScenes` in `config.js`.
5. Copy single links, or use "Copy all links" to copy all of them.

The text travels Base64-encoded in `?msg=…`, so an e-mail preview doesn't give
it away. It is encoded, not encrypted. Links made with last year's generator
still work.

## Changing things

Card texts are in **`config.js`**:

| What | Where |
| --- | --- |
| Default texts (German + English) | `messages` (`{nextYear}` becomes the coming year) |
| Interface texts (envelope, countdown, …) | `ui` |
| What elves say when tapped | `elfPhrases` |

The **team** is in **`team.js`**: one block per person with their photo, tags
(roles that cast them in scenes), a prop and their own lines in German and
English. The comment at the top of `team.js` lists the tags; `scenes.js` lists
which line keys each scene uses. Lines anyone can say are under `shared`.
Generic lines for snowball fights, chats and so on are in `LINES` at the top of
`elves.js`; a person's own version of any of those keys replaces it now and then.

**Cropping faces:** open `tools/face-cropper.html` in the browser, move and
resize the circle on each original photo, press "Speichern" and save the file
as `assets/images/faces/face-crops.js`. Then
`uv run --no-project python scripts/crop-faces.py` writes the 320×320 images to
`assets/images/faces/web/` (needs ImageMagick).

**Mood faces:** put photos of one person's expressions in a folder named like
their face file, e.g. `assets/images/faces/andre/neutral.jpg`, `happy.jpg`,
`sad.jpg`, `concerned.jpg`. `crop-faces.py` adds them to `face-crops.js` and
writes `web/andre/<mood>.jpg`; the face cropper shows one tab per mood for
fine-tuning. List the moods in `team.js` (`moods: ["neutral", "happy", …]`). The
elf then shows the matching face for a moment: happy when cheering or dancing,
sad when hit, concerned when grabbed, woken, dizzy, in the storm, the flood
drill or the rumour. A neutral photo becomes the everyday face. Admin button
"Gefühle" plays them all.

**Talking heads:** in the face cropper, "👄 Mundlinie setzen" puts a red line on
the photo; drag its ends onto the corners of the mouth (each mood has its own
line). While that elf talks, the top of its head, hat included, flaps open at
the line. Faces without a line don't flap. The cropper's elf preview plays
in turn ("▶ abwechselnd"): for someone with mood photos, each mood with its
animation and then talking with that face; for everyone else waving, talking,
dancing and cheering. Or pick one animation.

**Adding a face:** put a square photo (about 320×320 JPG, under 40 KB) in
`assets/images/faces/web/` and add a block for them to `members` in `team.js`
(without a photo, the elf shows their initial). To crop
a photo with ImageMagick:

```bash
magick photo.png -auto-orient -strip -background white -flatten \
  -resize '320x320^' -gravity north -extent 320x320 -quality 82 \
  assets/images/faces/web/name.jpg
```

**Background:** each visit shows one of four pictures at random
(`assets/images/background*.jpg`; the list is in the small script in the head of
`index.html`, `?bg=1`…`4` picks one; new files also go into `FILES` in
`scripts/deploy.sh`).

**Music, logo:** replace `assets/audio/music.mp3` or `assets/logo/HCIUSE.svg`. Colours are CSS
variables at the top of `styles.css`.

**Link preview image:** `assets/images/og-image.jpg` (1200×630). The address in
the `og:image` tag in `index.html` must be absolute. Change it if the card is
not served from `https://hciuse.github.io/xmas-card/`.

## Files

```text
index.html          Page structure (envelope, card, layers)
styles.css          All styling and elf animations
config.js           Card texts and tap phrases  ← edit this
team.js             Team: photos, personalities, facts, personal lines  ← and this
dialogues.js        Dialogue templates filled with the team's facts, chat replies
talk.js             Writing to the elves (rules + optional on-device AI)
card.js             Link parameters, envelope, music, countdown
snow.js             Canvas snowfall, pointer trail, snow landing on hats
elves.js            Elf village: behaviours, physics, sleigh, snowman, gifts
scenes.js           The team's scenes (RWTH, SAR, masks, rumours, flood drill, …)
decor.js            Decorations in the snow: trees with fairy lights, presents, lanterns, signpost
url-generator.html  Builds personalised links
assets/
  images/background*.jpg, og-image.jpg   Four backgrounds, one at random per visit
  images/faces/web/*.jpg   Optimised faces used by the card
  images/faces/*           Original photos (not loaded by the card)
  images/mushrooms/*.svg   Mushroom drawings from André's Pilzmap
  audio/music.mp3
  logo/HCIUSE.svg
```

## Hosting

`bash scripts/deploy.sh` uploads the card to the server in `.env.deploy`
(SFTP for SSH hosts such as Strato, FTP/FTPS otherwise) and checks that the new
version is online. `--check` tests the login, `--dry-run` lists the files.
In the uploaded page every script and stylesheet link carries the upload's version
(`styles.css?v=…`), so a browser never combines a new page with files it kept from
an earlier visit.
`--subdir=dev` uploads a copy to try out into `dev/` below the card (address
`<url>dev/`) and leaves the live card alone; the copy has no AI models of its own.
`--subdir=dev --remove` deletes that copy again (it asks first, or takes `--yes`).
`.env.deploy` holds the password and is never committed; the keys are listed
at the top of the script. In Claude Code, the `deploy-card` skill runs this.

Every push to `main` also deploys to GitHub Pages via
`.github/workflows/deploy.yml` (Settings → Pages → Source: GitHub Actions).

## Browser support

Current Chrome, Edge, Firefox and Safari on desktop and mobile. Browsers allow
audio only after a user action, which is why the music starts when the
envelope is opened.
