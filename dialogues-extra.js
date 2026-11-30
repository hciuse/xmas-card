/**
 * Additions to dialogues.js, written by tools/dialogue-editor.html – edit them there.
 * An entry with an empty language is waiting for its translation and is left out in
 * that language. The format is described above applyDialogueExtras() in dialogues.js.
 */
const CARD_DIALOGUES_EXTRA = [
];

if (typeof applyDialogueExtras === "function" && !window.DIALOGUES_KEEP_BASE) applyDialogueExtras(CARD_DIALOGUES, CARD_DIALOGUES_EXTRA);
