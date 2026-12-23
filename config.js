/**
 * Christmas card configuration.
 *
 * Everything you are likely to change each year lives here:
 * texts (German + English) and what the elves say when tapped.
 * The team (photos, personalities, personal lines) is in team.js.
 *
 * Placeholders: "{nextYear}" is replaced with the upcoming new year
 * (e.g. 2027 in December 2026, 2027 in January 2027).
 */
const CARD_CONFIG = {
  /** Language used when a link does not specify one. */
  defaultLang: "de",

  /** Default card texts per language. Links can override every field. */
  messages: {
    de: {
      title: "Frohe Weihnachten!",
      subtitle: "Erholsame Feiertage und ein glückliches Jahr {nextYear}.",
      message:
        "Wir hoffen, dass Eure Weihnachtszeit voller Wärme, Lachen und Freude ist, und wünschen Euch und Euren Lieben eine wundervolle Weihnachtszeit und ein glückliches, gesundes neues Jahr!",
      closing: "Herzliche Grüße,",
      signature: "Euer HCIUSE-Team",
    },
    en: {
      title: "Merry Christmas!",
      subtitle: "Restful holidays and a happy {nextYear}.",
      message:
        "We hope your holiday season is full of warmth, laughter and joy, and we wish you and your loved ones a wonderful Christmas and a happy, healthy new year!",
      closing: "Warm wishes,",
      signature: "The HCIUSE Team",
    },
  },

  /**
   * German card text per form of address, for url-generator.html (du / ihr / Sie).
   * "ihr" is the default in `messages.de`; links carry the others.
   */
  messageForms: {
    de: {
      du: {
        message:
          "Wir hoffen, dass Deine Weihnachtszeit voller Wärme, Lachen und Freude ist, und wünschen Dir und Deinen Lieben eine wundervolle Weihnachtszeit und ein glückliches, gesundes neues Jahr!",
        signature: "Dein HCIUSE-Team",
      },
      ihr: {
        message:
          "Wir hoffen, dass Eure Weihnachtszeit voller Wärme, Lachen und Freude ist, und wünschen Euch und Euren Lieben eine wundervolle Weihnachtszeit und ein glückliches, gesundes neues Jahr!",
        signature: "Euer HCIUSE-Team",
      },
      sie: {
        message:
          "Wir hoffen, dass Ihre Weihnachtszeit voller Wärme, Lachen und Freude ist, und wünschen Ihnen und Ihren Lieben eine wundervolle Weihnachtszeit und ein glückliches, gesundes neues Jahr!",
        signature: "Ihr HCIUSE-Team",
      },
    },
  },

  /** Interface texts per language. */
  ui: {
    de: {
      envelopeFor: "Für",
      envelopeDefault: "Weihnachtspost",
      envelopeHint: "Zum Öffnen tippen",
      envelopeNote: "Am schönsten am Computer\u00a0– in Chrome, Edge oder Safari.",
      envelopeLabel: "Weihnachtskarte öffnen",
      musicOn: "Musik einschalten",
      musicOff: "Musik ausschalten",
      elfHint: "Psst … tipp mich an!",
      elfLabel: "Elf {name} – antippen",
      footer: "Mit ❤️ gemacht an der Universität zu Lübeck",
      talk: {
        open: "Schreib den Elfen",
        close: "Schließen",
        placeholder: "z. B. „{s}“",
        suggestionsLabel: "Vorschläge",
        label: "Nachricht an die Elfen",
        send: "Senden",
        you: "Du",
        ai: "✨ KI-Elfen (experimentell)",
        aiSizesLabel: "KI-Modell",
        aiSizes: {
          builtin: { label: "Im Browser", note: "Nutzt das KI-Modell, das in deinem Browser eingebaut ist." },
          small: { label: "klein-hciuse · 1 GB", note: "Lädt ein kleines Sprachmodell, das wir für die Elfen trainiert haben (ca. 1 GB). Schnell, aber manchmal etwas wirr." },
          medium: { label: "mittel-hciuse · 2 GB", note: "Lädt ein mittleres Sprachmodell, das wir für die Elfen trainiert haben (ca. 2 GB). Klüger, braucht etwa 2,5 GB Grafikspeicher." },
          large: { label: "Groß · 4,5 GB", note: "Lädt ein großes Sprachmodell (ca. 4,5 GB). Am klügsten, aber langsamer – nur für starke Rechner mit 5+ GB Grafikspeicher." },
          off: { label: "Aus", note: "Schaltet die KI-Elfen aus und gibt den Speicher frei. Die Elfen antworten dann ohne KI." },
        },
        aiSwitch: "✨ KI: {model} · wechseln",
        aiOffConfirm: "Ausschalten",
        aiUnloading: "Altes Modell wird entladen …",
        aiOffDone: "KI-Elfen sind aus – die Elfen antworten trotzdem.",
        aiPrivate: "Alles bleibt auf deinem Gerät.",
        aiConfirm: "Ja, laden",
        aiLoading: "KI wird geladen … {p} %",
        aiReady: "✨ KI-Elfen sind wach! Frag sie etwas.",
        aiFailed: "Die KI ließ sich nicht starten – die Elfen antworten trotzdem.",
        aiSlow: "Die KI denkt auf diesem Rechner langsam – die Elfen plaudern darum etwas seltener.",
        aiSlowBig: "Die KI denkt auf diesem Rechner langsam. Tipp: Das kleine Modell läuft flüssiger.",
        thinking: "🤔 …",
        hint: "Psst … du kannst uns auch schreiben! 💬",
      },
      countdown: {
        days: "Noch {n} Tage bis Heiligabend",
        tomorrow: "Morgen ist Heiligabend!",
        eve: "Heute ist Heiligabend!",
        holidays: "Schöne Feiertage!",
        newYearsEve: "Guten Rutsch ins Jahr {nextYear}!",
        newYear: "Frohes neues Jahr {year}!",
      },
      advent: { one: "Adventskranz: Die erste Kerze brennt", many: "Adventskranz: {n} Kerzen brennen" },
      // Advent calendar on the back of the card (advent.js, doors in advent-doors.js)
      calendar: {
        flip: "Karte umdrehen: Adventskalender",
        back: "Zurück zur Karte",
        title: "Adventskalender",
        subtitle: "Jeden Tag ein Konzept aus der HCI-Forschung",
        door: "Türchen {d}",
        states: { open: "offen", today: "heute – zum Öffnen", unlocked: "zum Öffnen", locked: "verpasst", future: "noch zu" },
        date: "{d}. Dezember",
        today: "Heutiges Konzept:",
        concept: "Konzept:",
        opened: "Aufgemacht! Tipp auf das Bild für den Text.",
        future: "Noch zu! Dieses Türchen ist erst am {date} dran. 🗓️",
        locked: "Verpasst! 🔒 Die Elfen hüten die alten Türchen – vielleicht lassen sie sich im Chat überreden …",
        beg1: ["Die alten Türchen? Nö – nur das von heute! 📏", "Regeln sind Regeln: nur das heutige Türchen! 📏"],
        beg2: ["Hmm … du meinst das ernst, oder? 🤔", "Na ja … wenn du so lieb fragst … 🤔"],
        beg3: ["Na gut! 🔓 Die alten Türchen sind offen – dreh die Karte um!", "Okay, okay! 🔓 Alle alten Türchen sind auf. Psst, nicht weitersagen!"],
        begAgain: ["Die sind doch schon offen! Dreh die Karte um. 🎁"],
        begNone: ["Alte Türchen gibt's gerade keine – nur das von heute! 🎄"],
      },
    },
    en: {
      envelopeFor: "For",
      envelopeDefault: "Holiday mail",
      envelopeHint: "Tap to open",
      envelopeNote: "Best viewed on a computer in Chrome, Edge or Safari.",
      envelopeLabel: "Open the Christmas card",
      musicOn: "Turn music on",
      musicOff: "Turn music off",
      elfHint: "Psst … tap me!",
      elfLabel: "Elf {name} – tap me",
      footer: "Made with ❤️ at the University of Lübeck",
      talk: {
        open: "Talk to the elves",
        close: "Close",
        placeholder: "e.g. “{s}”",
        suggestionsLabel: "Suggestions",
        label: "Message to the elves",
        send: "Send",
        you: "You",
        ai: "✨ AI elves (experimental)",
        aiSizesLabel: "AI model",
        aiSizes: {
          builtin: { label: "In the browser", note: "Uses the AI model built into your browser." },
          small: { label: "klein-hciuse · 1 GB", note: "Downloads a small language model we trained for the elves (about 1 GB). Fast, but sometimes a bit muddled." },
          medium: { label: "mittel-hciuse · 2 GB", note: "Downloads a medium language model we trained for the elves (about 2 GB). Smarter, needs about 2.5 GB of graphics memory." },
          large: { label: "Large · 4.5 GB", note: "Downloads a large language model (about 4.5 GB). Smartest but slower – only for strong computers with 5+ GB of graphics memory." },
          off: { label: "Off", note: "Switches the AI elves off and frees the memory. The elves answer without AI then." },
        },
        aiSwitch: "✨ AI: {model} · switch",
        aiOffConfirm: "Switch off",
        aiUnloading: "Unloading the old model …",
        aiOffDone: "The AI elves are off – the elves still answer.",
        aiPrivate: "Everything stays on your device.",
        aiConfirm: "Yes, load it",
        aiLoading: "Loading the AI … {p} %",
        aiReady: "✨ The AI elves are awake! Ask them something.",
        aiFailed: "The AI couldn't start – the elves will still answer.",
        aiSlow: "The AI thinks slowly on this computer – so the elves chat a little less.",
        aiSlowBig: "The AI thinks slowly on this computer. Tip: the small model runs more smoothly.",
        thinking: "🤔 …",
        hint: "Psst … you can write to us too! 💬",
      },
      countdown: {
        days: "{n} days until Christmas Eve",
        tomorrow: "Christmas Eve is tomorrow!",
        eve: "It's Christmas Eve!",
        holidays: "Happy holidays!",
        newYearsEve: "Happy {nextYear} – almost there!",
        newYear: "Happy New Year {year}!",
      },
      advent: { one: "Advent wreath: the first candle is lit", many: "Advent wreath: {n} candles are lit" },
      calendar: {
        flip: "Turn the card over: Advent calendar",
        back: "Back to the card",
        title: "Advent calendar",
        subtitle: "One concept from HCI research every day",
        door: "Door {d}",
        states: { open: "open", today: "today – open it", unlocked: "can be opened", locked: "missed", future: "not yet" },
        date: "December {d}",
        today: "Today's concept:",
        concept: "Concept:",
        opened: "Opened! Tap the picture for the text.",
        future: "Not yet! This door's turn is on {date}. 🗓️",
        locked: "Missed! 🔒 The elves guard the old doors – maybe they can be talked round in the chat …",
        beg1: ["The old doors? Nope – only today's! 📏", "Rules are rules: only today's door! 📏"],
        beg2: ["Hmm … you really mean it, don't you? 🤔", "Well … if you ask so nicely … 🤔"],
        beg3: ["Fine! 🔓 The old doors are open – turn the card over!", "Okay, okay! 🔓 All the old doors are open. Psst, don't tell anyone!"],
        begAgain: ["They're already open! Turn the card over. 🎁"],
        begNone: ["There are no old doors right now – only today's! 🎄"],
      },
    },
  },

  /**
   * Scenes url-generator.html offers as favourites for a link (`first`: they play before the
   * random ones). `name` is the scene's name in scenes.js.
   */
  favouriteScenes: [
    {
      de: "SAR & Rettung",
      en: "SAR & rescue",
      scenes: [
        { name: "sar", de: "SAR-Suche mit KI", en: "SAR search with AI" },
        { name: "sarex", de: "SAREX (NH90 um die Karte)", en: "SAREX (NH90 around the card)" },
        { name: "heliExercise", de: "SAR-Übung im NH90", en: "SAR exercise in the NH90" },
        { name: "heli", de: "NH90-Rettung bei Hochwasser", en: "NH90 flood rescue" },
        { name: "boat", de: "DGzRS-Boot bei Hochwasser", en: "DGzRS boat flood rescue" },
        { name: "heliRide", de: "Rundflug (NH90)", en: "NH90 joyride" },
      ],
    },
    {
      de: "Forschung & Lehre",
      en: "Research & teaching",
      scenes: [
        { name: "flood", de: "Hochwasserübung", en: "Flood drill" },
        { name: "rumour", de: "Gerücht & Faktencheck", en: "Rumour & fact check" },
        { name: "calibrate", de: "Modell kalibrieren", en: "Calibrate a model" },
        { name: "lecture", de: "Vorlesung", en: "Lecture" },
        { name: "usb", de: "USB-Stick (IT-Sicherheit)", en: "USB stick (IT security)" },
      ],
    },
    {
      de: "Spiel & Spaß",
      en: "Fun & games",
      scenes: [
        { name: "mushroomQuiz", de: "Pilzquiz", en: "Mushroom quiz" },
        { name: "streusel", de: "Streuselbrötchen (Aachen)", en: "Streuselbrötchen (Aachen)" },
        { name: "bake", de: "Kekse backen", en: "Baking cookies" },
        { name: "bowling", de: "Bowling (nicht am Handy)", en: "Bowling (not on phones)" },
        { name: "quidditch", de: "Marienkäfer-Quidditch (nur breite Bildschirme)", en: "Ladybug Quidditch (wide screens only)" },
        { name: "band", de: "Band: Jingle Bells", en: "Band: Jingle Bells" },
      ],
    },
  ],

  /** Things the elves say when you tap them (one is picked at random). */
  elfPhrases: {
    de: [
      "Frohe Weihnachten!",
      "Ho ho ho!",
      "Schöne Feiertage!",
      "Guten Rutsch!",
      "Safety first – auch beim Plätzchenbacken!",
      "Geschenke: benutzerfreundlich verpackt.",
      "Fitts' Law: Der Glühwein steht ganz nah.",
      "Usability-Test bestanden: Die Kekse sind lecker.",
      "Bitte keine Kerzen unbeaufsichtigt lassen!",
    ],
    en: [
      "Merry Christmas!",
      "Ho ho ho!",
      "Happy holidays!",
      "See you in the new year!",
      "Safety first – even when baking cookies!",
      "Gifts: user-friendly packaging.",
      "Fitts' law: keep the cocoa close.",
      "Usability test passed: the cookies are great.",
      "Never leave candles unattended!",
    ],
  },
};
