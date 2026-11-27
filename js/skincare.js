const IMAGE_BASE = "../assets/images/skincare/";
const formatPrice = (price) => price == null ? "Price pending" : `${new Intl.NumberFormat("en-DZ").format(price)} DA`;
const STEPS = ["Cleanse", "Tone", "Treat", "Hydrate", "Protect"];
const BRANDS = ["The Ordinary", "Clarins"];
const SKIN_TYPES = ["dry", "oily", "combination", "normal"];

const PRODUCTS = window.PureGlowCatalog;

const SUNSCREEN_REASON = "Daily protection from UV and pollution. Apply it as the last step of your morning routine.";

const ROUTINES = {
  dry: [
    { id: "squalane-cleanser", reason: "Cleanses without stripping the skin barrier, so dry skin stays comfortable." },
    { id: "hydrating-toning-lotion", reason: "An optional step that adds hydration and comfort before your serum." },
    { id: "hyaluronic-acid-b5-serum", reason: "Draws moisture into the skin. Follow it with a moisturizer." },
    { id: "hydra-essentiel-silky-cream", reason: "A rich cream that keeps dry skin comfortable through the day." },
    { id: "uv-plus-spf50", note: "Morning", reason: SUNSCREEN_REASON },
  ],
  oily: [
    { id: "purifying-foaming-cleanser", reason: "A foaming cleanser made for combination-to-oily skin." },
    { id: "niacinamide-zinc-serum", reason: "Aimed at visible oiliness, blemishes and pores. Stop using it if your skin becomes irritated." },
    {
      id: "nmf-beta-glucan-gel",
      reason: "A lightweight gel moisturizer. Oily skin still needs a moisturizer.",
      alternative: { id: "hydra-essentiel-matte-gel", text: "If you need extra hydration, add" },
    },
    { id: "uv-plus-spf50", note: "Morning", reason: SUNSCREEN_REASON },
  ],
  combination: [
    { id: "squalane-cleanser", reason: "Removes makeup and dirt gently, without over-drying the drier areas." },
    { id: "niacinamide-zinc-serum", reason: "Aimed at oiliness and pores in the oilier areas. Stop using it if your skin becomes irritated." },
    { id: "nmf-beta-glucan-gel", reason: "Lightweight gel hydration that suits combination skin." },
    { id: "hydra-essentiel-matte-gel", reason: "Adds a light layer of moisture while controlling shine." },
    { id: "uv-plus-spf50", note: "Morning", reason: SUNSCREEN_REASON },
  ],
  normal: [
    { id: "squalane-cleanser", reason: "A gentle daily cleanser that removes makeup and dirt." },
    { id: "hyaluronic-acid-b5-serum", reason: "Adds hydration to balanced skin. Follow it with a moisturizer." },
    { id: "nmf-ha-moisturizer", reason: "An everyday cream that supports surface hydration." },
    { id: "uv-plus-spf50", note: "Morning", reason: SUNSCREEN_REASON },
  ],
  sensitive: [
    { id: "squalane-cleanser", note: "Only if tolerated", reason: "A gentle cleanser that does not strip the skin barrier. Stop if your skin stings or reddens." },
    { id: "nmf-beta-glucan-gel", note: "Only if tolerated", reason: "Lightweight, simple hydration. Patch test it before regular use." },
    {
      step: "Protect",
      title: "A sunscreen you already tolerate",
      note: "Morning",
      reason: "Choose a broad-spectrum formula that has not irritated your skin before. We do not assume our SPF 50 suits every sensitive skin.",
    },
  ],
};

const QUESTIONS = [
  {
    key: "skin",
    text: "What is your skin type?",
    options: [
      { label: "Dry", value: "dry" },
      { label: "Oily", value: "oily" },
      { label: "Combination", value: "combination" },
      { label: "Normal", value: "normal" },
    ],
  },
  {
    key: "sensitive",
    text: "Is your skin sensitive?",
    options: [
      { label: "Yes", detail: "My skin often reacts, stings or reddens easily.", value: true },
      { label: "No", detail: "My skin usually tolerates products well.", value: false },
    ],
  },
];

