/**
 * Play – more things to do with the mouse (or a finger):
 *   - click the sky: something drops at the pointer (a present or a treat);
 *     the nearest elves race for it, treats get eaten on the spot
 *
 * Hooks into the elf world via XmasElves.register (like scenes.js).
 */
(() => {
  const { clamp } = window.XmasElves.kit;

  /** What can drop from the sky; `food` gets eaten by whoever gets there first. */
  const ITEMS = [
    { emoji: "🎁" },
    { emoji: "🍪", food: true }, // Printe, at a pinch
    { emoji: "🥨", food: true },
    { emoji: "🥯", food: true }, // Streuselbrötchen
    { emoji: "🍫", food: true },
    { emoji: "🍬", food: true },
    { emoji: "🍊", food: true },
    { emoji: "🐷", food: true }, // Marzipanschwein
  ];
  const MAX_DROPPED = 3; // things from the sky lying around (or falling) at once
  const DROP_COOLDOWN = 0.4; // seconds

  /** Clicks on these do what they always did. */
  const UI = ".elf, button, a, input, textarea, select, label, .card, .talk, .admin, .intro, .sleigh, .logo";

  /** Height of the snowy ground at the bottom of the screen (CSS --ground). */
  const groundHeight = () =>
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ground")) || 120;

  /** Is (x, y) above the ground, on nothing clickable? */
  const inSky = (w, target, y) => !target.closest(UI) && y < w.height - groundHeight();

  const setup = (w) => {
    let lastDrop = -1e9;
    let deck = [];

    const dropAt = (x, y) => {
      if (w.time - lastDrop < DROP_COOLDOWN) return null;
      if (w.gifts.filter((g) => g.dropped && !g.carrier).length >= MAX_DROPPED) return null;
      lastDrop = w.time;
      if (!deck.length) deck = ITEMS.slice().sort(() => Math.random() - 0.5);
      const gift = w.dropGift(clamp(x, 20, w.width - 20), y, deck.pop());
      gift.dropped = true;
      return gift;
    };

    document.addEventListener("click", (e) => {
      if (!w.running || w.reducedMotion || !inSky(w, e.target, e.clientY)) return;
      dropAt(e.clientX, e.clientY);
    });
  };

  window.XmasElves.register({ hooks: { start: setup } });
})();
