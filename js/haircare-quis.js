document.addEventListener("DOMContentLoaded", () => {
  const quiz = document.getElementById("quiz");
  const quizBody = document.getElementById("quiz-body");

  // The first question carries the most points: it is the customer's main concern.
  const questions = [
    {
      text: "What bothers you most about your hair?",
      options: [
        { label: "My roots get greasy quickly", scores: { oily: 3 } },
        { label: "It feels rough, dull or thirsty", scores: { dry: 3 } },
        { label: "It breaks or has split ends", scores: { damaged: 3 } },
        { label: "Frizz, or curls that lose their shape", scores: { curly: 3 } }
      ]
    },
    {
      text: "How does your hair look when it dries naturally?",
      options: [
        { label: "Straight", scores: {} },
        { label: "Wavy", scores: { curly: 1 } },
        { label: "Curly or coily", scores: { curly: 2 } }
      ]
    },
    {
      text: "Which sounds most like you?",
      options: [
        { label: "I colour, bleach or heat-style often", scores: { damaged: 2 } },
        { label: "I need to wash it every day or two", scores: { oily: 2 } },
        { label: "My ends feel dry even after conditioner", scores: { dry: 2 } },
        { label: "None of these", scores: {} }
      ]
    }
  ];

  const results = {
    oily: { pack: "Oily hair pack", text: "Clay and AHA care for an oily scalp." },
    dry: { pack: "Dry hair pack", text: "Glycerol and coconut oil care for dry hair." },
    damaged: { pack: "Damaged hair pack", text: "Peptide bonder and amino acid care for damaged hair." },
    curly: { pack: "Curly hair pack", text: "Moisture care for curls and coils." }
  };

  let answers = [];
  const resultKey = "pureglow-hair-result";
  const lastResult = document.getElementById("last-result");
  const lastResultButton = lastResult.querySelector("button");

  const showLastResult = (type) => {
    if (!Object.hasOwn(results, type)) return;
    lastResultButton.textContent = results[type].pack;
    lastResultButton.dataset.type = type;
    lastResult.hidden = false;
  };

  // Remembering the result is a convenience only, so blocked storage is ignored.
  const rememberResult = (type) => {
    showLastResult(type);
    try {
      localStorage.setItem(resultKey, type);
    } catch {
      // The result stays visible until the page is closed.
    }
  };

  lastResultButton.addEventListener("click", () => window.haircare.openPack(lastResultButton.dataset.type));
  try {
    showLastResult(localStorage.getItem(resultKey));
  } catch {
    // No saved result to show.
  }

  const createElement = (tag, className, content) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content) element.textContent = content;
    return element;
  };

  const createButton = (className, label, onClick) => {
    const button = createElement("button", className, label);
    button.type = "button";
    button.addEventListener("click", onClick);
    return button;
  };

  const createTitle = (text) => {
    const title = createElement("h2", "modal__title", text);
    title.id = "quiz-title";
    title.tabIndex = -1;
    return title;
  };

  const findMatch = () => {
    const totals = { oily: 0, dry: 0, damaged: 0, curly: 0 };
    answers.forEach((answer) => {
      Object.entries(answer.scores).forEach(([type, points]) => { totals[type] += points; });
    });
    const highest = Math.max(...Object.values(totals));
    // On a tie, the main concern from question 1 wins.
    const mainConcern = Object.keys(answers[0].scores)[0];
    return totals[mainConcern] === highest ? mainConcern : Object.keys(totals).find((type) => totals[type] === highest);
  };

  const goToPack = (type) => {
    quiz.close();
    window.haircare.openPack(type);
  };

  const showResult = () => {
    const match = findMatch();
    rememberResult(match);
    const title = createTitle(`Your match: ${results[match].pack}`);
    const reasons = answers.filter((answer) => answer.scores[match]).map((answer) => `“${answer.label}”`);
    const actions = createElement("div", "quiz__actions");
    actions.append(
      createButton("btn btn--solid", "See my pack", () => goToPack(match)),
      createButton("quiz__link", "Retake the quiz", startQuiz),
      createButton("quiz__link", "Show all packs", () => {
        quiz.close();
        window.haircare.showPacks("all");
        document.getElementById("packs").scrollIntoView();
      })
    );
    quizBody.replaceChildren(title, createElement("p", "quiz__text", results[match].text));
    quizBody.append(createElement("p", "quiz__text", `Because you chose: ${reasons.join(" and ")}.`));
    if (match !== "curly" && answers[1].scores.curly === 2) {
      quizBody.append(createElement("p", "quiz__text", "You also have curls, so take a look at the Curly hair pack."));
    }
    quizBody.append(actions);
    title.focus();
  };

  const showQuestion = () => {
    const question = questions[answers.length];
    const title = createTitle(question.text);
    const options = createElement("div", "quiz__options");
    question.options.forEach((option) => {
      options.append(createButton("quiz__option", option.label, () => {
        answers.push(option);
        if (answers.length < questions.length) showQuestion();
        else showResult();
      }));
    });
    quizBody.replaceChildren(createElement("p", "quiz__step", `Question ${answers.length + 1} of ${questions.length}`), title, options);
    if (answers.length > 0) {
      const actions = createElement("div", "quiz__actions");
      actions.append(createButton("quiz__link", "Back", () => {
        answers.pop();
        showQuestion();
      }));
      quizBody.append(actions);
    }
    title.focus();
  };

  function startQuiz() {
    answers = [];
    showQuestion();
  }

  document.querySelectorAll("[data-quiz-open]").forEach((button) => {
    button.addEventListener("click", () => {
      quiz.showModal();
      startQuiz();
    });
  });

  // The home page links here with ?quiz=1.
  if (new URLSearchParams(window.location.search).get("quiz") === "1") {
    quiz.showModal();
    startQuiz();
  }
});
