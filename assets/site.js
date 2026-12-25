
document.addEventListener('DOMContentLoaded', function () {
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (!button || !nav) return;
  const labels = document.documentElement.lang.startsWith('en') ? ['Open menu', 'Close menu'] : ['Abrir menu', 'Fechar menu'];
  function setOpen(isOpen) {
    nav.classList.toggle('open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', labels[Number(isOpen)]);
  }
  button.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
    setOpen(false);
    button.focus();
  });
});

// Versões clara e escura. A escolha fica guardada no navegador de quem visita.
document.addEventListener('DOMContentLoaded', function () {
  const button = document.querySelector('.theme-toggle');
  const root = document.documentElement;
  if (!button) return;

  const isDark = () => root.dataset.tema === 'escuro';
  const update = () => button.setAttribute('aria-pressed', String(isDark()));
  const apply = (dark) => {
    if (dark) root.dataset.tema = 'escuro';
    else delete root.dataset.tema;
    update();
    document.dispatchEvent(new Event('tema'));
  };

  update();
  button.addEventListener('click', function () {
    const dark = !isDark();
    try { localStorage.setItem('tema', dark ? 'escuro' : 'claro'); } catch { /* sem armazenamento */ }
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !calm) document.startViewTransition(() => apply(dark));
    else apply(dark);
  });
  // Outra aba aberta do site acompanha a mudança.
  window.addEventListener('storage', (event) => { if (event.key === 'tema') apply(event.newValue === 'escuro'); });
});

// Transição entre páginas: o filtro só fica parado quando está visível na tela.
(function () {
  const adjust = function () {
    const filter = document.querySelector('.publication-filter');
    const header = document.querySelector('.site-header');
    if (!filter || !header) return;
    const box = filter.getBoundingClientRect();
    const inView = box.top >= header.getBoundingClientRect().bottom && box.bottom <= innerHeight;
    filter.style.viewTransitionName = inView ? '' : 'none';
  };
  addEventListener('pageswap', adjust);
  addEventListener('pagereveal', adjust);
})();
