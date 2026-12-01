/**
 * Advent – things that change with the date:
 *   - an Advent wreath on top of the card: one more candle burns on each Advent Sunday
 *     (all four from the 4th Advent until Dec 26); burning candles get shorter week by week
 *   - a star that comes a little closer every day, from the 1st Advent (small and faint in
 *     the sky right of the card) to Dec 24 (large, bright, centred above the wreath); it
 *     stays until Jan 6
 *
 * XmasAdvent.create({ date, ui, card }) – `date` is today (card.js; `?date=2026-12-24`
 * overrides it for testing), `ui` the card's UI strings, `card` the card element.
 */
(() => {
  const DAY = 86400000;
  const atMidnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  /** The four Advent Sundays of the Christmas in `year` (the 4th is the last Sunday before Dec 25). */
  const adventSundays = (year) => {
    const fourth = new Date(year, 11, 24);
    fourth.setDate(24 - fourth.getDay());
    return [21, 14, 7, 0].map((back) => new Date(year, 11, fourth.getDate() - back));
  };

  /**
   * Where in the season `date` is.
   * @returns {{ candles: number, wreath: boolean, star: number|null, adventDay: boolean }}
   *   candles lit, whether the wreath shows, star progress 0..1 (null: no star),
   *   and whether today is an Advent Sunday
   */
  const season = (date) => {
    const today = atMidnight(date);
    // After New Year the star belongs to the Christmas just past
    const year = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
    const sundays = adventSundays(year);
    const eve = new Date(year, 11, 24);
    const lastWreathDay = new Date(year, 11, 26);
    const lastStarDay = new Date(year + 1, 0, 6);
    const candles = sundays.filter((s) => s <= today).length;
    const wreath = candles > 0 && today <= lastWreathDay;
    let star = null;
    if (today >= sundays[0] && today <= lastStarDay) {
      // creeps on through the day too, so a later visit finds it a little further
      star = Math.min(1, (date - sundays[0]) / (eve - sundays[0]));
    }
    const adventDay = sundays.some((s) => s.getTime() === today.getTime());
    return { candles, wreath, star, adventDay, sundays };
  };

  // ---- Wreath ---------------------------------------------------------------------
  const CANDLE_X = [30, 50, 70, 90]; // left to right; lit in this order
  const wreathSvg = (lit, weeksLit) => {
    const leaves = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const x = 60 + Math.cos(a) * 46;
      const y = 50 + Math.sin(a) * 11;
      const shade = ["#1f6b3a", "#2a7d45", "#175a30"][i % 3];
      leaves.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="5" fill="${shade}" transform="rotate(${((a * 180) / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
    }
    const berries = [0.3, 1.2, 2.1, 3.3, 4.4, 5.5].map((a) => `<circle cx="${(60 + Math.cos(a) * 44).toFixed(1)}" cy="${(50 + Math.sin(a) * 10.5).toFixed(1)}" r="2.6" fill="#c8102e"/>`);
    const candles = CANDLE_X.map((x, i) => {
      const on = i < lit;
      const h = 26 - (on ? weeksLit[i] * 3 : 0); // a little shorter for every week it has burned
      const top = 48 - h;
      const flame = on
        ? `<g class="wreath__flame"><path d="M${x} ${top - 13} C${x + 4.5} ${top - 6} ${x + 4} ${top - 1} ${x} ${top - 1} C${x - 4} ${top - 1} ${x - 4.5} ${top - 6} ${x} ${top - 13} Z" fill="url(#wreath-flame)"/></g>`
        : "";
      const wick = `<line x1="${x}" y1="${top}" x2="${x}" y2="${top - 3}" stroke="#3a2a1a" stroke-width="1.2"/>`;
      return `<rect x="${x - 4.5}" y="${top}" width="9" height="${h}" rx="1.5" fill="#c8102e"/><rect x="${x - 4.5}" y="${top}" width="3" height="${h}" rx="1.5" fill="#e04a62"/>${wick}${flame}`;
    });
    return `<svg viewBox="0 0 120 66" aria-hidden="true">
      <defs><radialGradient id="wreath-flame" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff6c8"/><stop offset="0.5" stop-color="#ffc533"/><stop offset="1" stop-color="#f07a12"/></radialGradient></defs>
      <ellipse cx="60" cy="52" rx="52" ry="12" fill="rgba(11,52,66,0.18)"/>
      ${leaves.slice(13).join("")}
      ${candles.join("")}
      ${leaves.slice(0, 13).join("")}
      ${berries.join("")}
    </svg>`;
  };

  // ---- Star -------------------------------------------------------------------------
  const STAR_SVG = `<svg viewBox="-50 -50 100 100" aria-hidden="true">
      <defs><radialGradient id="advent-glow"><stop offset="0" stop-color="#fff8d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffe27a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>
      <circle r="48" fill="url(#advent-glow)"/>
      <path class="advent-star__rays" d="M0 -46 L5 -6 L46 0 L5 6 L0 46 L-5 6 L-46 0 L-5 -6 Z" fill="#ffd84a"/>
      <path d="M0 -20 L3 -3 L20 0 L3 3 L0 20 L-3 3 L-20 0 L-3 -3 Z" fill="#ffffff" transform="rotate(45)"/>
    </svg>`;

  const create = ({ date, ui, card }) => {
    const s = season(date);
    const text = ui.advent || {};

    if (s.wreath && card) {
      const weeksLit = s.sundays.map((sunday) => Math.max(0, Math.floor((atMidnight(date) - sunday) / (7 * DAY)) + 1));
      const wreath = document.createElement("div");
      wreath.className = "wreath";
      wreath.setAttribute("role", "img");
      const label = s.candles === 1 ? text.one : (text.many || "").replace("{n}", s.candles);
      wreath.setAttribute("aria-label", label || "");
      wreath.title = label || "";
      wreath.innerHTML = wreathSvg(s.candles, weeksLit);
      card.append(wreath); // last, so the staggered reveal of the card text keeps its order
    }

    let star = null;
    if (s.star !== null && card) {
      star = document.createElement("div");
      star.className = "advent-star";
      star.setAttribute("aria-hidden", "true");
      star.innerHTML = STAR_SVG;
      document.body.appendChild(star);
      const k = s.star;
      const place = () => {
        const r = card.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const to = { x: r.left + r.width / 2, y: Math.max(24, r.top - 64) }; // just above the wreath
        // Wide screens: it starts low in the open sky right of the card and climbs to the
        // middle; narrow ones (the card fills the width) keep it along the top edge.
        const wide = r.left > 120;
        const from = wide ? { x: vw - (vw - r.right) / 2, y: Math.min(vh * 0.42, r.top + 240) } : { x: vw - 30, y: 30 };
        // two stages: up the open sky beside the card, then along above the card to the middle
        const corner = wide ? { x: r.right + 50, y: Math.max(24, r.top - 58) } : { x: vw * 0.72, y: 24 };
        const turn = 0.75;
        const smooth = (u) => u * u * (3 - 2 * u);
        const [a, b, u] = k < turn ? [from, corner, smooth(k / turn)] : [corner, to, smooth((k - turn) / (1 - turn))];
        const x = a.x + (b.x - a.x) * u;
        const y = a.y + (b.y - a.y) * u;
        const size = 20 + 28 * k * k; // px: far away for long, then quickly closer
        star.style.setProperty("--size", `${size.toFixed(1)}px`);
        star.style.setProperty("--glow", (0.8 + 0.2 * k).toFixed(2));
        star.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      };
      place();
      window.addEventListener("resize", place);
      // the card slides in when it opens: place the star again once it has settled
      card.addEventListener("transitionend", (e) => e.target === card && place());
    }

    return { season: s };
  };

  window.XmasAdvent = { create, season, adventSundays };
})();
