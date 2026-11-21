document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  const glow = hero?.querySelector(".hero__spot");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (hero && glow && canHover && !reducedMotion) {
    const easing = 0.14;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animationFrame = null;

    const renderGlow = () => {
      currentX += (targetX - currentX) * easing;
      currentY += (targetY - currentY) * easing;
      glow.style.setProperty("--mx", `${currentX}px`);
      glow.style.setProperty("--my", `${currentY}px`);

      const isMoving = Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5;
      animationFrame = isMoving ? requestAnimationFrame(renderGlow) : null;
    };

    const setTarget = (event) => {
      const bounds = hero.getBoundingClientRect();
      targetX = event.clientX - bounds.left;
      targetY = event.clientY - bounds.top;
    };

    hero.addEventListener("pointerenter", (event) => {
      setTarget(event);
      currentX = targetX;
      currentY = targetY;
      glow.style.setProperty("--mx", `${currentX}px`);
      glow.style.setProperty("--my", `${currentY}px`);
      hero.classList.add("has-spot");
    });

    hero.addEventListener("pointermove", (event) => {
      setTarget(event);
      if (!animationFrame) animationFrame = requestAnimationFrame(renderGlow);
    });

    hero.addEventListener("pointerleave", () => {
      hero.classList.remove("has-spot");
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = null;
    });
  }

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

  const filterButtons = document.querySelectorAll("[data-filter]");
  const productCards = document.querySelectorAll(".product-card[data-category]");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const isSelected = item === button;
        item.classList.toggle("is-active", isSelected);
        item.setAttribute("aria-pressed", String(isSelected));
      });
      productCards.forEach((card) => {
        card.hidden = selectedFilter !== "all" && card.dataset.category !== selectedFilter;
      });
    });
  });

  const quiz = document.getElementById("quiz");
  const quizBody = document.getElementById("quiz-body");
  const quizOpeners = document.querySelectorAll("[data-quiz-open]");

  if (!quiz || !quizBody || !quizOpeners.length || typeof quiz.showModal !== "function") return;

  const questions = [
    {
      text: "Which part of your routine would you like to explore?",
      options: [
        { label: "Creams, cleansers and serums", category: "skincare" },
        { label: "Lip colour and complexion", category: "makeup" },
        { label: "Shampoo, masks and styling", category: "haircare" }
      ]
    },
    {
      text: "What would you most like to make time for?",
      options: [
        { label: "A considered skincare ritual", category: "skincare" },
        { label: "A fresh approach to makeup", category: "makeup" },
        { label: "A little more care for my hair", category: "haircare" }
      ]
    },
    {
      text: "Which shelf would you browse first?",
      options: [
        { label: "Daily essentials for skin", category: "skincare" },
        { label: "Colour and finishing touches", category: "makeup" },
        { label: "Treatments and haircare", category: "haircare" }
      ]
    }
  ];

  const results = {
    skincare: { title: "Begin with skincare.", text: "Explore cleansers, serums and moisturisers selected for the everyday ritual.", button: "Explore skincare", url: "pages/skincare.html" },
    makeup: { title: "Begin with makeup.", text: "Find considered colour, complexion essentials and finishing touches.", button: "Explore makeup", url: "pages/makeup.html" },
    haircare: { title: "Begin with haircare.", text: "Browse shampoos, treatments and styling essentials for your routine.", button: "Explore haircare", url: "pages/haircare.html" }
  };

  let questionIndex = 0;
  let answers = [];

  const createElement = (tag, className, content) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content) element.textContent = content;
    return element;
  };

  const showResult = () => {
    const totals = answers.reduce((score, category) => {
      score[category] = (score[category] || 0) + 1;
      return score;
    }, {});
    const highestScore = Math.max(...Object.values(totals));
    const winningCategory = answers.find((category) => totals[category] === highestScore);
    const result = results[winningCategory];

    quizBody.replaceChildren();
    const title = createElement("h2", "quiz__title", result.title);
    title.id = "quiz-title";
    title.tabIndex = -1;
    const description = createElement("p", "quiz__text", result.text);
    const actions = createElement("div", "quiz__actions");
    const link = createElement("a", "btn btn--solid", result.button);
    link.href = result.url;
    const restart = createElement("button", "quiz__retry", "Start again");
    restart.type = "button";
    restart.addEventListener("click", startQuiz);
    actions.append(link, restart);
    quizBody.append(title, description, actions);
    title.focus();
  };

  const showQuestion = () => {
    const question = questions[questionIndex];
    quizBody.replaceChildren();

    quizBody.append(createElement("p", "quiz__step", `Selection ${questionIndex + 1} of ${questions.length}`));
    const progress = createElement("div", "quiz__bar");
    const fill = createElement("span");
    fill.style.width = `${((questionIndex + 1) / questions.length) * 100}%`;
    progress.append(fill);
    quizBody.append(progress);

    const title = createElement("h2", "quiz__title", question.text);
    title.id = "quiz-title";
    title.tabIndex = -1;
    quizBody.append(title);

    const options = createElement("div", "quiz__options");
    question.options.forEach((option) => {
      const choice = createElement("button", "quiz__option", option.label);
      choice.type = "button";
      choice.addEventListener("click", () => {
        answers.push(option.category);
        questionIndex += 1;
        questionIndex < questions.length ? showQuestion() : showResult();
      });
      options.append(choice);
    });
    quizBody.append(options);
    title.focus();
  };

  function startQuiz() {
    questionIndex = 0;
    answers = [];
    showQuestion();
  }

  quizOpeners.forEach((button) => {
    button.addEventListener("click", () => {
      startQuiz();
      quiz.showModal();
    });
  });

  quiz.querySelectorAll("[data-quiz-close]").forEach((button) => {
    button.addEventListener("click", () => quiz.close());
  });

  quiz.addEventListener("click", (event) => {
    if (event.target === quiz) quiz.close();
  });
});
