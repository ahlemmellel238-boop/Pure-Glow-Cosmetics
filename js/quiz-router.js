(() => {
  const requested = new URLSearchParams(location.search).get('quiz') === '1';
  let opened = false;
  const api = Object.freeze({
    requested,
    connect(openQuiz) {
      if (typeof openQuiz !== 'function') throw new TypeError('Expected a quiz opener');
      if (!requested || opened) return false;
      opened = true;
      openQuiz();
      return true;
    }
  });
  window.PureGlowQuiz = api;
  const dialog = document.getElementById('routine-picker');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  document.querySelectorAll('[data-routine-picker]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      event.preventDefault();
      if (!dialog.open) dialog.showModal();
    });
  });
  dialog.querySelector('[data-routine-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  const status = dialog.querySelector('[role="status"]');
  dialog.querySelectorAll('[data-future-quiz]').forEach(link => {
    link.addEventListener('click', async event => {
      event.preventDefault();
      if (link.getAttribute('aria-busy') === 'true') return;
      link.setAttribute('aria-busy', 'true');
      status.textContent = 'Checking availability…';
      try {
        const response = await fetch(link.href, { cache: 'no-store' });
        if (!response.ok) throw new Error('Unavailable');
        const page = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (!page.querySelector('meta[name="pure-glow-quiz"][content="ready"]')) throw new Error('Not ready');
        if (dialog.open) location.assign(link.href);
      } catch {
        status.textContent = `${link.dataset.futureQuiz} quiz is coming soon. Please try the skincare quiz.`;
      } finally { link.removeAttribute('aria-busy'); }
    });
  });
})();