const SENSITIVE_EXCLUSIONS = "Glycolic Acid 7%, Niacinamide 10% + Zinc 1%, Clarins Double Serum and fragranced products are left out of sensitive-skin routines.";
const SENSITIVE_GUIDANCE = "If you have persistent burning, eczema, rosacea, swelling or a known allergy, speak to a dermatologist or pharmacist before starting new products.";
const DISCLAIMER = "This quiz is a product-discovery guide, not medical advice. Patch test new products on a small area first and stop using one if it irritates your skin.";

document.addEventListener("DOMContentLoaded", () => {
  const catalog = document.getElementById("catalog");
  const catalogTitle = document.getElementById("catalog-title");
  const grid = document.getElementById("product-grid");
  const status = document.getElementById("catalog-status");
  const stepFilters = document.getElementById("step-filters");
  const brandFilters = document.getElementById("brand-filters");
  const banner = document.getElementById("rec-banner");
  const bannerTitle = document.getElementById("rec-title");
  const bannerNote = document.getElementById("rec-note");
  const resetButton = document.getElementById("reset-filters");
  const dialog = document.getElementById("skin-quiz");
  const quizBody = document.getElementById("skin-quiz-body");
  const quizOpeners = document.querySelectorAll("[data-quiz-open]");

  if (!catalog || !grid || !status || !stepFilters || !brandFilters || !banner || !dialog || !quizBody) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const productById = new Map(PRODUCTS.map((product) => [product.id, product]));
  const state = { step: "all", brand: "all", rec: null };

  const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const suitabilityLabel = (product) => {
    const types = SKIN_TYPES.filter((type) => product.skinTypes.includes(type));
    return types.length === SKIN_TYPES.length ? "All skin types" : types.map(capitalize).join(", ");
  };

  const tiltMedia = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const bindTilt = (card) => {
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
      card.classList.remove("is-tilting");
    };
    card.addEventListener("pointermove", (event) => {
      if (!tiltMedia.matches || event.pointerType !== "mouse") return reset();
      cancelAnimationFrame(frame);
      const rect = card.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      frame = requestAnimationFrame(() => {
        if (!tiltMedia.matches) return reset();
        card.classList.add("is-tilting");
        card.style.setProperty("--rx", `${-y * 5}deg`);
        card.style.setProperty("--ry", `${x * 5}deg`);
      });
    });
    card.addEventListener("pointerleave", reset);
    card.addEventListener("pointercancel", reset);
  };

  const createCard = (product, note) => {
    const card = el("article", "tilt-card product");
    card.id = product.id;
    card.tabIndex = -1;

    const media = el("div", "product__media tilt-card__media");
    const image = document.createElement("img");
    image.className = "tilt-card__image";
    image.addEventListener("error", () => media.classList.add("is-missing"));
    image.src = IMAGE_BASE + product.image;
    image.alt = `${product.brand} ${product.name}`;
    image.width = 600;
    image.height = 600;
    image.loading = "lazy";
    media.append(image, el("span", "step-badge product__badge", product.step));

    const info = el("div", "product__info");
    info.append(el("p", "product__brand", product.brand), el("h3", "product__name", product.name), el("p", "product__text", product.description));

    const tags = el("div", "product__tags");
    tags.append(el("span", "tag", suitabilityLabel(product)));
    if (product.sensitiveSafe) tags.append(el("span", "tag", "Sensitive skin: if tolerated"));
    if (product.isOptional) tags.append(el("span", "tag tag--note", "Optional"));
    if (note) tags.append(el("span", "tag tag--note", note));

    const buy = el("div", "product__buy");
    const add = el("button", "btn btn--solid btn--small", "Add to bag");
    add.type = "button";
    add.setAttribute("aria-label", `Add ${product.name} to bag`);
    add.addEventListener("click", () => window.PureGlowBag.add(product));
    buy.append(el("strong", "product__price", formatPrice(product.price)), add);
    if (product.size) info.append(el("p", "product__size", product.size));

    info.append(tags, buy);
    card.append(media, info);
    bindTilt(card);
    return card;
  };

  const createEmptyMessage = () => {
    const message = el("div", "catalog__empty");
    const showAll = el("button", "btn btn--solid btn--small", "Show all products");
    showAll.type = "button";
    showAll.addEventListener("click", resetCatalog);
    message.append(el("p", "", "No products match this step and brand together."), showAll);
    return message;
  };

  const visibleEntries = () => {
    if (state.rec) return state.rec.entries;
    return PRODUCTS
      .filter((product) => (state.step === "all" || product.step === state.step) && (state.brand === "all" || product.brand === state.brand))
      .map((product) => ({ product }));
  };

  const syncFilters = () => {
    document.querySelectorAll(".catalog__filter").forEach((button) => {
      const isActive = !state.rec && state[button.dataset.facet] === button.dataset.value;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  };

  const syncBanner = () => {
    banner.hidden = !state.rec;
    if (!state.rec) return;
    bannerTitle.textContent = `Your routine: ${state.rec.profile}`;
    bannerNote.textContent = state.rec.note;
  };

  const render = () => {
    const entries = visibleEntries();
    grid.replaceChildren(...entries.map(({ product, note }) => createCard(product, note)));
    if (!entries.length) grid.append(createEmptyMessage());
    status.textContent = state.rec
      ? `Showing your routine: ${entries.length} products, in routine order.`
      : `Showing ${entries.length} of ${PRODUCTS.length} products.`;
    syncFilters();
    syncBanner();
  };

  function resetCatalog() {
    state.step = "all";
    state.brand = "all";
    state.rec = null;
    render();
  }

  const buildFilters = (container, facet, allLabel, values) => {
    [["all", allLabel], ...values.map((value) => [value, value])].forEach(([value, label]) => {
      const button = el("button", "catalog__filter", label);
      button.type = "button";
      button.dataset.facet = facet;
      button.dataset.value = value;
      button.addEventListener("click", () => {
        state.rec = null;
        state[facet] = value;
        render();
      });
      container.append(button);
    });
  };

  const goToCatalog = () => {
    catalogTitle.focus({ preventScroll: true });
    catalog.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  const routineEntries = (routine) =>
    routine.flatMap((item) => {
      if (!item.id) return [];
      const entries = [{ product: productById.get(item.id), note: item.note }];
      if (item.alternative) entries.push({ product: productById.get(item.alternative.id), note: "Extra hydration option" });
      return entries;
    });

  const applyRoutine = (profile, routine) => {
    const advice = routine.find((item) => !item.id);
    state.step = "all";
    state.brand = "all";
    state.rec = {
      profile,
      entries: routineEntries(routine),
      note: advice
        ? `Also: ${advice.title.charAt(0).toLowerCase()}${advice.title.slice(1)}.`
        : "Optional steps are marked. Products are shown in routine order.",
    };
    dialog.close();
    render();
    goToCatalog();
  };

  const quiz = { index: 0, answers: {} };

  const createTitle = (text) => {
    const title = el("h2", "skin-quiz__title", text);
    title.id = "skin-quiz-title";
    title.tabIndex = -1;
    return title;
  };

  const showQuestion = () => {
    const question = QUESTIONS[quiz.index];
    quizBody.replaceChildren();

    quizBody.append(el("p", "skin-quiz__step", `Question ${quiz.index + 1} of ${QUESTIONS.length}`));
    const bar = el("div", "skin-quiz__bar");
    const fill = el("span");
    fill.style.width = `${((quiz.index + 1) / QUESTIONS.length) * 100}%`;
    bar.append(fill);
    quizBody.append(bar);

    const title = createTitle(question.text);
    quizBody.append(title);

    const options = el("div", "skin-quiz__options");
    question.options.forEach((option) => {
      const button = el("button", "skin-quiz__option");
      button.type = "button";
      button.append(el("strong", "", option.label));
      if (option.detail) button.append(el("span", "", option.detail));
      button.addEventListener("click", () => {
        quiz.answers[question.key] = option.value;
        quiz.index += 1;
        quiz.index < QUESTIONS.length ? showQuestion() : showResult();
      });
      options.append(button);
    });
    quizBody.append(options);
    title.focus();
  };

  const createRoutineItem = (item) => {
    const product = item.id ? productById.get(item.id) : null;
    const listItem = el("li", "routine__item");
    const content = el("div", "routine__content");

    const name = el("p", "routine__name");
    if (product) name.append(el("span", "routine__brand", product.brand), el("span", "", product.name));
    else name.append(el("span", "", item.title));

    const meta = el("p", "routine__meta");
    meta.append(el("span", "step-badge", product ? product.step : item.step));
    if (product && product.isOptional) meta.append(el("span", "tag tag--note", "Optional"));
    if (item.note) meta.append(el("span", "tag tag--note", item.note));

    content.append(name, meta, el("p", "routine__reason", item.reason));

    if (item.alternative) {
      const alternative = productById.get(item.alternative.id);
      content.append(el("p", "routine__reason", `${item.alternative.text} ${alternative.brand} ${alternative.name}.`));
    }

    listItem.append(content);
    return listItem;
  };

  const showResult = () => {
    const { skin, sensitive } = quiz.answers;
    const routine = sensitive ? ROUTINES.sensitive : ROUTINES[skin];
    const profile = `${capitalize(skin)} + ${sensitive ? "Sensitive" : "Not sensitive"}`;

    quizBody.replaceChildren();
    quizBody.append(el("p", "skin-quiz__step", "Your result"));

    const title = createTitle(profile);
    quizBody.append(title);

    quizBody.append(
      el(
        "p",
        "skin-quiz__text",
        sensitive
          ? "Because your skin is sensitive, this routine stays conservative and skips strong exfoliants and active serums."
          : "Steps run in order from cleanse to protect. Optional steps are marked."
      )
    );

    const list = el("ol", "routine");
    routine.forEach((item) => list.append(createRoutineItem(item)));
    quizBody.append(list);

    if (sensitive) {
      quizBody.append(el("p", "skin-quiz__text", SENSITIVE_EXCLUSIONS), el("p", "skin-quiz__text", SENSITIVE_GUIDANCE));
    }
    quizBody.append(el("p", "skin-quiz__note", DISCLAIMER));

    const actions = el("div", "skin-quiz__actions");
    const show = el("button", "btn btn--solid", "Show these in the catalog");
    show.type = "button";
    show.addEventListener("click", () => applyRoutine(profile, routine));
    const retake = el("button", "skin-quiz__link", "Retake the quiz");
    retake.type = "button";
    retake.addEventListener("click", startQuiz);
    const showAll = el("button", "skin-quiz__link", "Show all products");
    showAll.type = "button";
    showAll.addEventListener("click", () => {
      dialog.close();
      resetCatalog();
      goToCatalog();
    });
    actions.append(show, retake, showAll);
    quizBody.append(actions);
    title.focus();
  };

  function startQuiz() {
    quiz.index = 0;
    quiz.answers = {};
    showQuestion();
  }

  buildFilters(stepFilters, "step", "All steps", STEPS);
  buildFilters(brandFilters, "brand", "All brands", BRANDS);
  resetButton.addEventListener("click", () => {
    resetCatalog();
    goToCatalog();
  });
  const params = new URLSearchParams(location.search);
  const requestedBrand = { "the-ordinary": "The Ordinary", clarins: "Clarins" }[params.get("brand")];
  if (requestedBrand && BRANDS.includes(requestedBrand)) state.brand = requestedBrand;
  const target = params.get("product");
  if (productById.has(target)) { state.brand = "all"; state.step = "all"; }
  render();
  if (productById.has(target)) requestAnimationFrame(() => {
    const card = document.getElementById(target);
    card.focus({preventScroll: true});
    card.scrollIntoView({block: "center", behavior: "instant"});
  });

  if (typeof dialog.showModal !== "function") {
    quizOpeners.forEach((button) => (button.hidden = true));
  } else {
    quizOpeners.forEach((button) =>
      button.addEventListener("click", () => {
        startQuiz();
        dialog.showModal();
      })
    );
    const openRequestedQuiz = () => { startQuiz(); dialog.showModal(); };
    if (window.PureGlowQuiz) window.PureGlowQuiz.connect(openRequestedQuiz);
    else if (params.get("quiz") === "1") openRequestedQuiz();
    dialog.querySelectorAll("[data-quiz-close]").forEach((button) => button.addEventListener("click", () => dialog.close()));
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

});
