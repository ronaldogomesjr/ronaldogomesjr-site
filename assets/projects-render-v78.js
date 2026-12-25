(function () {
  function escapeHTML(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function isBilingual(item) {
    return [
      "titulo_pt", "titulo_en", "descricao_pt", "descricao_en",
      "parceiros_pt", "parceiros_en", "link_pt", "link_en"
    ].some((key) => Object.prototype.hasOwnProperty.call(item || {}, key));
  }

  function localized(item, lang, field) {
    if (!isBilingual(item)) return item[field] || "";

    const primary = item[`${field}_${lang}`];
    const fallbackLang = lang === "en" ? "pt" : "en";
    const fallback = item[`${field}_${fallbackLang}`];
    return primary || fallback || item[field] || "";
  }

  function firstValidLink(...values) {
    const link = values.find((value) => {
      const normalized = String(value || "").trim();
      return normalized && normalized !== "#";
    });
    return link ? String(link).trim() : "";
  }

  function projectLink(item, lang) {
    if (!isBilingual(item)) return firstValidLink(item.link);
    return lang === "en"
      ? firstValidLink(item.link_en, item.link_pt, item.link)
      : firstValidLink(item.link_pt, item.link_en, item.link);
  }

  function projectPeriod(item) {
    const start = String(item.ano_inicio || "").trim();
    const end = String(item.ano_fim || "").trim();

    if (start && end) return `${start}–${end}`;
    if (start) return `${start}–`;
    if (end) return end;
    return String(item.periodo || "").trim();
  }

  function projectHasContent(item) {
    return [item && item.titulo_pt, item && item.titulo_en, item && item.titulo]
      .some((value) => String(value || "").trim());
  }

  function projectIsVisible(item) {
    if (item && item.visibilidade_definida === true) return item.visivel !== false;
    // Compatibilidade com itens preenchidos por versões antigas do painel,
    // que eram gravados com visivel=false por padrão.
    return projectHasContent(item);
  }

  function visibleProjects(items, lang) {
    return (items || [])
      .filter((item) => item && projectIsVisible(item))
      .filter((item) => isBilingual(item) || item.idioma === lang)
      .filter((item) => String(localized(item, lang, "titulo")).trim())
      .sort((a, b) => {
        const orderA = Number(a.ordem ?? 9999);
        const orderB = Number(b.ordem ?? 9999);
        if (orderA !== orderB) return orderA - orderB;
        return localized(a, lang, "titulo").localeCompare(localized(b, lang, "titulo"));
      });
  }

  // O resumo é a primeira frase da descrição; o restante abre em "Ler mais".
  function splitDescription(text) {
    const clean = String(text || "").trim();
    const match = clean.slice(60).match(/[.!?](?=\s+\p{Lu})/u);
    if (!match) return [clean, ""];
    const end = 60 + match.index + 1;
    return [clean.slice(0, end), clean.slice(end).trim()];
  }

  const CATEGORIES = [
    ["categoria_pesquisa", "pesquisa", "research"],
    ["categoria_extensao", "extensão", "outreach"],
    ["categoria_internacionalizacao", "internacionalização", "internationalisation"]
  ];

  function metaText(item, lang) {
    const categories = CATEGORIES
      .filter(([name]) => item[name] === true)
      .map(([, pt, en]) => lang === "en" ? en : pt)
      .join(", ");
    return [categories, projectPeriod(item), localized(item, lang, "parceiros")].filter(Boolean).join(" · ");
  }

  const isPast = (item) => item.situacao === "encerrado";

  let restCount = 0;

  function projectHTML(item, lang) {
    const title = localized(item, lang, "titulo");
    const description = localized(item, lang, "descricao");
    const meta = metaText(item, lang);
    const url = projectLink(item, lang);
    const linkLabel = lang === "en" ? "Access →" : "Acessar →";
    const [summary, rest] = splitDescription(description);
    const restId = `project-rest-${restCount += 1}`;

    return `
      <article class="section-row project-row">
        <h2>${escapeHTML(title)}</h2>
        <div>
          ${summary ? `<p>${escapeHTML(summary)}</p>` : ""}
          ${rest ? `<div class="project-rest" id="${restId}"><p>${escapeHTML(rest)}</p></div>` : ""}
          ${meta ? `<p class="item-meta">${escapeHTML(meta)}</p>` : ""}
          ${rest || url ? `<div class="project-actions">
            ${rest ? `<button type="button" class="project-toggle" aria-expanded="false" aria-controls="${restId}">${lang === "en" ? "Read more" : "Ler mais"}</button>` : ""}
            ${url ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${linkLabel}</a>` : ""}
          </div>` : ""}
        </div>
      </article>
    `;
  }

  // Encerrados: um bloco só, no formato das listas de publicações.
  function pastHTML(items, lang) {
    if (!items.length) return "";
    return `
      <section class="section-row year-group projects-past">
        <h2>${lang === "en" ? "completed" : "encerrados"}</h2>
        <ol class="year-items">
          ${items.map((item) => {
            const url = projectLink(item, lang);
            return `<li class="publication-details">
              <h3 class="publication-title">${escapeHTML(localized(item, lang, "titulo"))}</h3>
              <p>${escapeHTML(localized(item, lang, "descricao"))}</p>
              <p class="item-meta">${escapeHTML(metaText(item, lang))}</p>
              ${url ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${lang === "en" ? "Access →" : "Acessar →"}</a>` : ""}
            </li>`;
          }).join("")}
        </ol>
      </section>
    `;
  }

  async function render(element) {
    const lang = element.dataset.lang === "en" ? "en" : "pt";

    element.addEventListener("click", (event) => {
      const button = event.target.closest(".project-toggle");
      if (!button) return;
      const open = button.closest(".project-row").classList.toggle("is-open");
      button.setAttribute("aria-expanded", String(open));
      button.textContent = lang === "en" ? (open ? "Read less" : "Read more") : (open ? "Ler menos" : "Ler mais");
    });

    // Lista já gravada na página pelo build: só o "Ler mais" depende do navegador.
    if (element.hasAttribute("data-pronto")) return;

    try {
      const response = await fetch(`/content/projetos.json?v=${Date.now()}`, {
        cache: "no-store"
      });

      if (!response.ok) throw new Error("projects-json");
      const data = await response.json();
      // Nas páginas do filtro, o build indica a categoria em data-categoria.
      const category = element.dataset.categoria;
      const items = visibleProjects(data.items, lang).filter((item) => !category || item[category] === true);

      element.innerHTML = items.length
        ? items.filter((item) => !isPast(item)).map((item) => projectHTML(item, lang)).join("") + pastHTML(items.filter(isPast), lang)
        : `<p class="cms-message">${lang === "en" ? "No projects available." : "Nenhum projeto disponível."}</p>`;
    } catch (error) {
      console.error(error);
      element.innerHTML = `<p class="cms-message">${lang === "en" ? "The projects could not be loaded." : "Não foi possível carregar os projetos."}</p>`;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('[data-cms="projetos"]').forEach(render);
  });
})();
