document.addEventListener("DOMContentLoaded", () => {
  const packs = [...document.querySelectorAll(".pack")];
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const formatPrice = (value) => `${new Intl.NumberFormat("en-DZ").format(value)} DA`;

  // catalog.js is the single place to change a price.
  document.querySelectorAll(".item__check").forEach((check) => {
    const product = (window.PureGlowHaircare || []).find((entry) => entry.id === check.dataset.id);
    if (!product) return;
    check.dataset.price = product.price;
    check.closest(".item__label").querySelector(".item__price").textContent = formatPrice(product.price);
  });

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
      selected().forEach(({ dataset }) => {
        window.PureGlowBag.add({ id: dataset.id, name: dataset.name, price: Number(dataset.price) });
      });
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

  // Only this page's dialogs: the shared bag and search close themselves.
  document.querySelectorAll("dialog.modal").forEach((dialog) => {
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

  // A search result opens this page with ?product=id: show that product.
  const requested = new URLSearchParams(window.location.search).get("product");
  const found = [...document.querySelectorAll(".item__check")].find((check) => check.dataset.id === requested);
  if (found) {
    showPacks(found.closest(".pack").dataset.type);
    found.closest(".item__label").classList.add("is-found");
    found.focus({ preventScroll: true });
    found.scrollIntoView({ block: "center" });
  }
});
