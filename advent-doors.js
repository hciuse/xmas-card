/**
 * The Advent calendar on the back of the card (advent.js): one HCI concept per door,
 * door 1 = December 1. Edit freely; see ideas/advent-calendar-hci-concepts.md for the
 * style (2–3 neutral sentences, the last says why it matters; reference = first author
 * et al. and year). ★ in a comment = our group.
 *
 *   icon  shown in the open door; a click on it shows the text
 *   ref   the reference, the same in both languages
 */
const CARD_ADVENT_DOORS = [
  {
    icon: "🚪",
    ref: "Norman (1988)",
    de: { name: "Norman-Tür", text: "Eine Tür, deren Griff „ziehen“ sagt, obwohl man drücken muss, ist ein Designfehler – kein Fehler der Menschen, die sie benutzen. Gute Gegenstände zeigen selbst, wie sie benutzt werden wollen." },
    en: { name: "Norman door", text: "A door whose handle says “pull” when it has to be pushed is a design failure, not a user failure. Good objects show how they are meant to be used." },
  },
  {
    icon: "🎯",
    ref: "Fitts (1954)",
    de: { name: "Fitts’ Gesetz", text: "Wie lange es dauert, ein Ziel zu treffen, hängt von seiner Entfernung und seiner Größe ab. Bildschirmränder und -ecken sind die leichtesten Ziele überhaupt, weil der Mauszeiger dort stehen bleibt, egal wie weit man übers Ziel hinausschießt." },
    en: { name: "Fitts’s law", text: "The time to hit a target grows with its distance and shrinks with its size. Screen edges and corners are the easiest targets of all, because the pointer stops there however far it overshoots." },
  },
  {
    icon: "🔀",
    ref: "Hick (1952)",
    de: { name: "Hicks Gesetz", text: "Die Entscheidungszeit wächst mit der Zahl der Möglichkeiten – aber nur langsam (logarithmisch): Acht Optionen dauern nicht doppelt so lange wie vier." },
    en: { name: "Hick’s law", text: "Decision time grows with the number of choices, but only slowly (logarithmically): eight options do not take twice as long as four." },
  },
  {
    icon: "🌡️",
    ref: "Kempton (1986)",
    de: { name: "Mentale Modelle", text: "Menschen handeln nach ihrer eigenen Vorstellung davon, wie ein System funktioniert – ob sie stimmt oder nicht. Viele drehen das Thermostat ganz auf, damit es schneller warm wird, obwohl es ein Schalter ist, der bei der eingestellten Temperatur abschaltet, und kein Gaspedal." },
    en: { name: "Mental models", text: "People act on their own idea of how a system works, right or wrong. Many turn a thermostat up high to heat faster, although it is a switch that stops at the set temperature, not an accelerator." },
  },
  {
    icon: "🧙",
    ref: "Gould et al. (1983)",
    de: { name: "Wizard of Oz", text: "Ein System lässt sich testen, bevor es existiert: Ein verborgener Mensch spielt den Computer. Frühe Tests der Spracherkennung nutzten eine Schreibkraft im Nebenraum." },
    en: { name: "Wizard of Oz", text: "A system can be tested before it exists: a hidden person plays the computer. Early tests of speech recognition used a typist in the next room." },
  },
  {
    icon: "💭",
    ref: "Lewis (1982)",
    de: { name: "Lautes Denken", text: "Testpersonen sprechen alles aus, was ihnen bei der Benutzung eines Produkts durch den Kopf geht. Ihre ausgesprochenen Zweifel zeigen Probleme, die kein Fragebogen finden würde." },
    en: { name: "Think-aloud", text: "Test participants say everything they think while using a product. Their spoken doubts reveal problems no questionnaire would find." },
  },
  {
    icon: "📘",
    ref: "Carroll et al. (1987)",
    de: { name: "Paradox des aktiven Nutzers", text: "Kaum jemand liest Handbücher: Menschen legen sofort los, selbst wenn erst Lesen schneller wäre. Gute Systeme müssen deshalb das Lernen durch Ausprobieren unterstützen." },
    en: { name: "Paradox of the active user", text: "People rarely read manuals; they start using a system right away, even when reading first would be faster. Designs have to work for learning by doing." },
  },
  {
    icon: "🙈",
    ref: "Benway et al. (1998)",
    de: { name: "Bannerblindheit", text: "Alles, was wie Werbung aussieht, wird übersehen – sogar ein wichtiger Hinweis, wenn er dort steht, wo sonst Anzeigen sitzen." },
    en: { name: "Banner blindness", text: "Anything that looks like an advertisement gets overlooked, even an important notice placed where ads usually sit." },
  },
  {
    icon: "🪤",
    ref: "Brignull (2010)",
    de: { name: "Dark Patterns", text: "Oberflächen, die Menschen absichtlich hereinlegen – etwa das „Roach Motel“: Anmelden geht mit einem Klick, Kündigen ist versteckt. Viele davon sind auf großen Plattformen in der EU inzwischen verboten." },
    en: { name: "Dark patterns", text: "Interfaces designed to trick their users, such as the “roach motel”: signing up takes one click, cancelling is hidden. Many are now banned on large platforms in the EU." },
  },
  {
    // ★
    icon: "⚙️",
    ref: "Franke et al. (2019), Kurzform/short form: Wessel et al. (2019)",
    de: { name: "ATI-Skala", text: "Die Affinität zur Technikinteraktion beschreibt, wie gern sich jemand mit Technik beschäftigt. Freiwillige in Nutzerstudien haben meist höhere Werte als die Menschen, für die ein Produkt gedacht ist – so wird es leicht von den Falschen getestet." },
    en: { name: "ATI scale", text: "Affinity for technology interaction describes how much someone likes to engage with technology. Volunteers for user studies tend to score higher than the people a product is for, so products risk being tested by the wrong people." },
  },
  {
    icon: "👣",
    ref: "",
    de: { name: "Trampelpfade", text: "Der ausgetretene Abkürzungsweg über den Rasen zeigt, wo der Weg hätte sein sollen. Echtes Verhalten ist der beste Gestaltungsauftrag – im frischen Schnee sieht man das besonders gut." },
    en: { name: "Desire paths", text: "The trampled shortcut across a lawn shows where the path should have been. Real behaviour is the best design brief; fresh snow makes it especially visible." },
  },
  {
    // ★
    icon: "⚓",
    ref: "Calero Valdez et al. (2018)",
    de: { name: "Priming und Anchoring in Visualisierungen", text: "Dasselbe Diagramm wird nicht immer gleich beurteilt: Ein vorher gesehenes Bild verschiebt das Urteil über das nächste. Wahrnehmung ist kein unbeschriebenes Blatt." },
    en: { name: "Priming and anchoring in visualizations", text: "The same chart isn’t always judged the same way: an earlier image shifts the judgment of a following one. Perception is not a blank slate." },
  },
  {
    icon: "⏱️",
    ref: "Miller (1968)",
    de: { name: "0,1 / 1 / 10 Sekunden", text: "Unter 0,1 Sekunden wirkt eine Reaktion sofort, unter einer Sekunde bleibt der Gedankengang erhalten, nach etwa zehn Sekunden schweift die Aufmerksamkeit ab." },
    en: { name: "0.1 / 1 / 10 seconds", text: "Under 0.1 s a response feels instant, under 1 s the train of thought stays intact, after about 10 s attention wanders off." },
  },
  {
    icon: "⏳",
    ref: "Harrison et al. (2007)",
    de: { name: "Schnellere Fortschrittsbalken", text: "Ein Fortschrittsbalken, der gegen Ende schneller wird, fühlt sich kürzer an als einer, der langsamer wird – auch wenn beide genau gleich lange dauern. Gefühlte Zeit lässt sich gestalten." },
    en: { name: "Faster progress bars", text: "A progress bar that speeds up towards the end feels shorter than one that slows down, even when both take exactly as long. Perceived time is designable." },
  },
  {
    // ★
    icon: "⚖️",
    ref: "Calero Valdez et al. (2019)",
    de: { name: "Privacy-Utility-Trade-off", text: "Daten, die besser geschützt sind – durch Anonymisierung oder zugefügtes Rauschen –, sind für maschinelles Lernen weniger nützlich. Nützlichere Daten verraten mehr über einzelne Menschen. Dieser Zielkonflikt steckt in jeder Datenanalyse." },
    en: { name: "Privacy-utility trade-off", text: "Data that is better protected, through anonymisation or added noise, is less useful for machine learning. More useful data reveals more about individuals. This trade-off is fundamental to all data analysis." },
  },
  {
    icon: "🏧",
    ref: "Norman (1988)",
    de: { name: "Forcing Functions", text: "Geldautomaten geben erst die Karte zurück und dann das Geld, damit niemand ohne Karte weggeht. Gutes Design macht einen Fehler unmöglich, statt vor ihm zu warnen." },
    en: { name: "Forcing functions", text: "Cash machines return the card before the money, so nobody walks off without it. Good design makes an error impossible instead of warning about it." },
  },
  {
    icon: "⚠️",
    ref: "Anderson et al. (2015)",
    de: { name: "Gewöhnung an Warnungen", text: "Nach ein paar Wiederholungen verarbeitet das Gehirn dieselbe Sicherheitswarnung kaum noch. Warnungen, die ihr Aussehen ändern, wirken länger." },
    en: { name: "Warning habituation", text: "After seeing the same security warning a few times, the brain barely processes it any more. Warnings that change their appearance keep working longer." },
  },
  {
    icon: "🔑",
    ref: "Adams et al. (1999)",
    de: { name: "„Users are not the enemy“", text: "Wer Passwörter aufschreibt, ist selten leichtsinnig – meist waren die Passwortregeln gar nicht einzuhalten. Sicherheit muss zu den Menschen passen, die sie benutzen." },
    en: { name: "“Users are not the enemy”", text: "People who write down passwords are rarely careless; usually the password rules were impossible to follow. Security has to fit the people who use it." },
  },
  {
    icon: "🛫",
    ref: "Bainbridge (1983)",
    de: { name: "Ironien der Automatisierung", text: "Je mehr ein System selbst erledigt, desto seltener und schwieriger werden die Momente, in denen ein Mensch übernehmen muss – und desto weniger ist er darin geübt." },
    en: { name: "Ironies of automation", text: "The more a system does on its own, the rarer and harder the moments when a human has to take over, and the less practised they are for them." },
  },
  {
    icon: "🧀",
    ref: "Reason (1990)",
    de: { name: "Schweizer-Käse-Modell", text: "Unfälle passieren, wenn die Löcher in mehreren Sicherheitsschichten in einer Linie liegen. Keine einzelne Schicht muss perfekt sein, aber ihre Löcher dürfen sich nicht decken." },
    en: { name: "Swiss cheese model", text: "Accidents happen when the holes in several safety layers line up. No single layer has to be perfect, but their holes must not line up." },
  },
  {
    // ★
    icon: "🥽",
    ref: "Schmitz et al. (2018)",
    de: { name: "Schwelle begrenzter Immersion", text: "Virtual Reality kann die Welt heimlich ein wenig drehen, sodass Menschen in einem kleinen Raum im Kreis gehen und glauben, geradeaus zu laufen. Der Punkt, an dem man den Trick bemerkt, ist nicht der Punkt, an dem die Illusion zerbricht. Es zählt nicht nur, was Menschen bemerken, sondern was sie noch erleben." },
    en: { name: "Threshold of limited immersion", text: "Virtual reality can secretly rotate the world a little, so that people walk in circles in a small room while believing they walk straight ahead. The point where people notice the trick is not the point where the illusion breaks. What counts is not only what people notice, but what they still experience." },
  },
  {
    icon: "🦍",
    ref: "Hincapié-Ramos et al. (2014)",
    de: { name: "Gorilla-Arm", text: "Vor Bildschirmen herumzuwedeln sieht im Film großartig aus, aber nach einer Minute tut der Arm weh. Das ist ein wichtiger Grund, warum Desktop-Bildschirme keine Touchscreens sind." },
    en: { name: "Gorilla arm", text: "Waving at screens looks great in films, but after a minute the arm aches. This is one big reason desktop screens aren’t touchscreens." },
  },
  {
    icon: "🎭",
    ref: "Yee et al. (2007)",
    de: { name: "Proteus-Effekt", text: "Menschen verhalten sich in virtuellen Welten ein wenig wie ihr Avatar: Mit größeren Avataren verhandeln sie zum Beispiel forscher. Der Effekt ist klein, hat sich aber in vielen Studien gehalten." },
    en: { name: "Proteus effect", text: "People behave a little like their avatar in virtual worlds: taller avatars, for example, negotiate more boldly. The effect is small but has held up across many studies." },
  },
  {
    icon: "♿",
    ref: "Blackwell (2017)",
    de: { name: "Curb-Cut-Effekt", text: "Abgesenkte Bordsteine haben Menschen im Rollstuhl erkämpft – heute helfen sie allen mit Kinderwagen, Koffer oder Fahrrad. Wer für einige gestaltet, hilft allen." },
    en: { name: "Curb-cut effect", text: "Lowered kerbs were fought for by wheelchair users and now help everyone with a pram, a suitcase or a bike. Designing for some helps all." },
  },
];
