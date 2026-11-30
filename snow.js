/**
 * Snow – canvas snowfall in two layers.
 *
 * back  canvas: many small flakes behind the card, drifting with the wind.
 *               Flakes can land on "catchers" (the elves' hats).
 * front canvas: a few large soft flakes plus the pointer trail and bursts.
 *
 * Exposes window.XmasSnow.create(options).
 */
(() => {
  const TAU = Math.PI * 2;

  /** Pre-renders a soft round flake so drawing is a cheap drawImage. */
  const makeSprite = (size, softness) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(softness, "rgba(255,255,255,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(r, r, r, 0, TAU);
    g.fill();
    return c;
  };

  /** Keeps a canvas sized to the viewport at device pixel ratio (max 2, or less in lite mode). */
  const fitCanvas = (canvas, maxDpr = 2) => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  };

  /**
   * Creates the snow system.
   * @param {Object} options
   * @param {HTMLCanvasElement} options.back - Canvas behind the card
   * @param {HTMLCanvasElement} options.front - Canvas in front of everything
   * @param {boolean} options.reducedMotion - Draw a still scene only
   * @returns {{start: Function, burst: Function, setCatchers: Function, setIntensity: Function, setWind: Function}}
   */
  const create = ({ back, front, reducedMotion = false }) => {
    const sharp = makeSprite(32, 0.45);
    const soft = makeSprite(64, 0.1);

    let backView = fitCanvas(back);
    let frontView = fitCanvas(front);
    let flakes = [];
    let bokeh = [];
    const particles = [];
    let catchers = () => [];
    let intensity = 1;
    let quality = 1; // below 1: fewer flakes, canvases at 1× (the frame-rate watchdog in card.js)
    let wind = 0;
    let windTarget = 0;
    let windExtra = 0; // a storm on top of the pointer-driven wind
    let time = 0;
    let running = false;
    let last = 0;

    const area = () => backView.w * backView.h;

    const newFlake = (anywhere) => {
      const depth = Math.random();
      return {
        x: Math.random() * (backView.w + 200) - 100,
        y: anywhere ? Math.random() * backView.h : -10 - Math.random() * 40,
        r: 1 + depth * 2.4,
        vy: 22 + depth * 55,
        sway: 8 + Math.random() * 18,
        phase: Math.random() * TAU,
        depth,
        alpha: 0.45 + depth * 0.5,
      };
    };

    const newBokeh = (anywhere) => ({
      x: Math.random() * frontView.w,
      y: anywhere ? Math.random() * frontView.h : -40,
      r: 6 + Math.random() * 9,
      vy: 70 + Math.random() * 50,
      sway: 20 + Math.random() * 30,
      phase: Math.random() * TAU,
      alpha: 0.25 + Math.random() * 0.25,
    });

    const populate = () => {
      const target = Math.min(260, Math.round((area() / 7000) * intensity * quality));
      while (flakes.length < target) flakes.push(newFlake(true));
      flakes.length = target;
      const bokehTarget = Math.min(14, Math.round((area() / 90000) * quality));
      while (bokeh.length < bokehTarget) bokeh.push(newBokeh(true));
      bokeh.length = bokehTarget;
    };

    const onResize = () => {
      backView = fitCanvas(back, quality < 1 ? 1 : 2);
      frontView = fitCanvas(front, quality < 1 ? 1 : 2);
      populate();
      if (reducedMotion) drawStill();
    };

    // ---- Pointer: wind + snow trail ----------------------------------------
    let lastPointer = null;
    const onPointerMove = (e) => {
      windTarget = ((e.clientX / backView.w) * 2 - 1) * 45;
      if (reducedMotion) return;
      if (lastPointer) {
        const dist = Math.hypot(e.clientX - lastPointer.x, e.clientY - lastPointer.y);
        const n = Math.min(4, Math.ceil(dist / 14));
        for (let i = 0; i < n; i++) {
          spawnParticle(e.clientX, e.clientY, {
            speed: 60 + Math.random() * 140,
            up: true,
            life: 1.4 + Math.random() * 1.2,
          });
        }
      }
      lastPointer = { x: e.clientX, y: e.clientY };
    };
    const onPointerLeave = () => {
      lastPointer = null;
      windTarget = 0;
    };

    const spawnParticle = (x, y, { speed = 150, up = false, life = 1.5, spread = TAU, size = 1 } = {}) => {
      if (particles.length > 500) return;
      const angle = up
        ? -Math.PI / 2 + (Math.random() - 0.5) * 1.1
        : Math.random() * spread - spread / 2 - Math.PI / 2;
      const v = speed * (0.4 + Math.random() * 0.6);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        r: (2 + Math.random() * 3) * size,
        life,
        maxLife: life,
      });
    };

    /**
     * Throws a puff of snow from a point (snowball hits, shaking off snow …).
     * @param {number} x - Viewport x
     * @param {number} y - Viewport y
     * @param {Object} [opts]
     */
    const burst = (x, y, { count = 24, speed = 220, spread = Math.PI * 1.4, size = 1 } = {}) => {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        spawnParticle(x, y, { speed, spread, size, life: 0.8 + Math.random() * 0.9 });
      }
    };

    // ---- Simulation --------------------------------------------------------
    const updateBack = (dt) => {
      const hats = catchers();
      const { w, h } = backView;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const prevY = f.y;
        f.phase += dt * (0.6 + f.depth);
        f.y += f.vy * dt;
        f.x += (wind * (0.4 + f.depth) + Math.sin(f.phase) * f.sway) * dt;

        // Landing on an elf's hat?
        for (let j = 0; j < hats.length; j++) {
          const c = hats[j];
          if (prevY < c.y && f.y >= c.y && f.x > c.x1 && f.x < c.x2) {
            c.onCatch(f.r);
            flakes[i] = newFlake(false);
            break;
          }
        }

        if (f.y > h + 10 || f.x < -120 || f.x > w + 120) flakes[i] = newFlake(false);
      }
    };

    const updateFront = (dt) => {
      const { w, h } = frontView;
      for (let i = 0; i < bokeh.length; i++) {
        const b = bokeh[i];
        b.phase += dt;
        b.y += b.vy * dt;
        b.x += (wind * 1.4 + Math.sin(b.phase) * b.sway) * dt;
        if (b.y > h + 40 || b.x < -60 || b.x > w + 60) bokeh[i] = newBokeh(false);
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.vy += 320 * dt;
        p.vx += wind * 0.6 * dt;
        p.vx *= 1 - 1.2 * dt;
        p.vy *= 1 - 0.8 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    };

    const draw = () => {
      const b = backView.ctx;
      b.clearRect(0, 0, backView.w, backView.h);
      for (const f of flakes) {
        b.globalAlpha = f.alpha;
        const d = f.r * 2.6;
        b.drawImage(sharp, f.x - d / 2, f.y - d / 2, d, d);
      }
      b.globalAlpha = 1;

      const fr = frontView.ctx;
      fr.clearRect(0, 0, frontView.w, frontView.h);
      for (const k of bokeh) {
        fr.globalAlpha = k.alpha;
        const d = k.r * 2;
        fr.drawImage(soft, k.x - k.r, k.y - k.r, d, d);
      }
      for (const p of particles) {
        fr.globalAlpha = Math.min(1, (p.life / p.maxLife) * 1.5);
        const d = p.r * 2.6;
        fr.drawImage(sharp, p.x - d / 2, p.y - d / 2, d, d);
      }
      fr.globalAlpha = 1;
    };

    const drawStill = () => {
      bokeh = [];
      draw();
    };

    const frame = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      // Gentle gusts on top of the pointer-driven wind
      const gust = Math.sin(time * 0.23) * 14 + Math.sin(time * 0.71) * 6;
      wind += (windTarget + windExtra + gust - wind) * Math.min(1, dt * 1.5);
      updateBack(dt);
      updateFront(dt);
      draw();
      requestAnimationFrame(frame);
    };

    /** Starts the animation loop (or draws a still scene for reduced motion). */
    const start = () => {
      populate();
      if (reducedMotion) {
        drawStill();
        return;
      }
      if (running) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    };

    /**
     * Registers a function returning surfaces snow can land on.
     * @param {() => Array<{x1:number,x2:number,y:number,onCatch:(r:number)=>void}>} fn
     */
    const setCatchers = (fn) => {
      catchers = fn;
    };

    /** @param {number} value - 1 = normal, 2 = blizzard */
    const setIntensity = (value) => {
      intensity = value;
      populate();
    };

    /** @param {number} value - 1 = full, 0.5 = half the flakes at 1× resolution … */
    const setQuality = (value) => {
      if (value === quality) return;
      quality = value;
      onResize();
    };

    /** @param {number} value - extra wind in px/s (a storm), 0 = none */
    const setWind = (value) => {
      windExtra = value;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    return { start, burst, setCatchers, setIntensity, setWind, setQuality };
  };

  window.XmasSnow = { create };
})();
