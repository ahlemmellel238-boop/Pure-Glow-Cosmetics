/* =====================================================================
   Pure Glow Cosmetics — js/home.js
   Home page only. Currently: the golden glow that follows the mouse
   inside the hero. (Its look is in css/home.css → .hero__spot.)
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  const spot = hero && hero.querySelector(".hero__spot");
  if (!spot) return;

  // No glow on touch screens, or if the visitor prefers less motion
  if (matchMedia("(hover: none)").matches ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const EASING = 0.14;                       // 0–1: lower = the glow trails more slowly
  let targetX = 0, targetY = 0, x = 0, y = 0, frame = null;

  const paint = () => {
    spot.style.setProperty("--mx", x + "px");
    spot.style.setProperty("--my", y + "px");
  };
  const follow = () => {
    x += (targetX - x) * EASING;
    y += (targetY - y) * EASING;
    paint();
    const moving = Math.abs(targetX - x) > 0.5 || Math.abs(targetY - y) > 0.5;
    frame = moving ? requestAnimationFrame(follow) : null;
  };
  const locate = (e) => {
    const box = hero.getBoundingClientRect();
    targetX = e.clientX - box.left;
    targetY = e.clientY - box.top;
  };

  hero.addEventListener("pointerenter", (e) => {
    locate(e); x = targetX; y = targetY; paint();
    hero.classList.add("has-spot");
  });
  hero.addEventListener("pointermove", (e) => {
    locate(e);
    if (!frame) frame = requestAnimationFrame(follow);
  });
  hero.addEventListener("pointerleave", () => hero.classList.remove("has-spot"));
});
