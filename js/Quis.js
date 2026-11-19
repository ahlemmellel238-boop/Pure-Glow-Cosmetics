/* =====================================================================
   Pure Glow Cosmetics — js/quiz.js
   The small "Find your routine" quiz. It only answers one question:
   does this customer want SKINCARE, MAKEUP or HAIRCARE?

   HOW TO EDIT
   - Change questions / answers / results in the QUIZ object below.
   - Every answer has a `result` of "skincare", "makeup" or "haircare".
   - The category picked most often wins. On a tie, the category of the
     customer's first answer wins.
   - Add or remove questions freely: the quiz adapts automatically.
   ===================================================================== */

const QUIZ = {
  questions: [
    {
      text: "Which shelf would you walk to first?",
      options: [
        { label: "Creams and serums",       result: "skincare" },
        { label: "Lipsticks and palettes",  result: "makeup" },
        { label: "Shampoos and hair masks", result: "haircare" },
      ],
    },
    {
      text: "How would you like to feel after getting ready?",
      options: [
        { label: "Polished and ready to go out",    result: "makeup" },
        { label: "Fresh and comfortable in my skin", result: "skincare" },
        { label: "Like my hair is finally behaving", result: "haircare" },
      ],
    },
    {
      text: "You have a free evening. What do you do?",
      options: [
        { label: "Pamper my hair",            result: "haircare" },
        { label: "Try a new makeup look",     result: "makeup" },
        { label: "Take my time with skincare", result: "skincare" },
      ],
    },
  ],

  results: {
    skincare: {
      title: "Start with skincare",
      text: "Cleansers, serums and moisturisers from different brands are waiting for you.",
      button: "Shop skincare",
      url: "pages/skincare.html",
    },
    makeup: {
      title: "Start with makeup",
      text: "Lips, eyes and face: find the products for your next look.",
      button: "Shop makeup",
      url: "pages/makeup.html",
    },
    haircare: {
      title: "Start with haircare",
      text: "Shampoos, masks and styling products to keep your hair happy.",
      button: "Shop haircare",
      url: "pages/haircare.html",
    },
  },
};

/* ---------- Quiz behaviour (no need to edit below) ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const dialog = document.getElementById("quiz");
  const body = document.getElementById("quiz-body");
  const openers = document.querySelectorAll("[data-quiz-open]");
  if (!dialog || !body || openers.length === 0) return;

  // Very old browsers without <dialog>: hide the quiz buttons instead of breaking
  if (typeof dialog.showModal !== "function") {
    openers.forEach((button) => (button.hidden = true));
    return;
  }

  let step = 0;
  let answers = [];                          // the `result` picked for each question

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const winner = () => {
    const score = {};
    answers.forEach((r) => (score[r] = (score[r] || 0) + 1));
    const best = Math.max(...Object.values(score));
    return answers.find((r) => score[r] === best);    // tie → earliest answer
  };

  const showQuestion = () => {
    const question = QUIZ.questions[step];
    body.replaceChildren();

    body.append(el("p", "quiz__step", `Question ${step + 1} of ${QUIZ.questions.length}`));
    const bar = el("div", "quiz__bar");
    const fill = el("span");
    fill.style.width = (step / QUIZ.questions.length) * 100 + "%";
    bar.append(fill);
    body.append(bar);

    const title = el("h2", "quiz__title", question.text);
    title.id = "quiz-title";
    title.tabIndex = -1;
    body.append(title);

    const list = el("div", "quiz__options");
    question.options.forEach((option) => {
      const button = el("button", "quiz__option", option.label);
      button.type = "button";
      button.addEventListener("click", () => {
        answers.push(option.result);
        step += 1;
        step < QUIZ.questions.length ? showQuestion() : showResult();
      });
      list.append(button);
    });
    body.append(list);
    title.focus();
  };

  const showResult = () => {
    const result = QUIZ.results[winner()];
    body.replaceChildren();

    const title = el("h2", "quiz__title", result.title);
    title.id = "quiz-title";
    title.tabIndex = -1;
    body.append(title, el("p", "quiz__text", result.text));

    const actions = el("div", "quiz__actions");
    const link = el("a", "btn btn--solid", result.button);
    link.href = result.url;
    const retry = el("button", "quiz__retry", "Take the quiz again");
    retry.type = "button";
    retry.addEventListener("click", start);
    actions.append(link, retry);
    body.append(actions);
    title.focus();
  };

  const start = () => { step = 0; answers = []; showQuestion(); };

  openers.forEach((button) =>
    button.addEventListener("click", () => { start(); dialog.showModal(); })
  );
  dialog.querySelectorAll("[data-quiz-close]").forEach((button) =>
    button.addEventListener("click", () => dialog.close())
  );
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });  // click outside
});
