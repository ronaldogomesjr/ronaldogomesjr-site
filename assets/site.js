
document.addEventListener('DOMContentLoaded', function () {
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (!button || !nav) return;
  button.addEventListener('click', function () {
    const isOpen = nav.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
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
