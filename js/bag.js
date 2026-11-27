(() => {
  const key = 'pure-glow-bag-v1';
  let items = [];
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(saved)) items = saved.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string' && Number.isFinite(item.price) && item.price >= 0 && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99);
  } catch {}
  const money = value => `${new Intl.NumberFormat('en-DZ').format(value)} DA`;
  const dialog = document.createElement('dialog');
  dialog.className = 'bag-dialog';
  dialog.setAttribute('aria-labelledby', 'bag-title');
  dialog.innerHTML = '<div class="bag-head"><h2 id="bag-title">Your bag</h2><button type="button" class="bag-close" aria-label="Close shopping bag">×</button></div><p class="bag-status" role="status"></p><div class="bag-items"></div><div class="bag-total"></div><p class="bag-note">School project · No real payment or order.</p>';
  document.body.append(dialog);
  const list = dialog.querySelector('.bag-items');
  const status = dialog.querySelector('.bag-status');
  const openers = [...document.querySelectorAll('[data-bag-open]')];
  let previousFocus;
  const button = (label, action, accessibleLabel = label) => {
    const node = document.createElement('button');
    node.type = 'button'; node.textContent = label;
    node.setAttribute('aria-label', accessibleLabel);
    node.addEventListener('click', action);
    return node;
  };
  const render = () => {
    list.replaceChildren();
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    openers.forEach(node => {
      node.setAttribute('aria-label', `Shopping bag, ${count} items`);
      let badge = node.querySelector('.bag-count');
      if (!badge) { badge = document.createElement('span'); badge.className = 'bag-count'; badge.setAttribute('aria-hidden', 'true'); node.append(badge); }
      badge.textContent = count; badge.hidden = !count;
    });
    if (!count) list.textContent = 'Your bag is empty.';
    items.forEach(item => {
      const row = document.createElement('article'); row.className = 'bag-item';
      const name = document.createElement('strong'); name.textContent = item.name;
      const price = document.createElement('p'); price.textContent = money(item.price * item.quantity);
      const controls = document.createElement('div'); controls.className = 'bag-controls';
      const quantity = document.createElement('span'); quantity.textContent = item.quantity;
      controls.append(button('−', () => change(item.id, -1), `Decrease ${item.name} quantity`), quantity, button('+', () => change(item.id, 1), `Increase ${item.name} quantity`), button('Remove', () => change(item.id, -item.quantity), `Remove ${item.name}`));
      row.append(name, price, controls); list.append(row);
    });
    dialog.querySelector('.bag-total').textContent = `Total: ${money(items.reduce((sum, item) => sum + item.price * item.quantity, 0))}`;
  };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(items)); } catch {} render(); };
  const change = (id, delta) => {
    const item = items.find(entry => entry.id === id);
    if (!item) return;
    item.quantity = Math.min(99, item.quantity + delta);
    items = items.filter(entry => entry.quantity > 0);
    save(); status.textContent = 'Bag updated.';
    dialog.querySelector('.bag-close').focus();
  };
  const open = () => { if (!dialog.open) { previousFocus = document.activeElement; dialog.showModal(); } };
  openers.forEach(node => node.addEventListener('click', () => { status.textContent = ''; open(); }));
  dialog.querySelector('.bag-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => previousFocus?.focus());
  window.PureGlowBag = { add(product) {
    if (!Number.isFinite(product.price) || product.price < 0) return;
    const item = items.find(entry => entry.id === product.id);
    if (item) item.quantity = Math.min(99, item.quantity + 1);
    else items.push({id: product.id, name: product.name, price: product.price, quantity: 1});
    save(); status.textContent = `${product.name} added to your bag.`; open();
  }};
  render();
})();
