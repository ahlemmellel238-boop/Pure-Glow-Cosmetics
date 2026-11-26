document.addEventListener("DOMContentLoaded", () => {
  const packs = [...document.querySelectorAll(".pack")];
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const bagDialog = document.getElementById("bag");
  const bagList = document.getElementById("bag-list");
  const bagEmpty = document.getElementById("bag-empty");
  const bagTotal = document.getElementById("bag-total");
  const bagCount = document.getElementById("bag-count");
  const toast = document.getElementById("toast");
  const storageKey = "pureglow-bag";
  let toastTimer;

  const formatPrice = (value) => `${value.toLocaleString("en-US")} DZD`;

  // Storage can be blocked (private mode), so the bag must also work without it.
  const loadBag = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  };
  const saveBag = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(bag));
    } catch {
      // The bag stays in memory until the page is closed.
    }
  };
  let bag = loadBag();

  const renderBag = () => {
    const count = bag.reduce((sum, item) => sum + item.quantity, 0);
    const total = bag.reduce((sum, item) => sum + item.price * item.quantity, 0);

    bagCount.textContent = count;
    bagCount.hidden = count === 0;
    bagCount.parentElement.setAttribute("aria-label", `Shopping bag, ${count} items`);
    bagEmpty.hidden = count > 0;
    bagTotal.hidden = count === 0;
    bagTotal.textContent = `Total: ${formatPrice(total)}`;

    bagList.replaceChildren(...bag.map(createBagRow));
  };

  // Rows are rebuilt after every change, so keyboard focus is moved back to the control that was used.
  const updateBag = (focusSelector) => {
    saveBag();
    renderBag();
    const target = focusSelector && bagList.querySelector(focusSelector);
    (target && !target.disabled ? target : document.getElementById("bag-title")).focus();
  };

  const createBagButton = (item, action, className, text, label, onClick) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.dataset.key = `${action}-${item.id}`;
    button.setAttribute("aria-label", `${label} ${item.name}`);
    button.addEventListener("click", onClick);
    return button;
  };

  const createBagRow = (item) => {
    const row = document.createElement("li");
    row.className = "bag__row";
    const name = document.createElement("span");
    name.className = "bag__name";
    name.textContent = `${item.name} (${formatPrice(item.price * item.quantity)})`;

    const changeQuantity = (step, action) => () => {
      item.quantity += step;
      updateBag(`[data-key="${action}-${item.id}"]`);
    };
    const less = createBagButton(item, "less", "bag__step", "−", "Remove one", changeQuantity(-1, "less"));
    less.disabled = item.quantity === 1;
    const quantity = document.createElement("span");
    quantity.textContent = item.quantity;
    const more = createBagButton(item, "more", "bag__step", "+", "Add one more", changeQuantity(1, "more"));
    const remove = createBagButton(item, "remove", "quiz__link", "Remove", "Remove", () => {
      bag = bag.filter((entry) => entry.id !== item.id);
      updateBag();
    });

    const controls = document.createElement("span");
    controls.className = "bag__controls";
    controls.append(less, quantity, more, remove);
    row.append(name, controls);
    return row;
  };

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3000);
  };

  packs.forEach((pack) => {
    const checks = [...pack.querySelectorAll(".item__check")];
    const total = pack.querySelector(".pack__total strong");
    const addButton = pack.querySelector(".pack__add");
    const selected = () => checks.filter((check) => check.checked);

    const updatePack = () => {
      const chosen = selected();
      total.textContent = formatPrice(chosen.reduce((sum, check) => sum + Number(check.dataset.price), 0));
      addButton.disabled = chosen.length === 0;

      if (chosen.length === checks.length) addButton.textContent = "Add full pack to bag";
      else if (chosen.length === 0) addButton.textContent = "Select a product";
      else addButton.textContent = `Add ${chosen.length} ${chosen.length === 1 ? "product" : "products"} to bag`;
    };

    checks.forEach((check) => check.addEventListener("change", updatePack));

    addButton.addEventListener("click", () => {
      const chosen = selected();
      chosen.forEach(({ dataset }) => {
        const existing = bag.find((item) => item.id === dataset.id);
        if (existing) existing.quantity += 1;
        else bag.push({ id: dataset.id, name: dataset.name, price: Number(dataset.price), quantity: 1 });
      });
      saveBag();
      renderBag();
      showToast(`${chosen.length} ${chosen.length === 1 ? "product" : "products"} added to your bag`);
    });

    updatePack();

    const image = pack.querySelector(".pack__media img");
    const showMissing = () => {
      image.parentElement.classList.add("is-missing");
      image.replaceWith("Photo coming soon");
    };
    image.addEventListener("error", showMissing);
    if (image.complete && image.naturalWidth === 0 && image.loading !== "lazy") showMissing();
  });

  // Shared with haircare-quis.js: "all" shows every pack, a hair type shows only that pack.
  const showPacks = (type, isQuizMatch = false) => {
    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === type;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    packs.forEach((pack) => {
      const isMatch = isQuizMatch && pack.dataset.type === type;
      pack.hidden = type !== "all" && pack.dataset.type !== type;
      pack.classList.toggle("is-match", isMatch);
      pack.querySelector(".pack__match").hidden = !isMatch;
    });
  };

  const openPack = (type) => {
    showPacks(type, true);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`pack-${type}`).scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    document.getElementById(`pack-${type}-title`).focus({ preventScroll: true });
  };
  window.haircare = { showPacks, openPack };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => showPacks(button.dataset.filter));
  });

  document.querySelector("[data-bag-open]").addEventListener("click", () => bagDialog.showModal());

  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      // A click on the backdrop lands on the dialog itself, outside its box.
      const box = dialog.getBoundingClientRect();
      const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
      if (event.target === dialog && outside) dialog.close();
    });
  });

  // Photos are hidden only when this script can reveal them again.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion && "IntersectionObserver" in window) {
    const photoObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.2 });

    document.querySelectorAll(".pack__media").forEach((photo) => {
      photo.classList.add("will-reveal");
      photoObserver.observe(photo);
    });
  }

  renderBag();
});
