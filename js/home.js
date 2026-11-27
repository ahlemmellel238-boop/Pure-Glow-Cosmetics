document.addEventListener("DOMContentLoaded", () => {
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canHover && !reducedMotion) {
    const cards = document.querySelectorAll(".tilt-card, .card");
    const maxAngle = 5;
    let activeCard = null;
    let pointerEvent = null;
    let frameId = null;

    const resetCard = () => {
      if (!activeCard) return;
      activeCard.classList.remove("is-tilting");
      ["--rx", "--ry", "--gx", "--gy"].forEach((property) => activeCard.style.removeProperty(property));
      activeCard = null;
    };

    const renderTilt = () => {
      frameId = null;
      if (!pointerEvent || !activeCard) return;

      const bounds = activeCard.getBoundingClientRect();
      const x = (pointerEvent.clientX - bounds.left) / bounds.width;
      const y = (pointerEvent.clientY - bounds.top) / bounds.height;

      activeCard.style.setProperty("--ry", `${Math.max(-maxAngle, Math.min(maxAngle, (x - 0.5) * 2 * maxAngle))}deg`);
      activeCard.style.setProperty("--rx", `${Math.max(-maxAngle, Math.min(maxAngle, -(y - 0.5) * 2 * maxAngle))}deg`);
      activeCard.style.setProperty("--gx", `${x * 100}%`);
      activeCard.style.setProperty("--gy", `${y * 100}%`);
    };

    document.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      pointerEvent = event;
      const nextCard = event.target instanceof Element ? event.target.closest(".tilt-card, .card") : null;

      if (nextCard !== activeCard) {
        resetCard();
        activeCard = nextCard;
        activeCard?.classList.add("is-tilting");
      }

      if (activeCard && !frameId) frameId = requestAnimationFrame(renderTilt);
    }, { passive: true });

    document.addEventListener("pointerout", (event) => {
      if (event.relatedTarget) return;
      resetCard();
    });
    window.addEventListener("blur", resetCard);
    window.addEventListener("scroll", resetCard, { passive: true });
  }

});
