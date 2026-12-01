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
    },
  },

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
