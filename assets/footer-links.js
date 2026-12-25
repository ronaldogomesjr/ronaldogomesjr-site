(function () {
  // Ícones do rodapé, reconhecidos pelo endereço do link. Um link sem ícone aqui
  // aparece com o nome. Origem e licenças: assets/icones-licencas.txt.
  const ICONS = [
    [/^mailto:/i, '0 0 24 24', 'M22 7.535v9.465a3 3 0 0 1 -2.824 2.995l-.176 .005h-14a3 3 0 0 1 -2.995 -2.824l-.005 -.176v-9.465l9.445 6.297l.116 .066a1 1 0 0 0 .878 0l.116 -.066l9.445 -6.297zM19 4c1.08 0 2.027 .57 2.555 1.427l-9.555 6.37l-9.555 -6.37a2.999 2.999 0 0 1 2.354 -1.42l.201 -.007h14z'],
    [/^https?:\/\/([\w-]+\.)*lattes\.cnpq\.br\//i, '0 32 448 448', 'M 97.9,434.7 C 51.5,339.8 24,282.4 24,281 c 0,-2.3 2.8,-2 30.7,3.5 49,9.6 75.1,12.3 118.7,12.3 57.7,0 104.7,-9.1 141.2,-27.5 19.3,-9.7 30.9,-18.3 40.4,-30 11.7,-14.4 15.5,-24.3 15.6,-40.9 0.1,-15.9 -2,-24.2 -11.2,-43.6 -3.6,-7.7 -6.8,-16.5 -7.1,-19.5 -0.5,-5 -0.1,-5.7 3.6,-6.1 8,-0.9 47.5,37.4 62.1,60.2 25.1,39.4 27.1,82 5.9,123.2 -13,25.3 -27.4,42.8 -51.6,62.7 -40.1,33.1 -86.7,56.1 -151.1,74.6 C 186.6,459.9 130.7,472 119.2,472 c -2.4,0 -7,-8 -21.3,-37.3 l -0,0 z M 110.8,281.6 C 65.8,275.8 28,270.7 26.8,270.3 24.8,269.7 17.7,245.8 13.6,226.4 12.6,221.5 11.1,208.5 10.3,197.4 6.7,148.3 17.4,114.3 46,83.7 94.6,32 198.5,25.7 315.8,67.4 c 20.6,7.3 28.8,12.4 25,15.6 -2.8,2.3 -21.8,2.3 -54.5,-0.1 -51.2,-3.8 -90.2,3.4 -110.3,20.2 -30.6,25.6 -25.9,81.7 13.5,162.7 4.3,8.8 8.6,17.3 9.6,19.1 2.3,4 0.6,7.7 -3.4,7.6 -1.7,-0.1 -39.9,-4.9 -84.9,-10.7 z m 151,-44 c -35.9,-6.5 -68.2,-28.7 -78.7,-54.2 -5,-12.2 -4.8,-28.2 0.6,-37.8 4.8,-8.6 17.3,-18.6 28.5,-22.8 18.6,-7 51.2,-4.2 74.9,6.4 22.5,10.1 42.5,27.7 49.9,44.2 9.5,21.1 1.6,44.7 -18.8,55.9 -13.5,7.4 -39.8,11.3 -56.4,8.3 h 0 z'],
    [/^https?:\/\/scholar\.google\./i, '0 0 24 24', 'M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z'],
    [/^https?:\/\/(www\.)?orcid\.org\//i, '0 0 24 24', 'M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z'],
    [/^https?:\/\/somos\.ufmg\.br\//i, '0 0 24 24', 'M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zM10.4 10.4V6.25a1.6 1.6 0 0 1 3.2 0v4.15h4.15a1.6 1.6 0 0 1 0 3.2H13.6v4.15a1.6 1.6 0 0 1-3.2 0V13.6H6.25a1.6 1.6 0 0 1 0-3.2zM11.7.01h.6v4.65h-.6zM11.7 19.34h.6v4.65h-.6zM.01 11.7h4.65v.6H.01zM19.34 11.7h4.65v.6h-4.65z']
  ];

  function iconFor(url) {
    const icon = ICONS.find(([pattern]) => pattern.test(url || ''));
    return icon ? `<svg viewBox="${icon[1]}" aria-hidden="true" focusable="false"><path d="${icon[2]}"/></svg>` : '';
  }

  function escapeHTML(value) {
    return String(value || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  async function loadLinks() {
    const response = await fetch(`/content/links.json?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('links');
    return response.json();
  }

  function normalize(items) {
    const merged = new Map();

    (items || []).forEach((item, index) => {
      const key = String(item.link || `__${index}`).trim().toLowerCase();
      const current = merged.get(key) || {
        nome_pt: '',
        nome_en: '',
        tipo_pt: '',
        tipo_en: '',
        link: item.link || '#',
        visivel: item.visivel !== false,
        ordem: Number(item.ordem || 999)
      };

      if ('nome_pt' in item || 'nome_en' in item || 'tipo_pt' in item || 'tipo_en' in item) {
        current.nome_pt = item.nome_pt || current.nome_pt;
        current.nome_en = item.nome_en || current.nome_en;
        current.tipo_pt = item.tipo_pt || current.tipo_pt;
        current.tipo_en = item.tipo_en || current.tipo_en;
      } else {
        const lang = item.idioma === 'en' ? 'en' : 'pt';
        current[`nome_${lang}`] = item.nome || current[`nome_${lang}`];
        current[`tipo_${lang}`] = item.tipo || current[`tipo_${lang}`];
      }

      current.link = item.link || current.link;
      current.visivel = current.visivel && item.visivel !== false;
      current.ordem = Math.min(Number(current.ordem || 999), Number(item.ordem || 999));
      merged.set(key, current);
    });

    return Array.from(merged.values());
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const footers = document.querySelectorAll('[data-site-footer]:not([data-pronto])');
    if (!footers.length) return;

    try {
      const data = await loadLinks();
      const items = normalize(data.items)
        .filter(item => item.visivel !== false)
        .sort((a, b) => Number(a.ordem || 9999) - Number(b.ordem || 9999));

      footers.forEach((footer) => {
        const lang = footer.getAttribute('data-lang') || 'pt';
        const links = items
          .map(item => ({
            label: lang === 'en'
              ? (item.nome_en || item.nome_pt)
              : (item.nome_pt || item.nome_en),
            url: item.link
          }))
          .filter(item => item.label);

        if (!links.length) return;

        footer.innerHTML = links.map(item => {
          const icon = iconFor(item.url);
          const target = item.url && item.url !== '#' ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<a class="footer-link${icon ? ' has-icon' : ''}" href="${escapeHTML(item.url || '#')}"${target}>${icon}<span class="footer-name">${escapeHTML(item.label)}</span></a>`;
        }        ).join('\n');
      });
    } catch (error) {
      console.error('Erro ao carregar footer:', error);
    }
  });
})();