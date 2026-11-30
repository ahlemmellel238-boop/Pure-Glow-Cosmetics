
// ======================================
// PURE GLOW - MAKEUP COLLECTION
// Rare Beauty & Rhode
// ======================================

// 1. Product database

const makeupProducts = [
    {
        id: "rare-blush",
        name: "Soft Pinch Liquid Blush",
        brand: "Rare Beauty",
        category: "face",
        price: 6500,
        image: "blush rare beauty.jpeg",
        shades: ["Hope", "Happy", "Joy", "Believe"],
        colors: ["#C9868E", "#E779A0", "#E88B62", "#A45B78"]
    },
    {
        id: "rare-lipoil",
        name: "Soft Pinch Tinted Lip Oil",
        brand: "Rare Beauty",
        category: "lips",
        price: 5800,
        image: "soft pinch tinted lip oil.avif",
        shades: ["Hope", "Honesty", "Delight", "Wonder"],
        colors: ["#BC7B85", "#AD7965", "#945E53", "#AA5069"]
    },
    {
        id: "rare-highlighter",
        name: "Positive Light Highlighter",
        brand: "Rare Beauty",
        category: "face",
        price: 7200,
        image: "positive light highlighter.avif",
        shades: ["Exhilarate", "Enlighten", "Flaunt"],
        colors: ["#E5C99D", "#F0E1CF", "#C69A69"]
    },
    {
        id: "rare-lipstick",
        name: "Kind Words Matte Lipstick",
        brand: "Rare Beauty",
        category: "lips",
        price: 5900,
        image: "kind words matte lipstick.jpeg",
        shades: ["Humble", "Talented", "Bold"],
        colors: ["#C88C89", "#B48672", "#994D45"]
    },
    {
        id: "rare-mascara",
        name: "Perfect Strokes Mascara",
        brand: "Rare Beauty",
        category: "eyes",
        price: 5500,
        image: "perfect strokes mascara.jpeg",
        shades: ["Black"],
        colors: ["#222222"]
    },
    {
        id: "rare-brow",
        name: "Brow Harmony Precision Pencil",
        brand: "Rare Beauty",
        category: "brows",
        price: 4800,
        image: "brow harmony precision pencil.webp",
        shades: ["Soft Brown", "Medium Brown", "Deep Brown"],
        colors: ["#A27B60", "#76523E", "#432E25"]
    },
    {
        id: "rhode-blush",
        name: "Pocket Blush",
        brand: "Rhode",
        category: "face",
        price: 7500,
        image: "pocket blush.jpg",
        shades: ["Piggy", "Freckle", "Sleepy Girl", "Spicy Marg"],
        colors: ["#E9A0B5", "#BB806C", "#B17A8C", "#C85D48"]
    },
    {
        id: "rhode-liptint",
        name: "Peptide Lip Tint",
        brand: "Rhode",
        category: "lips",
        price: 5900,
        image: "peptide lip tint.jpg",
        shades: ["Ribbon", "Toast", "Raspberry Jelly", "Espresso"],
        colors: ["#E2ADB7", "#AE8070", "#943F60", "#67463C"]
    },
    {
        id: "rhode-treatment",
        name: "Peptide Lip Treatment",
        brand: "Rhode",
        category: "lips",
        price: 5200,
        image: "peptide lip treatment.jpeg",
        shades: ["Unscented", "Vanilla", "Salted Caramel"],
        colors: ["#D8D5D1", "#EADBC5", "#BC8C65"]
    }
];

// 2. HTML elements

const productGrid = document.getElementById("makeup-products");
const productCount = document.getElementById("product-count");
const searchInput = document.getElementById("makeup-search");
const sortSelect = document.getElementById("makeup-sort");
const brandSelect = document.getElementById("makeup-brand");

const categoryButtons = document.querySelectorAll(
    ".makeup-categories .category-btn"
);

let selectedCategory = "all";
let selectedShades = {};

// 3. Save favorite products

let favorites = [];

