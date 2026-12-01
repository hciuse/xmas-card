/**
 * Additions to the facts in team.js, written by tools/team-answers.html – edit them there.
 * An entry with an empty language is waiting for its translation and is left out in
 * that language. The format is described above applyTeamExtras() in team.js.
 */
const CARD_TEAM_EXTRA = [
];

if (typeof applyTeamExtras === "function" && !window.TEAM_KEEP_BASE) applyTeamExtras(CARD_TEAM, CARD_TEAM_EXTRA);
