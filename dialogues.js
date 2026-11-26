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
  },
};