try {
    favorites = JSON.parse(
        localStorage.getItem("makeup-favorites") || "[]"
    );

    if (!Array.isArray(favorites)) {
        favorites = [];
    }
} catch {
    favorites = [];
}

// 4. Display products

function displayProducts(products) {

    productGrid.innerHTML = "";

    productCount.textContent =
        products.length + " products found";

    if (products.length === 0) {
        productGrid.innerHTML = "<p>No products found.</p>";
        return;
    }

    products.forEach(function(product) {

        const shadeIndex = selectedShades[product.id] || 0;

        const isFavorite = favorites.includes(product.id);

        const shadeButtons = product.shades.map(function(shade, index) {

            return `
                <button
                    type="button"
                    class="makeup-shade ${index === shadeIndex ? "selected" : ""}"
                    style="--shade-color: ${product.colors[index]}"
                    data-index="${index}"
                    title="${shade}"
                    aria-label="${shade}"
                    aria-pressed="${index === shadeIndex}">
                </button>
            `;

        }).join("");

        productGrid.innerHTML += `

            <article class="makeup-product-card"
                     data-id="${product.id}">

                <div class="makeup-product-image">

                    <img
                        src="../assets/images/makeup/${product.image}"
                        alt="${product.name}"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='../assets/images/editorial/makeup-editorial.webp';"
                    >

                    <button type="button"
                            class="makeup-favorite ${isFavorite ? "liked" : ""}"
                            aria-label="Favorite ${product.name}"
                            aria-pressed="${isFavorite}">
                        ${isFavorite ? "♥" : "♡"}
                    </button>

                </div>

                <div class="makeup-product-info">

                    <span class="makeup-product-brand">
                        ${product.brand}
                    </span>

                    <h3>${product.name}</h3>


                    <h3>${product.name}</h3>

${["rare-blush", "rhode-liptint"].includes(product.id)
    ? `<button type="button"
               class="makeup-view-details"
               data-product="${product.id}">
           Discover Product →
       </button>`
    : ""}

                    <p class="makeup-price">
                        ${product.price.toLocaleString("en-DZ")} DA
                    </p>

                    <p class="makeup-shade-name">
                        ${product.shades[shadeIndex]}
                    </p>

                    <div class="makeup-shades">
                        ${shadeButtons}
                    </div>

                    <button type="button"
                            class="makeup-add-to-bag">
                        Add to Bag
                    </button>

                </div>

            </article>
        `;
    });
}

// 5. Filter products

function filterProducts() {

    const search = searchInput.value.toLowerCase().trim();
    const brand = brandSelect.value;

    let results = makeupProducts.filter(function(product) {

        const matchCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        const matchBrand =
            brand === "all" ||
            product.brand === brand;

        const matchSearch =
            product.name.toLowerCase().includes(search) ||
            product.brand.toLowerCase().includes(search);

        return matchCategory && matchBrand && matchSearch;
    });

    if (sortSelect.value === "low") {
        results.sort((a, b) => a.price - b.price);
    }

    if (sortSelect.value === "high") {
        results.sort((a, b) => b.price - a.price);
    }

    displayProducts(results);
}

// 6. Category events

categoryButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        categoryButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        filterProducts();

        document.getElementById("makeup-catalog")
            .scrollIntoView({ behavior: "smooth" });
    });
});

searchInput.addEventListener("input", filterProducts);
sortSelect.addEventListener("change", filterProducts);
brandSelect.addEventListener("change", filterProducts);

// 7. Product interactions

