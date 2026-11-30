/**
 * Dialogue templates for any two elves, filled with the `facts` of the two
 * people from team.js. They add to the hand-written `pairs` dialogues.
 *
 * A template is a list of lines "A: text" or "B: text" (A starts, B answers);
 * "A[{A.prop}]: …" makes the speaker hold their prop while saying it.
 *
 *   {A} / {B}          the person's name
 *   {A.topic}          one of A's facts (picked at random; the same pick is
 *                      reused if the field appears again in the dialogue)
 *   {A.hobby^}         … with a capital first letter
 *   {#impressed}       a random entry from `grammar` (entries may use {…} too)
 *
 * A template is only used for a pair if both people have every fact it
 * needs, so new templates switch on as soon as the team fills in more facts.
 * The fields and how to phrase them are described at the top of team.js.
 */
const CARD_DIALOGUES = {
  de: {
    templates: [
      ["A: {#greet} Erklär mir mal {B.topic} – in einem Satz!", "B[{B.prop}]: {B.pitch}", "A: {#impressed}"],
      ["A: {B}, könnte man {A.topic} auch mit {B.method} untersuchen?", "B: {#maybe}", "A: {#paperIdea}"],
      ["A: {A.topic^} trifft {B.topic} – wär das nicht ein Projekt für uns?", "B: {#coop}", "A: {#paperIdea}"],
      ["A[{A.prop}]: Ich hab ein neues Paper über {A.topic}!", "B: Schon eingereicht?", "A: {#submitState}"],
      ["A: Was nervt dich gerade am meisten, {B}?", "B: {B.problem}", "A: Bei mir: {A.problem} Glühwein? 🍷"],
      ["A: {B}, arbeitest du eigentlich auch mit {A.method}?", "B: Nee, eher mit {B.method}. Aber erzähl mal!", "A: {#explainStart}"],
      ["B: {A}, meine Oma fragt, was du eigentlich machst.", "A[{A.prop}]: {A.pitch}", "B: {#grandma}"],
      ["A: Mein Vorsatz fürs neue Jahr: mehr Zeit für {A.topic}.", "B: Meiner: mehr Zeit für {B.topic} – und weniger Mails. 📧", "A: {#cheers}"],
      ["A: Speed-Networking! Zehn Sekunden, {B} – los!", "B[{B.prop}]: {B.pitch}", "A: {#impressed}"],
      ["A: {B}, was würdest du mit unbegrenzt Rechenzeit machen?", "B[{B.prop}]: Endlich {B.topic} richtig erforschen!", "A: {#dreamCompute}"],
      ["A: {B}, wenn {B.topic} ein Weihnachtsgeschenk wäre – was wäre drin?", "B: {#giftInside}", "A: {#wowShort}"],
      ["A: {B}, ich hab dir {B.food} mitgebracht! 🎁", "B: Woher weißt du, dass ich {B.food} liebe?", "A: {#howIKnow}"],
      ["A: Tausche {A.food} gegen {B.food}?", "B: {#deal}"],
      ["A: Was machst du über die Feiertage, {B}?", "B: {B.hobby^}. Und du?", "A: {A.hobby^} – und vielleicht ein bisschen Forschung. 🙈"],
      ["A: Fun Fact über mich: {A.funFact}", "B: {#wow} Fun Fact über mich: {B.funFact}", "A: {#wowShort}"],
      ["A: Wenn ich nicht in der Forschung wäre, würde ich {A.dreamJob}.", "B: {#wowShort} Ich würde {B.dreamJob}.", "A: Dann gründen wir zusammen ein Start-up! 🚀"],
      ["A: Was wünschst du dir zu Weihnachten, {B}?", "B: {B.xmasWish}", "A: {#wishReply}"],
      ["A: {A.catchphrase}", "B: Das sagst du jedes Mal, {A}! 😄", "A: Weil's jedes Mal stimmt!"],
    ],
    grammar: {
      greet: ["Na, {B}?", "Hey {B}!", "{B}! Gut, dass ich dich sehe."],
      impressed: ["Wow. 😮", "Ich bin beeindruckt!", "Klingt nach Exzellenzcluster! ✨", "Das muss ich erst mal sacken lassen. 🤯"],
      maybe: ["Klar – mit genug Kaffee! ☕", "Nur mit Drittmitteln. 💶", "Wenn jemand den Antrag schreibt …", "Theoretisch ja. Praktisch: Deadline. 🙈"],
      paperIdea: ["Das wird ein Paper! 📝", "Ich mach schon mal ein Overleaf-Projekt auf. 📝", "Wir schreiben's nach Weihnachten. 🎄", "Workshop-Paper? Workshop-Paper! 🙌"],
      coop: ["Unbedingt! 🤝", "Nur wenn's Kekse gibt. 🍪", "Ich schreib schon mal den Antrag!", "Erst nach den Feiertagen. 🎄"],
      submitState: ["Reviewer 2 … 😭", "Desk Reject. 🙃 Nächste Konferenz!", "Accepted! 🎉", "Noch nicht. Aber bald! (Seit März.) 🙈"],
      explainStart: ["Hast du fünf Stunden Zeit? 😄", "Ich schick dir meine Folien. 📎", "Erst nach dem Glühwein. 🍷", "Kurz gesagt: Es ist kompliziert. 🤓"],
      grandma: ["Sie sagt: „Und davon kann man leben?“ 😄", "Sie strickt dir jetzt Socken. 🧦", "Sie ist sehr stolz auf dich! 💚"],
      cheers: ["Darauf einen Glühwein! 🍷", "Prost! 🥂", "Abgemacht! 🤝"],
      dreamCompute: ["Ich würde Kekse simulieren. 🍪", "Ich würde einfach schlafen. 😴", "Ich würde den perfekten Glühwein optimieren. 🍷"],
      giftInside: ["Ein Datensatz mit Schleife. 🎀", "Drei Hypothesen und ein Keks. 🍪", "Ein Codebook. Und Socken. 🧦", "Ein p-Wert unter 0,05. 🎁"],
      howIKnow: ["Gute Datenbasis. 📊", "Situation Awareness! 😎", "Steht in deinem Steckbrief. 🤫", "Gut geraten! 😄"],
      deal: ["Deal! 🤝", "Nur wenn du noch Kekse drauflegst. 🍪", "Verhandlungssache … 🤔"],
      wow: ["Echt jetzt? 😮", "Das wusste ich nicht!", "Krass!"],
      wowShort: ["Ha! 😄", "Großartig!", "Nicht schlecht!"],
      wishReply: ["Ich frag mal beim Weihnachtsmann nach. 🎅", "Das kriegen wir hin! 🎁", "Ich drück die Daumen! 🤞"],
    },
    /**
     * Chat with the recipient (talk.js). Each intent has a pattern (checked in
     * order), `replies` for the elf that answers first, `chorus` for the others
     * who chime in and a `mood` (animation) for everyone. `everyone: true` lets
     * every elf answer. {R} is the recipient's name (left out if unknown),
     * {name} the elf, {pitch} its research pitch, {topic} one of its topics,
     * {prop} its prop. `who` picks the first elf by tag; `act` triggers
     * something on the card.
     */
    chat: {
      everyone: "\\b(ihr|euch|alle|alles zusammen|leute|elfen)\\b",
      intents: [
        { pattern: "wer seid ihr|stellt euch vor|wer ist (alles )?da", everyone: true, mood: "wave", replies: ["Wir sind das HCIUSE-Team! 🎄"], chorus: ["Ich bin {name} – mein Thema: {topic} {prop}", "{name}! Mein Thema: {topic} {prop}"], chorusPlain: ["Ich bin {name}! 👋"] },
        { pattern: "wink", everyone: true, mood: "wave", replies: ["👋 Huhu, {R}!", "Wir winken zurück! 👋"], chorus: ["👋", "Huhu! 👋", "Hallo {R}! 👋", "🙋"] },
        { pattern: "spring|hüpf|hopp", everyone: true, mood: "jump", replies: ["Hopp! 🦘", "Na klar – hoch mit euch!"], chorus: ["Hui! 🦘", "Höher!", "Hopp, hopp!", "🤸"] },
        { pattern: "bankdr|hantel|training|fitness|gewicht|sport", who: "gym", act: "benchPress", mood: "cheer", replies: ["Training? Bin dabei! 🏋️"], chorus: ["💪", "Ich schau lieber zu. 😅", "Viel Erfolg! 🏋️"] },
        { pattern: "schneeball", act: "snowball", mood: "cheer", replies: ["Schneeballschlacht! ❄️ Achtung, {R}!", "Du hast es so gewollt! ❄️"], chorus: ["Na warte! ❄️", "Deckung! 😆", "Ich zuerst!"] },
        { pattern: "müde|schlafen|nickerchen|gähn|gute nacht", mood: "nap", replies: ["Gähn … 🥱 Gute Idee.", "Ein Nickerchen? Gern! 😴"], chorus: ["🥱", "Zzz …", "Nur fünf Minuten …"] },
        { pattern: "kalt|frier|eisig|brrr", who: "baker", prop: "☕", mood: "shiver", replies: ["Heißer Kakao für alle! ☕", "Hier, ein Kakao zum Aufwärmen, {R}! ☕"], chorus: ["Brrr! 🥶", "Danke für den Kakao! ☕", "Meine Ohren sind Eiszapfen! 🥶"] },
        { pattern: "forschung|forscht ihr|woran arbeitet ihr", everyone: true, props: true, mood: "talk", replies: ["Unsere Forschung? Hier kommt's! 🔬"], chorus: ["Mein Thema: {topic} {prop}", "Ich: {topic}! {prop}"], chorusPlain: ["Ich bin für die gute Laune zuständig! 😄"] },
        { pattern: "polonaise|conga", act: "conga", mood: "dance", replies: ["Polonaise! 🎶 Alle hinter mich!"], chorus: ["Ich bin dabei! 🎶", "Wartet auf mich!"] },
        { pattern: "schneemann", act: "snowman", mood: "cheer", replies: ["Wir bauen einen! ⛄"], chorus: ["⛄!", "Ich mach die Nase! 🥕"] },
        { pattern: "hochwasser|flut|überschwemm", who: "flood", act: "flood", mood: "talk", replies: ["Hochwasser? Dafür üben wir! 🌊"], chorus: ["Oh oh! 🌊", "Gummistiefel an! 🥾"] },
        { pattern: "seenot|rettung|vermisst", who: "sar", act: "sar", mood: "talk", replies: ["Seenotrettung? Mein Thema! Wir suchen gleich mal. 🔭"], chorus: ["🛟", "Spannend! 🔭"] },
        { pattern: "drohne", act: "drone", mood: "wave", replies: ["Eine Drohne? Ich ruf eine! 🚁"], chorus: ["Da! 🚁", "Lächeln! 📸"] },
        { pattern: "sternschnuppe", act: "star", mood: "wave", replies: ["Guck hoch – gleich kommt eine! 🌠"], chorus: ["✨", "Schnell wünschen! 🌠"] },
        { pattern: "vögel|vogel", act: "birds", mood: "wave", replies: ["Vögel? Da kommen welche! 🐦"], chorus: ["🐦", "Piep! 🐦"] },
        { pattern: "pilz", who: "prof", act: "mushroom", mood: "talk", replies: ["Pilze? Die muss man melden! 🍄"], chorus: ["🍄", "Erst sicher bestimmen!"] },
        { pattern: "usb", act: "usb", mood: "talk", replies: ["USB-Stick? Oh oh … 🔐"], chorus: ["Nicht einstecken! 🔐"] },
        { pattern: "hatschi|niesen|maske|erkält", who: "epidemic", act: "sneeze", mood: "talk", replies: ["Gesundheit! 😷 Ich hab Masken dabei."], chorus: ["Gesundheit!", "😷"] },
        { pattern: "gerücht|fake news|desinformation", who: "disinfo", act: "rumour", mood: "talk", replies: ["Gerüchte? Da pass ich auf! 🧐"], chorus: ["Quelle? 🧐", "Erst prüfen! ✅"] },
        { pattern: "vorlesung|unterricht|lernen", who: "teacher", act: "lecture", mood: "talk", replies: ["Vorlesung? Gern! Alle hinsetzen! 🧑‍🏫"], chorus: ["Ich setz mich nach vorn! 🙋", "Gibt's eine Klausur? 😬"] },
        { pattern: "rwth|aachen", who: "prof", mood: "cheer", replies: ["{rwth}"], chorus: [] },
        { pattern: "streusel", who: "aachen", mood: "cheer", replies: ["Ein Kulturgut aus Aachen! 🥯", "Das Beste, was Aachen je gebacken hat! 🥯"], chorus: ["Streuselbrötchen! 😍", "Ich will eins! 🥯", "Was ist das? 🤔"] },
        { pattern: "keks|plätzchen|kuchen|backen", who: "baker", mood: "cheer", replies: ["Kekse? Ich hab immer welche! 🍪", "Frisch gebacken – greif zu, {R}! 🍪"], chorus: ["Ich will auch einen! 🍪", "Oh ja! 😋", "Mit Schokolade? 🍫"] },
        { pattern: "weihnachtsmann|nikolaus|schlitten|rentier", act: "sleigh", mood: "wave", replies: ["Ich ruf ihn mal! 🎅", "Guck nach oben, {R}! 🎅"], chorus: ["Da oben! 🎅", "Ho ho ho!", "Er kommt! ✨"] },
        { pattern: "geschenk", act: "gift", mood: "cheer", replies: ["Ein Geschenk? Hier, fang! 🎁", "Für dich, {R}! 🎁"], chorus: ["Ooh! 🎁", "Was ist drin? 👀"] },
        { pattern: "schnee|schnei", act: "snow", mood: "shiver", replies: ["Schnee! ❄️ Der landet immer auf meinem Hut.", "Mehr Schnee? Kommt sofort! ❄️"], chorus: ["Brrr! 🥶", "❄️❄️❄️", "Ich liebe Schnee!"] },
        { pattern: "musik|lied|tanz", act: "dance", everyone: true, mood: "dance", replies: ["Musik ab! 🎶", "Tanzen? Immer! 💃"], chorus: ["🎶", "Party! 🎉", "💃", "🕺"] },
        { pattern: "frohe|fröhliche|schöne (feiertage|weihnacht)|weihnachten|guten rutsch|neues jahr", mood: "cheer", replies: ["Dir auch frohe Weihnachten, {R}! 🎄", "Danke, dir auch, {R}! Und einen guten Rutsch! 🎆"], chorus: ["Frohe Weihnachten! 🎄", "Dir auch! 🎅", "Guten Rutsch! 🎆", "Schöne Feiertage! ✨"] },
        { pattern: "danke", mood: "cheer", replies: ["Gern geschehen! 💚", "Immer gern, {R}! 😊"], chorus: ["❤️", "Gern! 😊", "Für dich doch immer!"] },
        { pattern: "wie geht|alles gut|wie läuft", mood: "cheer", replies: ["Kalt, aber glücklich! ❄️😊", "Super – gleich gibt's Kekse! 🍪", "Gut! Mein Hut ist nur etwas schwer vom Schnee."], chorus: ["Gut! 😊", "Kalt! 🥶", "Hungrig! 🍪", "Weihnachtlich! 🎄"] },
        { pattern: "wer bist|wie heißt", mood: "wave", replies: ["Ich bin {name} aus dem HCIUSE-Team! 🎄", "{name}! Elf und Forscher:in in Teilzeit. 😄"], chorus: ["Und ich bin {name}! 👋"] },
        { pattern: "was machst|forsch|arbeitest|beruf|job|thema", mood: "talk", replies: ["{pitch}"], chorus: ["Und ich: {topic}! {prop}", "Spannend, oder? 🤓"], chorusPlain: ["Spannend, oder? 🤓"] },
        { pattern: "witz|lustig", mood: "cheer", replies: ["Was trinken Elfen nach Feierabend? Elf-Uhr-Tee! ☕", "Warum ist der Schneemann so entspannt? Er hat die Ruhe weg – und den Kopf voller Pulverschnee. ❄️"], chorus: ["Haha! 😂", "🤣", "Der war gut!", "… 😐", "Den kenn ich schon!"] },
        { pattern: "erzähl (mal )?mehr|mehr davon|und weiter|erzähl (mal )?was", mood: "talk", replies: ["{musing}"], chorus: ["Oh ja, erzähl! 👂", "Spannend! 🤓", "Das wusste ich noch gar nicht!"] },
        { pattern: "lieb|süß|toll|super|cool|schön", mood: "cheer", replies: ["Aww! 🥰", "Du bist auch toll, {R}! 💚"], chorus: ["🥰", "Aww! ❤️", "Wir mögen dich auch! 💚"] },
        { pattern: "^(hallo|hi|hey|moin|servus|huhu|grüß|guten (tag|morgen|abend))", mood: "wave", replies: ["Hallo {R}! 👋", "Hey {R}! Schön, dass du da bist! ✨", "Moin {R}! ❄️"], chorus: ["Hi! 👋", "Hallo {R}! 😊", "Moin! ❄️", "Huhu! 👋", "Servus! 🎄"] },
        { pattern: "\\?$", mood: "talk", replies: ["Gute Frage! Frag mich nach Weihnachten nochmal. 🎄", "Hmm … 🤔 Das muss ich erst mit dem Team besprechen."], chorus: ["🤔", "Gute Frage!", "Weiß ich auch nicht! 😅"] },
      ],
      fallback: ["Hihi! 😄", "Das erzähl ich gleich den anderen!", "{R}, du bist lustig! 😄", "Hm? Ich hatte Schnee im Ohr. ❄️"],
      fallbackChorus: ["😄", "Hihi!", "👀", "Echt?"],
      /** Suggestions above the text field: `start` first, then `followUp` (for the elf that just answered) and new ones from `pool`. */
      suggestions: {
        start: ["Wer seid ihr?"],
        followUp: ["{name}, erzähl mehr!", "{name}, was machst du eigentlich?"],
        pool: [
          "{name}, was machst du eigentlich?",
          "Wie geht's euch?",
          "Erzählt mir einen Witz!",
          "Spielt Musik!",
          "Lasst es schneien!",
          "Wo ist der Weihnachtsmann?",
          "Gibt es Kekse?",
          "Habt ihr ein Geschenk für mich?",
          "Was ist ein Streuselbrötchen?",
          "Was ist so toll an der RWTH?",
          "{name}, wer bist du?",
          "Frohe Weihnachten!",
          "Winkt mal!",
          "Könnt ihr springen?",
          "Schneeballschlacht!",
          "Seid ihr müde?",
          "Mir ist kalt!",
          "Woran forscht ihr?",
          "Polonaise!",
          "Baut einen Schneemann!",
          "Was ist mit dem Hochwasser?",
          "Ich hab einen USB-Stick gefunden!",
        ],
      },
      rude: ["Hoppla! Lass uns lieber über Kekse reden. 🍪"],
      // Hidden: only with the AI on, an elf now and then brings one of these up with a neighbour
      aiTopics: [
        "BMBF heißt jetzt BMFTR",
        "sifo macht Spaß",
        "Mut zum Hauptsatz!",
        "Moin",
        "Oha!",
        "KI-Rechenzentrum kommt bald",
        "Flughafen Lübeck für Konferenzreisen",
        "Marzipan oder Printen",
        "Vibe-Coding im Studium",
      ],
    },
  },
  en: {
    templates: [
      ["A: {#greet} Explain {B.topic} to me – in one sentence!", "B[{B.prop}]: {B.pitch}", "A: {#impressed}"],
      ["A: {B}, could we study {A.topic} with {B.method} too?", "B: {#maybe}", "A: {#paperIdea}"],
      ["A: {A.topic^} meets {B.topic} – wouldn't that be a project for us?", "B: {#coop}", "A: {#paperIdea}"],
      ["A[{A.prop}]: I've got a new paper on {A.topic}!", "B: Submitted yet?", "A: {#submitState}"],
      ["A: What's bugging you most right now, {B}?", "B: {B.problem}", "A: Mine: {A.problem} Mulled wine? 🍷"],
      ["A: {B}, do you work with {A.method} too?", "B: Nah, more with {B.method}. But tell me!", "A: {#explainStart}"],
      ["B: {A}, my grandma asks what you actually do.", "A[{A.prop}]: {A.pitch}", "B: {#grandma}"],
      ["A: My New Year's resolution: more time for {A.topic}.", "B: Mine: more time for {B.topic} – and fewer e-mails. 📧", "A: {#cheers}"],
      ["A: Speed networking! Ten seconds, {B} – go!", "B[{B.prop}]: {B.pitch}", "A: {#impressed}"],
      ["A: {B}, what would you do with unlimited compute?", "B[{B.prop}]: Finally research {B.topic} properly!", "A: {#dreamCompute}"],
      ["A: {B}, if {B.topic} were a Christmas present – what would be inside?", "B: {#giftInside}", "A: {#wowShort}"],
      ["A: {B}, I brought you {B.food}! 🎁", "B: How did you know I love {B.food}?", "A: {#howIKnow}"],
      ["A: Swap {A.food} for {B.food}?", "B: {#deal}"],
      ["A: What are you doing over the holidays, {B}?", "B: {B.hobby^}. You?", "A: {A.hobby^} – and maybe a little research. 🙈"],
      ["A: Fun fact about me: {A.funFact}", "B: {#wow} Fun fact about me: {B.funFact}", "A: {#wowShort}"],
      ["A: If I weren't in research, I'd {A.dreamJob}.", "B: {#wowShort} I'd {B.dreamJob}.", "A: Let's found a start-up together! 🚀"],
      ["A: What do you want for Christmas, {B}?", "B: {B.xmasWish}", "A: {#wishReply}"],
      ["A: {A.catchphrase}", "B: You say that every time, {A}! 😄", "A: Because it's true every time!"],
    ],
    grammar: {
      greet: ["Hey {B}!", "{B}! Good to see you.", "Oh, {B}!"],
      impressed: ["Wow. 😮", "I'm impressed!", "Sounds like a cluster of excellence! ✨", "Let me process that. 🤯"],
      maybe: ["Sure – with enough coffee! ☕", "Only with third-party funding. 💶", "If someone writes the proposal …", "In theory, yes. In practice: deadline. 🙈"],
      paperIdea: ["That's a paper! 📝", "I'll start an Overleaf project. 📝", "Let's write it after Christmas. 🎄", "Workshop paper? Workshop paper! 🙌"],
      coop: ["Absolutely! 🤝", "Only if there are cookies. 🍪", "I'll start on the proposal!", "After the holidays. 🎄"],
      submitState: ["Reviewer 2 … 😭", "Desk reject. 🙃 Next conference!", "Accepted! 🎉", "Not yet. But soon! (Since March.) 🙈"],
      explainStart: ["Got five hours? 😄", "I'll send you my slides. 📎", "After the mulled wine. 🍷", "In short: it's complicated. 🤓"],
      grandma: ["She says: “And you can make a living from that?” 😄", "She's knitting you socks now. 🧦", "She's very proud of you! 💚"],
      cheers: ["I'll drink to that! 🍷", "Cheers! 🥂", "Deal! 🤝"],
      dreamCompute: ["I'd simulate cookies. 🍪", "I'd just sleep. 😴", "I'd optimise the perfect mulled wine. 🍷"],
      giftInside: ["A dataset with a bow. 🎀", "Three hypotheses and a cookie. 🍪", "A codebook. And socks. 🧦", "A p-value below .05. 🎁"],
      howIKnow: ["Good data. 📊", "Situation awareness! 😎", "It's in your profile. 🤫", "Lucky guess! 😄"],
      deal: ["Deal! 🤝", "Only if you add some cookies. 🍪", "Let's negotiate … 🤔"],
      wow: ["Really? 😮", "I didn't know that!", "Wow!"],
      wowShort: ["Ha! 😄", "Brilliant!", "Not bad!"],
      wishReply: ["I'll ask Santa. 🎅", "We can make that happen! 🎁", "Fingers crossed! 🤞"],
    },
    chat: {
      everyone: "\\b(you all|y'all|everyone|everybody|guys|elves|all of you)\\b",
      intents: [
        { pattern: "who are you all|introduce yourselves|who's there|who is there", everyone: true, mood: "wave", replies: ["We're the HCIUSE team! 🎄"], chorus: ["I'm {name} – my topic: {topic} {prop}", "{name}! My topic: {topic} {prop}"], chorusPlain: ["I'm {name}! 👋"] },
        { pattern: "wave", everyone: true, mood: "wave", replies: ["👋 Hi, {R}!", "We're waving back! 👋"], chorus: ["👋", "Hi! 👋", "Hello {R}! 👋", "🙋"] },
        { pattern: "\\bjump|\\bhop\\b|\\bhopping", everyone: true, mood: "jump", replies: ["Hop! 🦘", "Sure – up we go!"], chorus: ["Wheee! 🦘", "Higher!", "Hop, hop!", "🤸"] },
        { pattern: "bench|barbell|workout|gym|weights|training", who: "gym", act: "benchPress", mood: "cheer", replies: ["A workout? I'm in! 🏋️"], chorus: ["💪", "I'll just watch. 😅", "Good luck! 🏋️"] },
        { pattern: "snowball", act: "snowball", mood: "cheer", replies: ["Snowball fight! ❄️ Watch out, {R}!", "You asked for it! ❄️"], chorus: ["You'll see! ❄️", "Take cover! 😆", "Me first!"] },
        { pattern: "tired|sleep|nap|yawn|good night", mood: "nap", replies: ["Yawn … 🥱 Good idea.", "A nap? Yes please! 😴"], chorus: ["🥱", "Zzz …", "Just five minutes …"] },
        { pattern: "cold|freez|chilly|brrr", who: "baker", prop: "☕", mood: "shiver", replies: ["Hot cocoa for everyone! ☕", "Here, a cocoa to warm up, {R}! ☕"], chorus: ["Brrr! 🥶", "Thanks for the cocoa! ☕", "My ears are icicles! 🥶"] },
        { pattern: "your research|what do you research|what are you working on", everyone: true, props: true, mood: "talk", replies: ["Our research? Here it comes! 🔬"], chorus: ["My topic: {topic} {prop}", "Me: {topic}! {prop}"], chorusPlain: ["I'm in charge of good spirits! 😄"] },
        { pattern: "conga|polonaise", act: "conga", mood: "dance", replies: ["Conga line! 🎶 Everyone behind me!"], chorus: ["I'm in! 🎶", "Wait for me!"] },
        { pattern: "snowman", act: "snowman", mood: "cheer", replies: ["Let's build one! ⛄"], chorus: ["⛄!", "I'll do the nose! 🥕"] },
        { pattern: "flood", who: "flood", act: "flood", mood: "talk", replies: ["A flood? That's what we practise for! 🌊"], chorus: ["Uh-oh! 🌊", "Wellies on! 🥾"] },
        { pattern: "sea rescue|rescue|missing", who: "sar", act: "sar", mood: "talk", replies: ["Search and rescue? My topic! Let's search. 🔭"], chorus: ["🛟", "Exciting! 🔭"] },
        { pattern: "drone", act: "drone", mood: "wave", replies: ["A drone? I'll call one! 🚁"], chorus: ["There! 🚁", "Smile! 📸"] },
        { pattern: "shooting star", act: "star", mood: "wave", replies: ["Look up – one's coming! 🌠"], chorus: ["✨", "Quick, make a wish! 🌠"] },
        { pattern: "bird", act: "birds", mood: "wave", replies: ["Birds? Here they come! 🐦"], chorus: ["🐦", "Tweet! 🐦"] },
        { pattern: "mushroom", who: "prof", act: "mushroom", mood: "talk", replies: ["Mushrooms? They must be reported! 🍄"], chorus: ["🍄", "Identify it first!"] },
        { pattern: "usb", act: "usb", mood: "talk", replies: ["A USB stick? Uh-oh … 🔐"], chorus: ["Don't plug it in! 🔐"] },
        { pattern: "achoo|sneeze|mask|a cold", who: "epidemic", act: "sneeze", mood: "talk", replies: ["Bless you! 😷 I've got masks."], chorus: ["Bless you!", "😷"] },
        { pattern: "rumou?r|fake news|disinformation", who: "disinfo", act: "rumour", mood: "talk", replies: ["Rumours? I'll keep an eye on that! 🧐"], chorus: ["Source? 🧐", "Check first! ✅"] },
        { pattern: "lecture|\\bclass\\b|teach", who: "teacher", act: "lecture", mood: "talk", replies: ["A lecture? Sure! Everyone sit down! 🧑‍🏫"], chorus: ["I'll sit at the front! 🙋", "Is there an exam? 😬"] },
        { pattern: "rwth|aachen", who: "prof", mood: "cheer", replies: ["{rwth}"], chorus: [] },
        { pattern: "streusel", who: "aachen", mood: "cheer", replies: ["A cultural treasure from Aachen! 🥯", "The best thing Aachen ever baked! 🥯"], chorus: ["Streuselbrötchen! 😍", "I want one! 🥯", "What's that? 🤔"] },
        { pattern: "cookie|biscuit|cake|bak(e|ing)", who: "baker", mood: "cheer", replies: ["Cookies? I always have some! 🍪", "Freshly baked – help yourself, {R}! 🍪"], chorus: ["I want one too! 🍪", "Oh yes! 😋", "With chocolate? 🍫"] },
        { pattern: "santa|sleigh|reindeer", act: "sleigh", mood: "wave", replies: ["I'll give him a call! 🎅", "Look up, {R}! 🎅"], chorus: ["Up there! 🎅", "Ho ho ho!", "He's coming! ✨"] },
        { pattern: "present|gift", act: "gift", mood: "cheer", replies: ["A present? Here, catch! 🎁", "For you, {R}! 🎁"], chorus: ["Ooh! 🎁", "What's inside? 👀"] },
        { pattern: "snow", act: "snow", mood: "shiver", replies: ["Snow! ❄️ It always lands on my hat.", "More snow? Coming right up! ❄️"], chorus: ["Brrr! 🥶", "❄️❄️❄️", "I love snow!"] },
        { pattern: "music|song|danc", act: "dance", everyone: true, mood: "dance", replies: ["Music on! 🎶", "Dancing? Always! 💃"], chorus: ["🎶", "Party! 🎉", "💃", "🕺"] },
        { pattern: "merry|christmas|happy (holidays|new year)", mood: "cheer", replies: ["Merry Christmas to you too, {R}! 🎄", "Thanks, you too, {R}! And a happy new year! 🎆"], chorus: ["Merry Christmas! 🎄", "You too! 🎅", "Happy new year! 🎆", "Happy holidays! ✨"] },
        { pattern: "thank", mood: "cheer", replies: ["You're welcome! 💚", "Any time, {R}! 😊"], chorus: ["❤️", "Sure thing! 😊", "Always for you!"] },
        { pattern: "how are|how's it going|you ok", mood: "cheer", replies: ["Cold but happy! ❄️😊", "Great – cookies soon! 🍪", "Good! My hat is just a bit heavy with snow."], chorus: ["Good! 😊", "Cold! 🥶", "Hungry! 🍪", "Festive! 🎄"] },
        { pattern: "who are|your name", mood: "wave", replies: ["I'm {name} from the HCIUSE team! 🎄", "{name}! Elf and part-time researcher. 😄"], chorus: ["And I'm {name}! 👋"] },
        { pattern: "what do you do|research|work|job", mood: "talk", replies: ["{pitch}"], chorus: ["And me: {topic}! {prop}", "Exciting, right? 🤓"], chorusPlain: ["Exciting, right? 🤓"] },
        { pattern: "joke|funny", mood: "cheer", replies: ["What do elves learn at school? The elf-abet! 🔤", "Why was the snowman so relaxed? He was just chilling. ❄️"], chorus: ["Haha! 😂", "🤣", "Good one!", "… 😐", "Heard that one!"] },
        { pattern: "tell me more|more about|go on|and then", mood: "talk", replies: ["{musing}"], chorus: ["Oh yes, tell us! 👂", "Exciting! 🤓", "I didn't know that!"] },
        { pattern: "love|cute|great|cool|nice|sweet", mood: "cheer", replies: ["Aww! 🥰", "You're great too, {R}! 💚"], chorus: ["🥰", "Aww! ❤️", "We like you too! 💚"] },
        { pattern: "^(hello|hi|hey|good (morning|evening|afternoon)|howdy)", mood: "wave", replies: ["Hello {R}! 👋", "Hey {R}! Great to see you! ✨", "Hi {R}! ❄️"], chorus: ["Hi! 👋", "Hello {R}! 😊", "Hey! ❄️", "Howdy! 👋", "Hiya! 🎄"] },
        { pattern: "\\?$", mood: "talk", replies: ["Good question! Ask me again after Christmas. 🎄", "Hmm … 🤔 I'll have to discuss that with the team."], chorus: ["🤔", "Good question!", "No idea either! 😅"] },
      ],
      fallback: ["Hehe! 😄", "I'll tell the others right away!", "{R}, you're funny! 😄", "Hm? I had snow in my ear. ❄️"],
      fallbackChorus: ["😄", "Hehe!", "👀", "Really?"],
      suggestions: {
        start: ["Who are you all?"],
        followUp: ["{name}, tell me more!", "{name}, what do you do?"],
        pool: [
          "{name}, what do you do?",
          "How are you all?",
          "Tell me a joke!",
          "Play some music!",
          "Let it snow!",
          "Where's Santa?",
          "Are there cookies?",
          "Do you have a present for me?",
          "What's a Streuselbrötchen?",
          "What's so great about RWTH?",
          "{name}, who are you?",
          "Merry Christmas!",
          "Wave at me!",
          "Can you jump?",
          "Snowball fight!",
          "Are you tired?",
          "I'm cold!",
          "What are you working on?",
          "Conga line!",
          "Build a snowman!",
          "What about the flood?",
          "I found a USB stick!",
        ],
      },
      rude: ["Oops! Let's talk about cookies instead. 🍪"],
      // Hidden: only with the AI on, an elf now and then brings one of these up with a neighbour
      aiTopics: [
        "The BMBF is now called BMFTR",
        "Security research (sifo) is fun",
        "Dare to write main clauses! (Mut zum Hauptsatz)",
        "Moin (the northern German hello)",
        "Oha!",
        "The AI data centre is coming soon",
        "Lübeck airport for conference trips",
        "Lübeck marzipan or Aachen Printen",
        "Vibe coding at university",
      ],
    },
  },
};

