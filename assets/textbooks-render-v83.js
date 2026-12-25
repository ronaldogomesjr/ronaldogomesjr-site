(function () {
  function escapeHTML(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function visibleItems(items) {
    return (Array.isArray(items) ? items : [])
      .filter(item => item && item.visivel !== false)
      .sort((a, b) => Number(a.ordem || 9999) - Number(b.ordem || 9999));
  }

  // Séries e níveis são escritos em português no painel; na página em inglês, os termos usuais são traduzidos.
  const LEVELS = [
    [/^Ensino Fundamental\s*[-–—]\s*Anos Iniciais$/i, "Primary education"],
    [/^Ensino Fundamental\s*[-–—]\s*Anos Finais$/i, "Lower secondary education"],
    [/^Ensino Médio$/i, "Upper secondary education"],
    [/^Volume único$/i, "Single volume"],
    [/^(\d+)[ºo°]\s*ano$/i, "Year $1"]
  ];

  function localize(value, lang) {
    const text = String(value || "").trim();
    if (lang !== "en") return text;
    const match = LEVELS.find(([pattern]) => pattern.test(text));
    return match ? text.replace(match[0], match[1]) : text;
  }

  function linkCardsHTML(item, lang) {
    const cards = [];

    for (let n = 1; n <= 6; n += 1) {
      const label = localize(item[`botao${n}_label`], lang);
      const url = item[`botao${n}_url`];
      const image = item[`botao${n}_imagem`] || "";
      if (label && url) cards.push({ label, url, image });
    }

    if (!cards.length) return "";

    return `<div class="textbook-links-grid">${cards.map(card => {
      const thumb = card.image
        ? `<a class="cover-link" href="${escapeHTML(card.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><img class="textbook-link-thumb" src="${escapeHTML(card.image)}" alt="${escapeHTML(card.label)}" loading="lazy"></a>`
        : "";
      return `
        <div class="textbook-link-card${thumb ? '' : ' no-thumb'}">
          <a class="textbook-link-label" href="${escapeHTML(card.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(card.label)} →</a>
          ${thumb}
        </div>
      `;
    }).join("")}</div>`;
  }

  function itemHTML(item, lang) {
    const title = item.titulo || "";
    const description = lang === "en"
      ? (item.descricao_en || item.descricao_pt || item.descricao || "")
      : (item.descricao_pt || item.descricao || item.descricao_en || "");
    const meta = [item.editora, item.ano, localize(item.nivel, lang)].filter(Boolean).join(" · ");

    return `
      <article class="section-row textbook-row">
        <div class="textbook-heading">
          <h2>${escapeHTML(title)}</h2>
        </div>
        <div class="textbook-content">
          ${description ? `<p>${escapeHTML(description)}</p>` : ""}
          ${meta ? `<p class="item-meta">${escapeHTML(meta)}</p>` : ""}
          ${linkCardsHTML(item, lang)}
        </div>
      </article>
    `;
  }

  async function render(element) {
    const lang = element.dataset.lang || "pt";
    try {
      const response = await fetch(`/content/livros-didaticos.json?v=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error("livros-didaticos");
      const data = await response.json();
      const items = visibleItems(data.items);
      element.innerHTML = items.length
        ? items.map(item => itemHTML(item, lang)).join("")
        : `<p class="cms-message">${lang === "en" ? "No textbooks have been added yet." : "Nenhum livro didático foi adicionado ainda."}</p>`;
    } catch (error) {
      console.error(error);
      element.innerHTML = `<p class="cms-message">${lang === "en" ? "The content could not be loaded." : "Não foi possível carregar o conteúdo."}</p>`;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[data-cms="livros-didaticos"]:not([data-pronto])').forEach(render);
  });
})();
