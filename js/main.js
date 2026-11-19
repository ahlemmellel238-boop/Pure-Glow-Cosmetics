/* =====================================================================
   Pure Glow Cosmetics — js/main.js
   SHARED by every page. Currently: the announcement bar.

   To change the messages, edit the <p class="announcement__item"> lines
   in the HTML. To change the timing, edit INTERVAL below.
   ===================================================================== */

/* ---------- Announcement bar: one message at a time, fading in place ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const INTERVAL = 4000;                     // milliseconds each message stays

  const bar = document.querySelector(".announcement");
  const items = document.querySelectorAll(".announcement__item");
  if (!bar || items.length < 2) return;

  let current = 0;
  let timer = null;

  const show = (next) => {
    items[current].classList.remove("is-active");
    current = next;
    items[current].classList.add("is-active");
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => {
    stop();
    timer = setInterval(() => show((current + 1) % items.length), INTERVAL);
  };

  bar.addEventListener("mouseenter", stop);      // pause while hovering
  bar.addEventListener("mouseleave", start);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
});