/**
 * Adds the entries of dialogues-extra.js (written by tools/dialogue-editor.html) to
 * CARD_DIALOGUES. Each entry names where it goes (`to`) and carries its German and
 * English version; an empty language is still waiting for its translation and is left
 * out in that language. German and English lists line up item by item, so a chat rule
 * is found by its German `pattern` and the English rule at the same place gets the
 * English line.
 *
 *   to: "chat.aiTopics", "chat.fallback", "chat.suggestions.pool", "grammar.<key>" …
 *                         de/en: one line (a new grammar key starts a new list)
 *   to: "templates"       de/en: a dialogue, a list of "A: …" / "B: …" lines
 *   to: "chat.intents"    de/en: a new chat rule { pattern, mood, replies, chorus };
 *                         new rules are checked before the built-in ones
 *   to: "intent.replies" (or .chorus, .chorusPlain), intent: "<German pattern>"
 *                         de/en: one line for that rule (built-in or new)
 *
 * @param {Object} dialogues - CARD_DIALOGUES
 * @param {Array<Object>} extras - CARD_DIALOGUES_EXTRA
 */
const applyDialogueExtras = (dialogues, extras) => {
  const LANGS = ["de", "en"];
  const filled = (v) => (typeof v === "string" ? v.trim() !== "" : Array.isArray(v) ? v.length > 0 : !!v);
  const baseIntents = dialogues.de.chat.intents.slice();
  const fresh = new Map(); // German pattern → { de, en } new chat rules

  for (const e of extras) {
    if (e.to !== "chat.intents" || !filled(e.de?.pattern)) continue; // the German pattern is the rule's key
    const rule = {};
    for (const lang of LANGS) {
      const src = e[lang];
      rule[lang] = filled(src?.pattern) && filled(src.replies) ? { ...src, replies: [...(src.replies || [])], chorus: [...(src.chorus || [])] } : null;
    }
    fresh.set(e.de.pattern, rule);
  }

  const intentIn = (lang, pattern) => {
    const i = baseIntents.findIndex((x) => x.pattern === pattern);
    if (i >= 0) return dialogues[lang].chat.intents[i];
    return fresh.get(pattern)?.[lang] || null;
  };

  for (const e of extras) {
    if (e.to === "chat.intents") continue;
    for (const lang of LANGS) {
      const value = e[lang];
      if (!filled(value)) continue;
      let list;
      if (e.to.startsWith("intent.")) {
        const rule = intentIn(lang, e.intent);
        const key = e.to.slice("intent.".length);
        if (!rule) continue;
        list = rule[key] || (rule[key] = []);
      } else {
        const keys = e.to.split(".");
        const last = keys.pop();
        let node = dialogues[lang];
        for (const k of keys) node = node?.[k];
        if (!node) continue;
        list = node[last] || (node[last] = []);
      }
      if (Array.isArray(list)) list.push(typeof value === "string" ? value.trim() : value);
    }
  }

  const rules = [...fresh.values()];
  for (const lang of LANGS) {
    dialogues[lang].chat.intents.unshift(...rules.map((r) => r[lang]).filter(Boolean));
  }
};
