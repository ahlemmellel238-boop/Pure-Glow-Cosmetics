(() => {
  const root = new URL('../', document.currentScript.src);
  const dialog = document.createElement('dialog');
  dialog.className = 'search-dialog';
  dialog.setAttribute('aria-labelledby', 'search-title');
  dialog.innerHTML = '<div class="search-head"><h2 id="search-title">Search the collection</h2><button type="button" aria-label="Close search">×</button></div><label for="site-search">Product, brand or ingredient</label><input id="site-search" type="search" placeholder="Try Clarins or niacinamide" autocomplete="off"><p role="status" class="search-status"></p><div class="search-results"></div>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.search-results');
  const status = dialog.querySelector('.search-status');
  let opener;
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const render = () => {
    const terms = normalize(input.value).split(' ').filter(Boolean);
    const products = [
  ...(window.PureGlowCatalog || []),
  ...(window.PureGlowHaircare || []),
  ...(window.PureGlowMakeup || [])
];
    const matches = products.filter(product => {
      const haystack = normalize([product.name, product.brand, product.description, product.step, product.id].join(' '));
      return terms.every(term => haystack.includes(term));
    });
    results.replaceChildren();
    status.textContent = matches.length ? `${matches.length} products found` : 'No matching products. Try another search.';
    for (const product of matches) {
      const link = document.createElement('a');
      const page = new URL(product.page || 'pages/skincare.html', root);
      page.searchParams.set('product', product.id);
      link.href = page.href;
      const image = document.createElement('img');
      image.src = new URL(product.imagePath || `assets/images/skincare/${product.image}`, root).href;
      image.alt = ''; image.width = 64; image.height = 64;
      const details = document.createElement('span');
      const name = document.createElement('strong'); name.textContent = product.name;
      const meta = document.createElement('span'); meta.textContent = `${product.brand} · ${new Intl.NumberFormat('en-DZ').format(product.price)} DA`;
      details.append(name, meta); link.append(image, details); results.append(link);
    }
  };
  document.querySelectorAll('[data-search-open]').forEach(button => button.addEventListener('click', () => {
    opener = button; input.value = ''; render(); dialog.showModal(); input.focus();
  }));
  input.addEventListener('input', render);
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus());
})();
