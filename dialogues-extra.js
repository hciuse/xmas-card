/**
 * Additions to dialogues.js, written by tools/dialogue-editor.html – edit them there.
 * An entry with an empty language is waiting for its translation and is left out in
 * that language. The format is described above applyDialogueExtras() in dialogues.js.
 */
const CARD_DIALOGUES_EXTRA = [
  {"to":"intent.replies","intent":"witz|lustig","de":"Was ist die Lieblingsmusik der Weihnachtselfen? Elfvis Presley","en":"What do you call Santa when he stops moving? Santa Pause."},
  {"to":"intent.replies","intent":"witz|lustig","de":"Welche Fußballmannschaft unterstützen Weihnachtselfen? Die Start-Elf","en":"What do you get when you cross a snowman with a vampire? Frostbite."},
  {"to":"intent.replies","intent":"witz|lustig","de":"Was sagt der Schneemann zum anderen Schneemann? „Riechst du auch Karotten?“","en":"What do you call Santa's little helpers? Subordinate Clauses."},
  {"to":"intent.replies","intent":"witz|lustig","de":"Warum können Weihnachtsbäume so schlecht stricken? Weil sie ständig die Nadeln verlieren.","en":"What do you call a reindeer with bad manners? Rude-olph."},
  {"to":"intent.replies","intent":"witz|lustig","de":"Was macht ein Mathematiker an Weihnachten? Er rechnet mit Bescherung.","en":"What's the difference between the Christmas alphabet and the regular alphabet? The Christmas alphabet has Noel."},
];

if (typeof applyDialogueExtras === "function" && !window.DIALOGUES_KEEP_BASE) applyDialogueExtras(CARD_DIALOGUES, CARD_DIALOGUES_EXTRA);