productGrid.addEventListener("click", function(event) {

    const card = event.target.closest(".makeup-product-card");

    if (!card) return;

    const product = makeupProducts.find(function(item) {
        return item.id === card.dataset.id;
    });

    if (!product) return;

    // Change shade

    const shadeButton = event.target.closest(".makeup-shade");

    if (shadeButton) {

        selectedShades[product.id] =
            Number(shadeButton.dataset.index);

        filterProducts();
    }

    // Add or remove favorite

    const favoriteButton = event.target.closest(".makeup-favorite");

    if (favoriteButton) {

        if (favorites.includes(product.id)) {

            favorites = favorites.filter(function(id) {
                return id !== product.id;
            });

        } else {

            favorites.push(product.id);
        }

        try {
            localStorage.setItem(
                "makeup-favorites",
                JSON.stringify(favorites)
            );
        } catch {}

        filterProducts();
    }

    // Add product to existing shopping bag

    if (event.target.closest(".makeup-add-to-bag")) {

        const index = selectedShades[product.id] || 0;
        const shade = product.shades[index];

        if (window.PureGlowBag) {

window.PureGlowBag.add({
    id: product.id + "-" + index,
    name: product.name + " - " + shade,
    brand: product.brand,
    shade: shade,
    image: "../assets/images/makeup/" + product.image,
    price: product.price
});

        } else {
            alert("Shopping bag is unavailable.");
        }
    }
});

// 8. Beauty Quiz

const quiz = document.getElementById("makeup-quiz");
const quizContent = document.getElementById("quiz-content");

function openQuiz() {

    quizContent.innerHTML = `

        <p class="quiz-subtitle">
            Discover your signature makeup look.
        </p>

        <label for="quiz-look">Your favorite makeup style</label>

        <select id="quiz-look">
            <option value="clean">Clean Girl</option>
            <option value="soft">Soft Glam</option>
            <option value="full">Full Glam</option>
        </select>

        <label for="quiz-brand">Your favorite brand</label>

        <select id="quiz-brand">
            <option value="all">Both Brands</option>
            <option value="Rare Beauty">Rare Beauty</option>
            <option value="Rhode">Rhode</option>
        </select>

        <label for="quiz-budget">Maximum price per product</label>

        <select id="quiz-budget">
            <option value="6000">6 000 DA</option>
            <option value="8000">8 000 DA</option>
            <option value="10000">10 000 DA</option>
        </select>

        <button type="button"
                class="makeup-btn"
                id="quiz-result">
            Reveal My Look
        </button>
    `;

    if (!quiz.open) {
        quiz.showModal();
    }

    document.getElementById("quiz-result")
        .addEventListener("click", showQuizResult);
}

function showQuizResult() {

    const look = document.getElementById("quiz-look").value;
    const brand = document.getElementById("quiz-brand").value;
    const budget = Number(
        document.getElementById("quiz-budget").value
    );

    const recommendations = {
        clean: [
            "rhode-treatment",
            "rhode-blush",
            "rhode-liptint",
            "rare-lipoil",
            "rare-blush",
            "rare-brow"
        ],
        soft: [
            "rare-blush",
            "rare-highlighter",
            "rare-mascara",
            "rhode-blush",
            "rhode-liptint"
        ],
        full: [
            "rare-lipstick",
            "rare-highlighter",
            "rare-mascara",
            "rare-brow",
            "rare-blush"
        ]
    };

    const results = makeupProducts.filter(function(product) {

        return recommendations[look].includes(product.id)
            && product.price <= budget
            && (brand === "all" || product.brand === brand);
    });

    const lookNames = {
        clean: "Clean Girl",
        soft: "Soft Glam",
        full: "Full Glam"
    };

    quizContent.innerHTML = `

        <h3>Your look: ${lookNames[look]}</h3>

        <p>Your personalized beauty selection.</p>

        <div class="quiz-results">

            ${results.map(function(product) {

                return `
                    <div class="quiz-result-item">
                        <strong>${product.name}</strong>
                        <p>${product.brand} · ${product.price} DA</p>
                    </div>
                `;

            }).join("")}

            ${results.length === 0
                ? "<p>No matching products. Try another brand or budget.</p>"
                : ""}

        </div>

        <button type="button"
                class="makeup-btn"
                id="shop-my-look">
            ${results.length ? "Shop My Look" : "Try Again"}
        </button>
    `;

    document.getElementById("shop-my-look")
        .addEventListener("click", function() {

            if (results.length === 0) {
                openQuiz();
                return;
            }

            selectedCategory = "all";
            brandSelect.value = brand;
            searchInput.value = "";
            sortSelect.value = "default";

            categoryButtons.forEach(function(button) {
                button.classList.toggle(
                    "active",
                    button.dataset.category === "all"
                );
            });

            displayProducts(results);

            quiz.close();

            document.getElementById("makeup-catalog")
                .scrollIntoView({ behavior: "smooth" });
        });
}

