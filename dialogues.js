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
     * order) and replies; {R} is the recipient's name (left out if unknown),
     * {name} the elf's name, {pitch} the elf's one-sentence research pitch.
     * `who` picks a specific elf by tag; `act` triggers something on the card.
     */
    chat: {
      intents: [
        { pattern: "rwth|aachen", who: "prof", replies: ["{rwth}"] },
        { pattern: "keks|plätzchen|kuchen|backen", who: "baker", replies: ["Kekse? Ich hab immer welche! 🍪", "Frisch gebacken – greif zu, {R}! 🍪"] },
        { pattern: "weihnachtsmann|nikolaus|schlitten|rentier", act: "sleigh", replies: ["Ich ruf ihn mal! 🎅", "Guck nach oben, {R}! 🎅"] },
        { pattern: "geschenk", act: "gift", replies: ["Ein Geschenk? Hier, fang! 🎁", "Für dich, {R}! 🎁"] },
        { pattern: "schnee|schneit|kalt", act: "snow", replies: ["Schnee! ❄️ Der landet immer auf meinem Hut.", "Mehr Schnee? Kommt sofort! ❄️"] },
        { pattern: "musik|lied|tanz", act: "dance", replies: ["Musik ab! 🎶", "Tanzen? Immer! 💃"] },
        { pattern: "frohe|fröhliche|schöne (feiertage|weihnacht)|weihnachten|guten rutsch|neues jahr", replies: ["Dir auch frohe Weihnachten, {R}! 🎄", "Danke, dir auch, {R}! Und einen guten Rutsch! 🎆"] },
        { pattern: "danke", replies: ["Gern geschehen! 💚", "Immer gern, {R}! 😊"] },
        { pattern: "wie geht|alles gut|wie läuft", replies: ["Kalt, aber glücklich! ❄️😊", "Super – gleich gibt's Kekse! 🍪", "Gut! Mein Hut ist nur etwas schwer vom Schnee."] },
        { pattern: "wer bist|wie heißt|wer seid", replies: ["Ich bin {name} aus dem HCIUSE-Team! 🎄", "{name}! Elf und Forscher:in in Teilzeit. 😄"] },
        { pattern: "was machst|forsch|arbeitest|beruf|job|thema", replies: ["{pitch}"] },
        { pattern: "witz|lustig", replies: ["Was trinken Elfen nach Feierabend? Elf-Uhr-Tee! ☕", "Warum ist der Schneemann so entspannt? Er hat die Ruhe weg – und den Kopf voller Pulverschnee. ❄️"] },
        { pattern: "lieb|süß|toll|super|cool|schön", replies: ["Aww! 🥰", "Du bist auch toll, {R}! 💚"] },
        { pattern: "^(hallo|hi|hey|moin|servus|huhu|grüß|guten (tag|morgen|abend))", replies: ["Hallo {R}! 👋", "Hey {R}! Schön, dass du da bist! ✨", "Moin {R}! ❄️"] },
        { pattern: "\\?$", replies: ["Gute Frage! Frag mich nach Weihnachten nochmal. 🎄", "Hmm … 🤔 Das muss ich erst mit dem Team besprechen."] },
      ],
      fallback: ["Hihi! 😄", "Das erzähl ich gleich den anderen!", "{R}, du bist lustig! 😄", "Hm? Ich hatte Schnee im Ohr. ❄️"],
      rude: ["Hoppla! Lass uns lieber über Kekse reden. 🍪"],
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
      intents: [
        { pattern: "rwth|aachen", who: "prof", replies: ["{rwth}"] },
        { pattern: "cookie|biscuit|cake|bak(e|ing)", who: "baker", replies: ["Cookies? I always have some! 🍪", "Freshly baked – help yourself, {R}! 🍪"] },
        { pattern: "santa|sleigh|reindeer", act: "sleigh", replies: ["I'll give him a call! 🎅", "Look up, {R}! 🎅"] },
        { pattern: "present|gift", act: "gift", replies: ["A present? Here, catch! 🎁", "For you, {R}! 🎁"] },
        { pattern: "snow|cold", act: "snow", replies: ["Snow! ❄️ It always lands on my hat.", "More snow? Coming right up! ❄️"] },
        { pattern: "music|song|danc", act: "dance", replies: ["Music on! 🎶", "Dancing? Always! 💃"] },
        { pattern: "merry|christmas|happy (holidays|new year)", replies: ["Merry Christmas to you too, {R}! 🎄", "Thanks, you too, {R}! And a happy new year! 🎆"] },
        { pattern: "thank", replies: ["You're welcome! 💚", "Any time, {R}! 😊"] },
        { pattern: "how are|how's it going|you ok", replies: ["Cold but happy! ❄️😊", "Great – cookies soon! 🍪", "Good! My hat is just a bit heavy with snow."] },
        { pattern: "who are|your name", replies: ["I'm {name} from the HCIUSE team! 🎄", "{name}! Elf and part-time researcher. 😄"] },
        { pattern: "what do you do|research|work|job", replies: ["{pitch}"] },
        { pattern: "joke|funny", replies: ["What do elves learn at school? The elf-abet! 🔤", "Why was the snowman so relaxed? He was just chilling. ❄️"] },
        { pattern: "love|cute|great|cool|nice|sweet", replies: ["Aww! 🥰", "You're great too, {R}! 💚"] },
        { pattern: "^(hello|hi|hey|good (morning|evening|afternoon)|howdy)", replies: ["Hello {R}! 👋", "Hey {R}! Great to see you! ✨", "Hi {R}! ❄️"] },
        { pattern: "\\?$", replies: ["Good question! Ask me again after Christmas. 🎄", "Hmm … 🤔 I'll have to discuss that with the team."] },
      ],
      fallback: ["Hehe! 😄", "I'll tell the others right away!", "{R}, you're funny! 😄", "Hm? I had snow in my ear. ❄️"],
      rude: ["Oops! Let's talk about cookies instead. 🍪"],
    },
  },
};
