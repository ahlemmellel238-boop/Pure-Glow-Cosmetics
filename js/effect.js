/* =====================================================================
   Pure Glow Cosmetics — js/effects.js
   SHARED by every page. Two pointer effects, applied the same way
   everywhere so the whole site feels consistent:

     1. MAGNETIC  — buttons lean slightly toward the cursor.
     2. TILT      — cards tilt gently and catch a soft light.

   This file only hands the cursor position to CSS (as variables).
   All the motion itself lives in css/style.css ("Pointer effects")
   and css/home.css (.card).

   HOW TO USE
   - Nothing to add in HTML: every .btn, .icon-btn and .card gets the effect.
   - To switch it off for one element, add data-effects="off" to it.
   - To make it stronger or softer, change the numbers in CONFIG.

   Automatically disabled on touch screens and for visitors who ask
   their device for reduced motion.
   ===================================================================== */

(() => {
  const CONFIG = {
    magnet: {
      selector: ".btn, .icon-btn, .site-footer__social a",
      pull: 0.2,          // how much of the distance to the cursor the button follows (0–1)
      max: 8,             // never move further than this many pixels
    },
    tilt: {
      selector: ".card",
      maxAngle: 5,        // degrees at the very edge of a card
    },
    optOut: '[data-effects="off"]',
  };

  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canHover || reducedMotion) return;

  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

  let magnet = null;                   // button currently under the cursor
  let magnetOffset = { x: 0, y: 0 };   // how far it has moved from its resting place
  let card = null;                     // card currently under the cursor
  let lastEvent = null;
  let frame = null;

  const releaseMagnet = () => {
    if (!magnet) return;
    magnet.classList.remove("is-magnetic");
    magnet.style.removeProperty("--tx");
    magnet.style.removeProperty("--ty");
    magnet = null;
    magnetOffset = { x: 0, y: 0 };
  };

  const releaseCard = () => {
    if (!card) return;
    card.classList.remove("is-tilting");
    ["--rx", "--ry", "--gx", "--gy"].forEach((name) => card.style.removeProperty(name));
    card = null;
  };

  const releaseAll = () => { releaseMagnet(); releaseCard(); };

  const pick = (target, selector) => {
    const found = target.closest(selector);
    if (!found || found.closest(CONFIG.optOut) || found.disabled) return null;
    return found;
  };

  const update = () => {
    frame = null;
    const e = lastEvent;
    if (!e || !(e.target instanceof Element)) return;

    /* ---- Magnetic buttons ---- */
    const nextMagnet = pick(e.target, CONFIG.magnet.selector);
    if (nextMagnet !== magnet) {
      releaseMagnet();
      magnet = nextMagnet;
      if (magnet) magnet.classList.add("is-magnetic");
    }
    if (magnet) {
      const box = magnet.getBoundingClientRect();
      // Measure from the button's resting centre so it never chases itself
      const centreX = box.left + box.width / 2 - magnetOffset.x;
      const centreY = box.top + box.height / 2 - magnetOffset.y;
      magnetOffset = {
        x: clamp((e.clientX - centreX) * CONFIG.magnet.pull, CONFIG.magnet.max),
        y: clamp((e.clientY - centreY) * CONFIG.magnet.pull, CONFIG.magnet.max),
      };
      magnet.style.setProperty("--tx", magnetOffset.x + "px");
      magnet.style.setProperty("--ty", magnetOffset.y + "px");
    }

    /* ---- Tilting cards ---- */
    const nextCard = pick(e.target, CONFIG.tilt.selector);
    if (nextCard !== card) {
      releaseCard();
      card = nextCard;
      if (card) card.classList.add("is-tilting");
    }
    if (card) {
      const box = card.getBoundingClientRect();
      const px = (e.clientX - box.left) / box.width;     // 0 (left) … 1 (right)
      const py = (e.clientY - box.top) / box.height;     // 0 (top)  … 1 (bottom)
      const max = CONFIG.tilt.maxAngle;
      card.style.setProperty("--ry", clamp((px - 0.5) * 2 * max, max) + "deg");
      card.style.setProperty("--rx", clamp(-(py - 0.5) * 2 * max, max) + "deg");
      card.style.setProperty("--gx", px * 100 + "%");
      card.style.setProperty("--gy", py * 100 + "%");
    }
  };

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    lastEvent = e;
    if (!frame) frame = requestAnimationFrame(update);   // at most once per screen refresh
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", releaseAll);
  window.addEventListener("blur", releaseAll);
  window.addEventListener("scroll", releaseAll, { passive: true });
})();
