document.addEventListener("DOMContentLoaded", () => {
  const announcement = document.querySelector(".announcement");
  const messages = [...document.querySelectorAll(".announcement__item")];
  const progressBar = document.querySelector(".scroll-progress__bar");
  const revealItems = document.querySelectorAll(".reveal");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reducedMotion = motion.matches;

  if (announcement && messages.length > 1) {
    let activeIndex = messages.findIndex((message) => message.classList.contains("is-active"));
    let intervalId;

    const rotateMessage = () => {
      messages[activeIndex].classList.remove("is-active");
      activeIndex = (activeIndex + 1) % messages.length;
      messages[activeIndex].classList.add("is-active");
    };

    const stopRotation = () => window.clearInterval(intervalId);
    const startRotation = () => {
      stopRotation();
      if (!document.hidden && !motion.matches && !announcement.matches(":hover")) intervalId = window.setInterval(rotateMessage, 4500);
    };

    announcement.addEventListener("mouseenter", stopRotation);
    announcement.addEventListener("mouseleave", startRotation);
    document.addEventListener("visibilitychange", startRotation);
    motion.addEventListener("change", startRotation);
    startRotation();
  }

  const updateScrollProgress = () => {
    if (!progressBar) return;
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
  };

  updateScrollProgress();
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
});

document.querySelectorAll('.silk-hero__toggle').forEach(button => {
  button.addEventListener('click', () => {
    const paused = button.closest('.silk-hero').classList.toggle('is-paused');
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Resume background motion' : 'Pause background motion';
  });
});