// 9. Open and close quiz

document.getElementById("open-quiz")
    .addEventListener("click", openQuiz);

document.getElementById("start-quiz")
    .addEventListener("click", openQuiz);

document.getElementById("close-quiz")
    .addEventListener("click", function() {
        quiz.close();
    });

// Open quiz from homepage link

const urlParams = new URLSearchParams(window.location.search);

if (urlParams.get("quiz") === "1") {
    openQuiz();
}

// 10. Initial display

displayProducts(makeupProducts);



// Discover Our Brands

const brandButtons = document.querySelectorAll(
    ".makeup-brand-btn"
);

brandButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        // Select the clicked brand
        brandSelect.value = button.dataset.brand;

        // Reset the other filters
        selectedCategory = "all";
        searchInput.value = "";
        sortSelect.selectedIndex = 0;

        // Update category buttons
        categoryButtons.forEach(function(btn) {
            btn.classList.toggle(
                "active",
                btn.dataset.category === "all"
            );
        });

        // Display matching products
        filterProducts();

        // Scroll to the collection
        document.getElementById("makeup-catalog")
            .scrollIntoView({
                behavior: "smooth"
            });
    });
});



// ======================================
// LUXURY SHOPPING BAG
// ======================================

function initLuxuryBag() {

    const dialog = document.querySelector(".bag-dialog");

    if (!dialog) return;

    dialog.classList.add("makeup-luxury-bag");

    const list = dialog.querySelector(".bag-items");
    const summary = dialog.querySelector(".bag-total");

    function updateBag() {

        let items = [];

        try {
            items = JSON.parse(
                localStorage.getItem("pure-glow-bag-v1") || "[]"
            );
        } catch {
            items = [];
        }

        const subtotal = items.reduce(function(sum, item) {
            return sum + item.price * item.quantity;
        }, 0);

        const count = items.reduce(function(sum, item) {
            return sum + item.quantity;
        }, 0);

        const delivery = count > 0 ? 500 : 0;
        const total = subtotal + delivery;

        summary.innerHTML = `
            <h3>Order Summary</h3>

            <div class="luxury-total-row">
                <span>Subtotal</span>
                <strong>${subtotal.toLocaleString()} DA</strong>
            </div>

            <div class="luxury-total-row">
                <span>Delivery</span>
                <strong>${delivery} DA</strong>
            </div>

            <div class="luxury-grand-total">
                <span>Total</span>
                <strong>${total.toLocaleString()} DA</strong>
            </div>

            <button type="button"
                class="luxury-checkout"
                ${count === 0 ? "disabled" : ""}>
                Checkout (${count}) →
            </button>

            <button type="button"
                class="luxury-continue">
                Continue Shopping
            </button>
        `;

        summary.querySelector(".luxury-continue")
            .onclick = function() {
                dialog.close();
            };

        summary.querySelector(".luxury-checkout")
            .onclick = function() {
                alert("Order total: " + total + " DA\nDemo order only.");
            };
    }

    const observer = new MutationObserver(updateBag);

    observer.observe(list, {
        childList: true
    });

    updateBag();
}

if (document.readyState === "complete") {
    initLuxuryBag();
} else {
    window.addEventListener("load", initLuxuryBag);
}



// ======================================
// PRODUCT DETAILS EXPERIENCE
// ======================================

const makeupDetails = {
    "rare-blush": {
        description: "A lightweight liquid blush that adds a beautiful, natural-looking flush of color.",
        finish: "Buildable color with a soft finish.",
        application: "Apply one or two small dots to each cheek and blend gently.",
        video: "rare-blush-demo.mp4"
    },

    "rhode-liptint": {
        description: "A sheer tinted lip treatment for glossy, soft-looking lips.",
        finish: "Sheer color with a glossy finish.",
        application: "Apply directly to your lips and reapply whenever desired.",
        video: "rhode-liptint-demo.mp4"
    }
};

