(function () {
  function escapeHTML(value) {
    return String(value || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  async function loadJSON(path) {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error(path);
    return response.json();
  }

  function currentLang() {
    return document.documentElement.lang && document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'pt';
  }

  // O build grava em cada página o endereço da versão equivalente no outro idioma.
  function equivalentURL(targetLang) {
    const code = targetLang === 'en' ? 'en' : 'pt-BR';
    const alternate = document.querySelector(`link[rel="alternate"][hreflang="${code}"]`);
    return alternate ? new URL(alternate.href).pathname : '';
  }

  // Página atual no menu. As listas por tipo pertencem a Publicações.
  function currentMark(url) {
    const canonical = document.querySelector('link[rel="canonical"]');
    const path = canonical ? new URL(canonical.href).pathname : '';
    if (!path || !/^\/(pt|en)\/./.test(url)) return '';
    if (path === url) return ' aria-current="page"';
    return path.startsWith(url) ? ' aria-current="true"' : '';
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const ready = document.querySelector('.main-nav');
    if (ready && ready.hasAttribute('data-pronto')) return;

    try {
      const lang = currentLang();
      const site = await loadJSON('/content/site.json');

      const brandName = document.querySelector('.brand-name');
      if (brandName && site.brand && site.brand.nome) {
        brandName.textContent = site.brand.nome;
      }

      const brand = document.querySelector('.brand');
      if (brand && site.brand) {
        brand.setAttribute('href', lang === 'en' ? (site.brand.url_en || '/en/') : (site.brand.url_pt || '/pt/'));
        brand.setAttribute('aria-label', site.brand.aria_label || site.brand.nome || 'Ronaldo Gomes Jr.');
      }

      const nav = document.querySelector('.main-nav');
      if (nav && site[lang] && Array.isArray(site[lang].menu)) {
        const links = site[lang].menu
          .filter((item) => item.visivel !== false)
          .sort((a, b) => Number(a.ordem || 9999) - Number(b.ordem || 9999));
        nav.innerHTML = links.map((item) => {
          const label = String(item.label || '').trim().toUpperCase();
          const isLang = ['EN', 'PT'].includes(label);
          const url = (isLang && equivalentURL(label.toLowerCase())) || item.url || '#';
          return `<a ${isLang ? 'class="lang-link"' : ''} href="${escapeHTML(url)}"${isLang ? '' : currentMark(url)}>${escapeHTML(item.label)}</a>`;
        }).join('\n');
      }
    } catch (error) {
      console.error('Erro ao carregar configurações do site:', error);
    }
  });
})();