const detailsDialog = document.createElement("dialog");

detailsDialog.className = "makeup-details-dialog";

document.body.appendChild(detailsDialog);

function openProductDetails(productId) {

    const product = makeupProducts.find(
        item => item.id === productId
    );

    const details = makeupDetails[productId];

    if (!product || !details) return;

    let shadeIndex = selectedShades[product.id] || 0;
    let quantity = 1;

    detailsDialog.innerHTML = `

        <button type="button" class="details-close"
                aria-label="Close product details">
            ×
        </button>

        <div class="details-layout">

            <div class="details-visual">

                <img
                    src="../assets/images/makeup/${product.image}"
                    alt="${product.name}"
                >

            </div>

            <div class="details-info">

                <span class="details-brand">
                    ${product.brand}
                </span>

                <h2>${product.name}</h2>

                <p class="details-price">
                    ${product.price.toLocaleString("en-DZ")} DA
                </p>

                <p>${details.description}</p>

                <div class="details-divider"></div>

                <p>Selected shade:
                    <strong id="details-shade">
                        ${product.shades[shadeIndex]}
                    </strong>
                </p>

                <div class="details-shades">

                    ${product.shades.map((shade, index) => `
                        <button type="button"
                            class="details-swatch
                            ${index === shadeIndex ? "active" : ""}"
                            style="background:${product.colors[index]}"
                            data-shade="${index}"
                            title="${shade}"
                            aria-label="${shade}">
                        </button>
                    `).join("")}

                </div>

                <div class="details-quantity">
                    <button type="button" id="details-minus">−</button>
                    <span id="details-qty">1</span>
                    <button type="button" id="details-plus">+</button>
                </div>

                <button type="button" class="details-add">
                    Add to Bag — ${product.price.toLocaleString("en-DZ")} DA
                </button>

                <details>
                    <summary>Product Details</summary>
                    <p>${details.description}</p>
                </details>

                <details>
                    <summary>Finish & Texture</summary>
                    <p>${details.finish}</p>
                </details>

                <details>
                    <summary>How to Use</summary>
                    <p>${details.application}</p>
                </details>

            </div>

        </div>

        <section class="details-ritual">

            <span>THE BEAUTY RITUAL</span>

            <h2>See it in action.</h2>

            <video autoplay muted loop playsinline controls
                poster="../assets/images/makeup/${product.image}">

                <source
                    src="../assets/images/makeup/${details.video}"
                    type="video/mp4">

            </video>

            <p>${details.application}</p>

        </section>
    `;

    detailsDialog.querySelector(".details-close")
        .onclick = function() {
            detailsDialog.close();
        };

    detailsDialog.querySelectorAll(".details-swatch")
        .forEach(function(button) {

            button.onclick = function() {

                shadeIndex = Number(button.dataset.shade);

                selectedShades[product.id] = shadeIndex;

                detailsDialog.querySelector("#details-shade")
                    .textContent = product.shades[shadeIndex];

                detailsDialog.querySelectorAll(".details-swatch")
                    .forEach(btn => btn.classList.remove("active"));

                button.classList.add("active");
            };
        });

    function updateQuantity() {

        detailsDialog.querySelector("#details-qty")
            .textContent = quantity;

        detailsDialog.querySelector(".details-add")
            .textContent = "Add to Bag — " +
                (product.price * quantity).toLocaleString("en-DZ") +
                " DA";
    }

    detailsDialog.querySelector("#details-minus")
        .onclick = function() {

            quantity = Math.max(1, quantity - 1);
            updateQuantity();
        };

    detailsDialog.querySelector("#details-plus")
        .onclick = function() {

            quantity = Math.min(99, quantity + 1);
            updateQuantity();
        };

    detailsDialog.querySelector(".details-add")
        .onclick = function() {

            if (!window.PureGlowBag) {
                alert("Shopping bag is unavailable.");
                return;
            }

            detailsDialog.close();

            for (let i = 0; i < quantity; i++) {

                window.PureGlowBag.add({
                    id: product.id + "-" + shadeIndex,
                    name: product.name + " - " +
                          product.shades[shadeIndex],
                    brand: product.brand,
                    shade: product.shades[shadeIndex],
                    image: "../assets/images/makeup/" + product.image,
                    price: product.price
                });
            }
        };

    detailsDialog.showModal();
    detailsDialog.scrollTop = 0;
}

productGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".makeup-view-details");

    if (button) {
        openProductDetails(button.dataset.product);
    }
});

detailsDialog.addEventListener("close", function() {

    const video = detailsDialog.querySelector("video");

    if (video) video.pause();

});



// ==========================================
// CINEMATIC BACKGROUND SCROLL EFFECT
// ==========================================

(function initCinematicBackground() {

    const page = document.querySelector(
        ".makeup-cinematic-page"
    );

    const video = document.getElementById(
        "cinematic-video"
    );

    const catalog = document.getElementById(
        "makeup-catalog"
    );

    const toggle = document.getElementById(
        "cinematic-toggle"
    );

    if (!page || !video || !catalog || !toggle) {
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let ticking = false;

    function updateCinematicEffect() {

        const scrollPosition = window.scrollY;

        const catalogPosition =
            catalog.getBoundingClientRect().top
            + scrollPosition;

        const blurDistance = Math.max(
            1,
            catalogPosition - window.innerHeight * 0.3
        );

        const progress = Math.min(
            Math.max(scrollPosition / blurDistance, 0),
            1
        );

        const blur = progress * 18;

        const darkness = 0.15 + progress * 0.55;

        const scale = 1 + progress * 0.08;

        page.style.setProperty(
            "--cinematic-blur",
            blur + "px"
        );

        page.style.setProperty(
            "--cinematic-darkness",
            darkness
        );

        page.style.setProperty(
            "--cinematic-scale",
            scale
        );

        ticking = false;
    }

    function onCinematicScroll() {

        if (!ticking) {

            window.requestAnimationFrame(
                updateCinematicEffect
            );

            ticking = true;
        }
    }

    function updateVideoButton() {
        toggle.textContent = video.paused
            ? "Play"
            : "Pause";

        toggle.setAttribute(
            "aria-label",
            video.paused
                ? "Play background video"
                : "Pause background video"
        );
    }

    toggle.addEventListener("click", function () {

        if (video.paused) {
            video.play().catch(updateVideoButton);
        } else {
            video.pause();
        }

    });

    video.addEventListener("play", updateVideoButton);
    video.addEventListener("pause", updateVideoButton);

    window.addEventListener(
        "scroll",
        onCinematicScroll,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        onCinematicScroll
    );

    if (reducedMotion.matches) {
        video.autoplay = false;
        video.pause();
    }

    updateVideoButton();
    updateCinematicEffect();

})();


// Connect Makeup quiz to the Home routine picker

window.addEventListener("load", () => {
  window.PureGlowQuiz?.connect(() => {
    document.getElementById("open-quiz")?.click();
  });
});

// Connect global search and Home brand links

window.addEventListener("load", () => {
  const params = new URLSearchParams(window.location.search);

  const productId = params.get("product");
  const brand = params.get("brand");

  if (brand) {
    const brandName = brand === "rare-beauty"
      ? "Rare Beauty"
      : brand === "rhode"
        ? "Rhode"
        : null;

    if (brandName) {
      displayProducts(
        makeupProducts.filter(
          product => product.brand === brandName
        )
      );
    }
  }

  if (productId) {
    const product = makeupProducts.find(
      item => item.id === productId
    );

    if (!product) return;

    displayProducts([product]);

    document.getElementById("makeup-catalog")
      ?.scrollIntoView({ behavior: "smooth" });

    if (["rare-blush", "rhode-liptint"].includes(productId)) {
      openProductDetails(productId);
    }
  }
});