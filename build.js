const fs = require("fs");
const path = require("path");
const { prerender } = require("./prerender");

const root = __dirname;
const out = path.join(root, "public");

const include = [
  "admin",
  "assets",
  "content",
  "en",
  "pt",
  "index.html",
  "404.html",
  "favicon.ico",
  "favicon.svg",
  "apple-touch-icon.png"
];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
    return;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

for (const item of include) {
  const srcPath = path.join(root, item);
  const destPath = path.join(out, item);
  if (fs.existsSync(srcPath)) copyRecursive(srcPath, destPath);
}

function readJSON(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (_) {
    return fallback;
  }
}

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function hasField(page, name, lang) {
  return Boolean(page) && (
    Object.prototype.hasOwnProperty.call(page, `${name}_${lang}`) ||
    Object.prototype.hasOwnProperty.call(page, name)
  );
}

function field(page, name, lang) {
  if (!page) return "";
  const localized = `${name}_${lang}`;
  if (Object.prototype.hasOwnProperty.call(page, localized)) {
    return String(page[localized] ?? "");
  }
  if (Object.prototype.hasOwnProperty.call(page, name)) {
    return String(page[name] ?? "");
  }
  return "";
}

function attributeValue(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, "i"));
  return match ? match[1] : "";
}

function replaceElementContent(html, attribute, content) {
  const pattern = new RegExp(
    `(<([a-zA-Z][a-zA-Z0-9-]*)\\b[^>]*\\b${attribute}\\b[^>]*>)[\\s\\S]*?(<\\/\\2>)`,
    "i"
  );
  return pattern.test(html) ? html.replace(pattern, `$1${content}$3`) : html;
}

function linkHTML(label, url) {
  if (!label || !url) return "";
  const external = String(url).startsWith("http")
    ? ' target="_blank" rel="noopener noreferrer"'
    : "";
  return `<a href="${escapeHTML(url)}"${external}>${escapeHTML(label)}</a>`;
}

function paragraphHTML(text) {
  if (!text) return "";
  return String(text)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHTML(paragraph).replaceAll("\n", "<br>")}</p>`)
    .join("");
}

function sectionsHTML(page, lang) {
  return [1, 2, 3, 4, 5, 6]
    .map((number) => ({
      title: field(page, `section${number}_title`, lang),
      text: field(page, `section${number}_text`, lang),
      linkLabel: field(page, `section${number}_link_label`, lang),
      linkUrl: field(page, `section${number}_link_url`, lang)
    }))
    .filter((section) =>
      section.title || section.text || section.linkLabel || section.linkUrl
    )
    .map((section) => `
    <article class="section-row">
      <h2>${escapeHTML(section.title)}</h2>
      <div>
        ${paragraphHTML(section.text)}
        ${linkHTML(section.linkLabel, section.linkUrl)}
      </div>
    </article>`)
    .join("");
}

function summarize(text, limit = 160) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const sentenceEnd = clean.lastIndexOf(". ", limit - 1);
  if (sentenceEnd >= 80) return clean.slice(0, sentenceEnd + 1);
  const cut = clean.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

function updateMeta(html, page, lang) {
  const title = field(page, "meta_title", lang) || field(page, "title", lang);
  // Sem descrição própria no painel, usa o texto de abertura da página.
  const description = field(page, "meta_description", lang).trim() ||
    summarize(field(page, "intro", lang));

  if (title) {
    html = html.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeHTML(title)} — Ronaldo Gomes Jr.</title>`
    );
  }

  if (description) {
    html = html.replace(
      /<meta\s+name=["']description["']\s+content=["'][^"']*["']\s*\/?\s*>/i,
      () => `<meta name="description" content="${escapeHTML(description)}" />`
    );
  }

  return html;
}

function updatePhoto(html, page, lang) {
  if (!html.includes("data-about-photo")) return html;
  const photoURL = page.foto || page.photo || "";
  if (!photoURL) return html;
  const alt = lang === "en" ? "Photo of Ronaldo Gomes Jr." : "Foto de Ronaldo Gomes Jr.";
  return replaceElementContent(
    html,
    "data-about-photo",
    `<img src="${escapeHTML(photoURL)}" alt="${alt}" fetchpriority="high">`
  );
}

const pagesData = readJSON(path.join(root, "content", "pages.json"), { items: [] });
const pages = Array.isArray(pagesData.items) ? pagesData.items : [];
const publicationPages = readJSON(path.join(root, "content", "publication-pages.json"), {});

function findPage(pageId, slug, lang) {
  const general = pages.find((item) => {
    if (pageId && item.id === pageId) return true;
    if (lang === "en") return item.slug_en === slug || item.slug === slug;
    return item.slug_pt === slug || item.slug === slug;
  }) || null;
  const dedicated = pageId ? publicationPages[pageId] || null : null;
  return dedicated ? { ...(general || {}), ...dedicated } : general;
}

function walkHtml(directory) {
  if (!fs.existsSync(directory)) return [];
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walkHtml(full));
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

let synchronized = 0;
for (const filePath of [...walkHtml(path.join(out, "pt")), ...walkHtml(path.join(out, "en"))]) {
  let html = fs.readFileSync(filePath, "utf8");
  const shellMatch = html.match(/<main\b[^>]*\bdata-page-shell\b[^>]*>/i);
  if (!shellMatch) continue;

  const shellTag = shellMatch[0];
  const pageId = attributeValue(shellTag, "data-page-id");
  const slug = attributeValue(shellTag, "data-page-slug");
  const lang = attributeValue(shellTag, "data-lang") || (filePath.includes(`${path.sep}en${path.sep}`) ? "en" : "pt");
  const page = findPage(pageId, slug, lang);
  if (!page) continue;

  html = html.replace(shellTag, shellTag.replace(/>$/, ' data-content-ready="93">'));

  if (hasField(page, "title", lang)) {
    html = replaceElementContent(html, "data-page-title", escapeHTML(field(page, "title", lang)));
  }

  if (hasField(page, "intro", lang)) {
    const intro = field(page, "intro", lang);
    html = replaceElementContent(
      html,
      "data-page-intro",
      escapeHTML(intro)
    );
  }

  if (html.includes("data-page-sections")) {
    html = replaceElementContent(html, "data-page-sections", sectionsHTML(page, lang));
  }

  html = updateMeta(html, page, lang);
  html = updatePhoto(html, page, lang);
  fs.writeFileSync(filePath, html, "utf8");
  synchronized += 1;
  console.log(`Conteúdo inicial sincronizado: ${path.relative(out, filePath)}`);
}


const publicationsData = readJSON(path.join(root, "content", "publicacoes.json"), { items: [] });
const projectsData = readJSON(path.join(root, "content", "projetos.json"), { items: [] });

// Páginas dos eixos: obras e projetos marcados no painel com "Mostrar no eixo".
function relatedHTML(axis, lang) {
  const works = (publicationsData.items || [])
    .filter((item) => item && item[axis] === true && item.visivel !== false && String(item.titulo || "").trim())
    .sort((a, b) => Number(b.ano || 0) - Number(a.ano || 0) || Number(b.ordem || 0) - Number(a.ordem || 0))
    .map((item) => {
      const url = String(item.link || "").trim();
      return {
        title: String(item.titulo).replace(/\s+/g, " ").trim().replace(/\.$/, ""),
        url: /^https?:/i.test(url) ? url : "",
        meta: workMeta(item, lang)
      };
    });
  const projects = (projectsData.items || [])
    .filter((item) => item && item[axis] === true && !(item.visibilidade_definida === true && item.visivel === false))
    .map((item) => ({
      title: field(item, "titulo", lang).trim() || field(item, "titulo", lang === "en" ? "pt" : "en").trim(),
      url: lang === "en" ? "/en/projects/" : "/pt/projetos/",
      meta: [lang === "en" ? "Project" : "Projeto", item.ano_inicio && `${item.ano_inicio}–${item.ano_fim || ""}`].filter(Boolean).join(", ")
    }))
    .filter((item) => item.title);
  const items = [...works, ...projects];
  if (!items.length) return "";
  return `
  <section class="concept-perspective concept-related">
    <div class="concept-perspective-heading"><h2>${lang === "en" ? "related work" : "trabalhos relacionados"}</h2></div>
    <ul>${items.map((item) => `
      <li><h3>${linkHTML(item.title, item.url) || escapeHTML(item.title)}</h3><p>${escapeHTML(item.meta)}</p></li>`).join("")}
    </ul>
  </section>
`;
}

const conceptPages = [
  {
    id: "design",
    axis: "eixo_design",
    rootAttribute: "data-design-page",
    selectors: {
      title: ["data-design-title", "data-design-center-title"],
      intro: ["data-design-intro"],
      section1_title: ["data-perspective-title"],
      section1_text: ["data-perspective-text"]
    }
  },
  {
    id: "tecnologia-digital",
    axis: "eixo_tecnologia",
    rootAttribute: "data-tech-page",
    selectors: {
      title: ["data-tech-title"],
      intro: ["data-tech-intro"],
      section1_title: ["data-tech-perspective-title"],
      section1_text: ["data-tech-perspective-text"]
    }
  },
  {
    id: "educacao-linguistica",
    axis: "eixo_linguistica",
    rootAttribute: "data-language-page",
    selectors: {
      title: ["data-language-title"],
      intro: ["data-language-intro"],
      section1_title: ["data-language-perspective-title"],
      section1_text: ["data-language-perspective-text"]
    }
  }
];

for (const config of conceptPages) {
  const page = pages.find((item) => item && item.id === config.id);
  if (!page) continue;

  for (const lang of ["pt", "en"]) {
    const slug = lang === "en" ? page.slug_en : page.slug_pt;
    if (!slug) continue;
    const filePath = path.join(out, lang, slug, "index.html");
    if (!fs.existsSync(filePath)) continue;

    let html = fs.readFileSync(filePath, "utf8");
    const rootPattern = new RegExp(`<main\\b[^>]*\\b${config.rootAttribute}\\b[^>]*>`, "i");
    const rootMatch = html.match(rootPattern);
    if (!rootMatch) continue;

    html = html.replace(
      rootMatch[0],
      rootMatch[0].replace(/>$/, ' data-content-ready="93">')
    );

    for (const [fieldName, attributes] of Object.entries(config.selectors)) {
      const value = field(page, fieldName, lang);
      for (const attribute of attributes) {
        html = replaceElementContent(html, attribute, escapeHTML(value));
      }
    }

    // Volta discreta à página inicial, acima do título. A seta fica em assets/arte-sistemica.css.
    html = html.replace(/(<div class="page-hero [^"]*concept-copy[^"]*">\s*)(<h1\b)/, (match, open, heading) =>
      `${open}<a class="concept-back" href="/${lang}/">${lang === "en" ? "home" : "início"}</a>\n      ${heading}`);
    html = html.replace("</main>", () => `${relatedHTML(config.axis, lang)}</main>`);
    html = updateMeta(html, page, lang);
    fs.writeFileSync(filePath, html, "utf8");
    synchronized += 1;
    console.log(`Conteúdo conceitual sincronizado: ${path.relative(out, filePath)}`);
  }
}

// Buscadores e redes sociais: descrição da página inicial, URL canônica,
// versões equivalentes em PT/EN, prévia de compartilhamento e sitemap.
const siteURL = "https://www.ronaldogomesjr.com";
// Cada eixo tem a sua imagem de compartilhamento; as outras páginas usam a da página inicial.
const shareImages = {
  "/pt/design/": "design",
  "/pt/tecnologia-digital/": "tecnologia-digital",
  "/pt/educacao-linguistica/": "educacao-linguistica"
};
const shareImage = (ptURL) => `${siteURL}/assets/compartilhar-${shareImages[ptURL] || "inicio"}-2.png`; // imagem nova pede nome novo: as redes guardam a antiga

const routes = [
  ["/pt/", "/en/"],
  ["/pt/pesquisa/", "/en/research/"],
  ["/pt/projetos/", "/en/projects/"],
  ["/pt/orientacoes/", "/en/supervisions/"],
  ["/pt/publicacoes/", "/en/publications/"],
  ["/pt/publicacoes/artigos/", "/en/publications/journal-articles/"],
  ["/pt/publicacoes/capitulos/", "/en/publications/book-chapters/"],
  ["/pt/publicacoes/livros-academicos/", "/en/publications/academic-books/"],
  ["/pt/livros-didaticos/", "/en/textbooks/"],
  ["/pt/sobre/", "/en/about/"],
  ["/pt/contato/", "/en/contact/"],
  ["/pt/design/", "/en/design/"],
  ["/pt/tecnologia-digital/", "/en/digital-technology/"],
  ["/pt/educacao-linguistica/", "/en/language-education/"]
];

// Projetos: a lista completa e uma página por categoria, geradas a partir da mesma página.
const projectFilters = [
  { path: ["", ""], label: ["todos", "all"] },
  { field: "categoria_pesquisa", path: ["pesquisa/", "research/"], label: ["pesquisa", "research"], title: ["Projetos de pesquisa", "Research projects"],
    description: ["Projetos de pesquisa em andamento sobre inteligência artificial, design e tecnologias digitais na educação linguística.", "Ongoing research projects on artificial intelligence, design, and digital technologies in language education."] },
  { field: "categoria_extensao", path: ["extensao/", "outreach/"], label: ["extensão", "outreach"], title: ["Projetos de extensão", "Outreach projects"],
    description: ["Projetos de extensão em andamento que compartilham saberes sobre linguagem, tecnologia e inteligência artificial.", "Ongoing outreach projects that share knowledge about language, technology, and artificial intelligence."] },
  { field: "categoria_internacionalizacao", path: ["internacionalizacao/", "internationalisation/"], label: ["internacionalização", "internationalisation"], title: ["Projetos de internacionalização", "Internationalisation projects"],
    description: ["Projetos de internacionalização em andamento sobre letramentos críticos em inteligência artificial, com instituições parceiras.", "Ongoing internationalisation projects on critical AI literacies, with partner institutions."] }
];
const projectBase = ["/pt/projetos/", "/en/projects/"];

function projectCount(name) {
  return (projectsData.items || []).filter((item) =>
    item && (String(item.titulo_pt || "").trim() || String(item.titulo_en || "").trim()) &&
    !(item.visibilidade_definida === true && item.visivel === false) &&
    (!name || item[name] === true)
  ).length;
}

["pt", "en"].forEach((lang, index) => {
  const source = fs.readFileSync(path.join(out, projectBase[index], "index.html"), "utf8");
  for (const current of projectFilters) {
    const links = projectFilters.map((filter) => {
      const mark = filter === current ? ' aria-current="page"' : "";
      return `<li><a href="${projectBase[index]}${filter.path[index]}"${mark}>${filter.label[index]} <span>${projectCount(filter.field)}</span></a></li>`;
    }).join("");
    const bar = `<nav class="publication-filter" aria-label="${lang === "en" ? "Filter by category" : "Filtrar por categoria"}"><ul>${links}</ul></nav>\n  `;
    let html = source.replace(/<section class="section-list cms-list" data-cms="projetos"/, (match) =>
      `${bar}${match}${current.field ? ` data-categoria="${current.field}"` : ""}`);
    if (current.title) {
      html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${current.title[index]} — Ronaldo Gomes Jr.</title>`);
      html = updateMeta(html, { [`meta_description_${lang}`]: current.description[index] }, lang);
    }
    const directory = path.join(out, projectBase[index], current.path[index]);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, "index.html"), html, "utf8");
  }
});
routes.push(...projectFilters.filter((filter) => filter.field).map((filter) => projectBase.map((base, index) => base + filter.path[index])));

// Descrição da página inicial para buscadores e compartilhamento; não aparece na página.
const homeDescription = {
  pt: "Pesquisa na interseção entre design, tecnologias digitais e educação linguística. Publicações, projetos, materiais didáticos e processos em construção.",
  en: "Research at the intersection of design, digital technologies, and language education. Publications, projects, teaching materials, and works in progress."
};

// Dados estruturados (schema.org) para buscadores; não aparecem na página.
// Os perfis vêm dos links do painel, e a foto, da página Sobre.
function structuredData(ptURL, lang) {
  const profiles = (readJSON(path.join(root, "content", "links.json"), { items: [] }).items || [])
    .filter((item) => item && item.visivel !== false && /^https?:/i.test(String(item.link || "")))
    .map((item) => item.link.trim());
  const orcid = profiles.find((link) => link.includes("orcid.org/"));
  const photo = (pages.find((item) => item && item.id === "sobre") || {}).foto;
  const personId = `${siteURL}/#ronaldo`;
  const person = {
    "@type": "Person",
    "@id": personId,
    name: "Ronaldo Corrêa Gomes Júnior",
    alternateName: "Ronaldo Gomes Jr.",
    url: `${siteURL}/${lang}/`,
    ...(photo && { image: `${siteURL}${photo}` }),
    jobTitle: lang === "en" ? "Associate Professor" : "Professor Associado",
    worksFor: {
      "@type": "CollegeOrUniversity",
      name: lang === "en" ? "Federal University of Minas Gerais (UFMG)" : "Universidade Federal de Minas Gerais (UFMG)",
      url: "https://ufmg.br/"
    },
    knowsAbout: lang === "en"
      ? ["design", "digital technology", "language education"]
      : ["design", "tecnologia digital", "educação linguística"],
    ...(orcid && { identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: orcid.split("/").pop() } }),
    sameAs: profiles
  };
  const inLanguage = lang === "en" ? "en" : "pt-BR";
  const graphs = {
    "/pt/": [
      { "@type": "WebSite", "@id": `${siteURL}/#site`, name: "Ronaldo Gomes Jr.", url: `${siteURL}/`, inLanguage: ["pt-BR", "en"], author: { "@id": personId } },
      person
    ],
    "/pt/sobre/": [{ "@type": "ProfilePage", inLanguage, mainEntity: person }]
  };
  if (!graphs[ptURL]) return "";
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graphs[ptURL] }).replaceAll("<", "\\u003c");
  return `  <script type="application/ld+json">${json}</script>\n`;
}

function headTags(html, url, ptURL, enURL, lang) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "Ronaldo Gomes Jr.";
  const description =
    (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || "";
  return `  <link rel="canonical" href="${siteURL}${url}" />
  <link rel="alternate" hreflang="pt-BR" href="${siteURL}${ptURL}" />
  <link rel="alternate" hreflang="en" href="${siteURL}${enURL}" />
  <link rel="alternate" hreflang="x-default" href="${siteURL}${ptURL}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Ronaldo Gomes Jr." />
  <meta property="og:locale" content="${lang === "en" ? "en_US" : "pt_BR"}" />
  <meta property="og:url" content="${siteURL}${url}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${shareImage(ptURL)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
${structuredData(ptURL, lang)}`;
}

// Página inicial: trabalhos recentes.
// Usa os itens marcados como "Destaque" no painel. Sem nenhum, os três mais recentes.
function recentWorks() {
  const items = (publicationsData.items || [])
    .filter((item) => item && item.visivel !== false && String(item.titulo || "").trim())
    .sort((a, b) => Number(b.ano || 0) - Number(a.ano || 0) || Number(b.ordem || 0) - Number(a.ordem || 0));
  const featured = items.filter((item) => item.destaque === true);
  return (featured.length ? featured : items).slice(0, 3);
}

function workMeta(item, lang) {
  const kinds = lang === "en"
    ? { capitulo: "Book chapter", livro_academico: "Book" }
    : { capitulo: "Capítulo", livro_academico: "Livro" };
  return [kinds[item.tipo] || String(item.veiculo || "").trim(), item.ano].filter(Boolean).join(", ");
}

function recentWorksHTML(lang) {
  return recentWorks().map((item) => {
    const title = escapeHTML(String(item.titulo).trim());
    const url = String(item.link || "").trim();
    const heading = /^https?:/i.test(url)
      ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${title}</a>`
      : title;
    return `<li><h3>${heading}</h3><p>${escapeHTML(workMeta(item, lang))}</p></li>`;
  }).join("");
}

const routedFiles = new Set();
for (const [ptURL, enURL] of routes) {
  for (const [lang, url, otherURL] of [["pt", ptURL, enURL], ["en", enURL, ptURL]]) {
    const filePath = path.join(out, url, "index.html");
    if (!fs.existsSync(filePath)) throw new Error(`Página ausente: ${url}`);
    routedFiles.add(filePath);

    let html = fs.readFileSync(filePath, "utf8");
    if (url === `/${lang}/`) {
      html = updateMeta(html, { [`meta_description_${lang}`]: homeDescription[lang] }, lang);
      html = replaceElementContent(html, "data-home-recent", recentWorksHTML(lang).replaceAll("$", "$$$$"));
    }
    html = html.replace(
      /(<a class="lang-link" href=")[^"]*(")/,
      (_, before, after) => `${before}${otherURL}${after}`
    );
    html = html.replace("</head>", () => `${headTags(html, url, ptURL, enURL, lang)}</head>`);
    fs.writeFileSync(filePath, html, "utf8");
  }
}

// Publicações: a mesma barra de filtro na lista completa e nas listas por tipo.
// Cada opção é um endereço próprio, e os nomes vêm dos títulos editados no painel.
const publicationFilters = [
  { url: ["/pt/publicacoes/", "/en/publications/"], label: ["todas", "all"] },
  { url: ["/pt/publicacoes/artigos/", "/en/publications/journal-articles/"], id: "artigos", type: "artigo", label: ["artigos", "journal articles"] },
  { url: ["/pt/publicacoes/capitulos/", "/en/publications/book-chapters/"], id: "capitulos", type: "capitulo", label: ["capítulos", "book chapters"] },
  { url: ["/pt/publicacoes/livros-academicos/", "/en/publications/academic-books/"], id: "livros-academicos", type: "livro_academico", label: ["livros acadêmicos", "academic books"] }
];

function publicationCount(type) {
  const keys = (publicationsData.items || [])
    .filter((item) => item && item.visivel !== false && (!type || item.tipo === type))
    .map((item) => [item.tipo, item.ano, String(item.titulo || "").trim().toLowerCase(), String(item.link || "").trim().toLowerCase()].join("|"));
  return new Set(keys).size;
}

["pt", "en"].forEach((lang, index) => {
  for (const current of publicationFilters) {
    const filePath = path.join(out, current.url[index], "index.html");
    const links = publicationFilters.map((filter) => {
      const label = (filter.id && field(publicationPages[filter.id], "title", lang).trim()) || filter.label[index];
      const mark = filter === current ? ' aria-current="page"' : "";
      return `<li><a href="${filter.url[index]}"${mark}>${escapeHTML(label)} <span>${publicationCount(filter.type)}</span></a></li>`;
    }).join("");
    const bar = `<nav class="publication-filter" aria-label="${lang === "en" ? "Filter by type" : "Filtrar por tipo"}"><ul>${links}</ul></nav>\n  `;
    const html = fs.readFileSync(filePath, "utf8");
    fs.writeFileSync(filePath, html.replace(/<section class="section-list cms-list" data-cms="publicacoes"/, (match) => bar + match), "utf8");
  }
});

// Versões clara e escura: o tema guardado entra antes da primeira pintura da página
// e o botão fica no cabeçalho. O clique é tratado em assets/site.js.
const themeScript = '<script>try{if(localStorage.getItem("tema")==="escuro")document.documentElement.dataset.tema="escuro";if(sessionStorage.getItem("arte-mae"))document.documentElement.classList.add("mae-chega")}catch(e){}</script>';
// A transição entre páginas também é declarada aqui: só na folha de estilo, o navegador
// às vezes decide abrir a página sem ela. Os efeitos ficam em assets/style.css.
const transitionStyle = "<style>@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto;types:pagina}}</style>";
const fontPreload = ["andada-pro", "rosario"]
  .map((name) => `<link rel="preload" href="/assets/fonts/${name}/${name}-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />\n  `)
  .join("");

function themeButton(lang) {
  const label = lang === "en" ? "Dark theme" : "Versão escura";
  return `<button type="button" class="theme-toggle" aria-pressed="false" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.25"/><path d="M12 3.75a8.25 8.25 0 0 1 0 16.5z"/></svg></button>\n  `;
}

// Artes das páginas internas (assets/arte-paginas.js): os 64 pontos da base64, sobre o fio que já divide cada uma.
// O código vem do título de cada página, editado no painel.
const semPreencher = (text) => Buffer.from(text, "utf8").toString("base64").replace(/=+$/, "");
function pageArt(cena, forma, { codigo = "", dados = "" } = {}) {
  return `<div class="arte-pagina arte-pagina--${forma} arte-pagina--${cena}" aria-hidden="true"><canvas data-pagina="${cena}" data-codigo="${codigo}" data-dados="${escapeHTML(dados)}"></canvas></div>`
    .replace(["404", "caracteres"].includes(cena) ? ' aria-hidden="true"' : "", "");
}

function addPageArt(url, art, place) {
  const filePath = path.join(out, url.endsWith(".html") ? url : path.join(url, "index.html"));
  const html = fs.readFileSync(filePath, "utf8");
  const title = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "").trim();
  const next = place(html, art(title, html));
  if (next === html) console.warn(`Aviso: sem lugar para a arte em ${url}`);
  if (html.includes("/assets/arte-paginas.js")) return fs.writeFileSync(filePath, next, "utf8"); // a página já tem outra arte
  fs.writeFileSync(filePath, next
    .replace("</head>", '  <link rel="stylesheet" href="/assets/arte-paginas.css" />\n</head>')
    .replace("</body>", '<script src="/assets/arte-caracteres.js"></script>\n<script src="/assets/arte-paginas.js"></script>\n</body>'), "utf8");
}
// Os anos citados em uma seção da página, sem repetição e em ordem.
function yearsIn(html, heading) {
  const section = html.split('<article class="section-row">').find((part) => heading.test((part.match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || "")) || "";
  return [...new Set(section.replace(/<[^>]*>/g, " ").match(/\b(?:19|20)\d\d\b/g) || [])].sort().join(",");
}
// O campo da palavra em base64, em Sobre. Fica oculto sem JavaScript, e o texto digitado não sai da página.
const wordField = (i) => {
  const [label, example, note] = [
    ["Escreva uma palavra e veja como ela fica em base64", "ex.: língua", "O texto fica só no seu navegador. No código, as letras mais claras são repetições, e o sinal = só completa o tamanho."],
    ["Type a word and see it in base64", "e.g. língua", "The text stays in your browser. In the code, lighter letters are repeats, and the = sign only fills the length."]
  ][i];
  return `<div class="palavra-base64" hidden>
          <label for="palavra-base64">${label}</label>
          <div class="palavra-base64__linha"><input id="palavra-base64" type="text" maxlength="24" placeholder="${example}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" /><output for="palavra-base64"></output></div>
          <p>${note}</p>
        </div>`;
};
const beforeList = (html, art) => html.replace(/<section class="section-list/, (match) => `${art}\n  ${match}`);
const beforeHero = (html, art) => html.replace(/<section class="page-hero/, (match) => `${art}
  ${match}`);
const afterMain = (html, art) => html.replace("</main>", () => `  ${art}\n</main>`);

["pt", "en"].forEach((lang, i) => {
  const noTitulo = (title) => pageArt("titulo", "regua", { codigo: semPreencher(title) });
  const comTitulo = [["/pt/pesquisa/", "/en/research/"][i], ["/pt/orientacoes/", "/en/supervisions/"][i], ...projectFilters.map((f) => projectBase[i] + f.path[i]), ...publicationFilters.map((f) => f.url[i])];
  for (const url of comTitulo) addPageArt(url, noTitulo, beforeList);
  addPageArt(["/pt/livros-didaticos/", "/en/textbooks/"][i], () => pageArt("livros", "regua", { dados: "12345,6789,0" }), beforeList);
  addPageArt(["/pt/sobre/", "/en/about/"][i], (title, html) => pageArt("sobre", "rede", { dados: yearsIn(html, /Formação e atuação|Education and position/) }), (html, art) => html.replace(/<section class="page-hero about-page-hero">/, (match) => `${match}\n    ${art}`));
  addPageArt(["/pt/sobre/", "/en/about/"][i], () => pageArt("caracteres", "cena"), (html, art) => html.replace(/<h2>(?:Concepção visual|Visual concept)<\/h2>[\s\S]*?<\/article>/, (match) => `${match.replace(/<\/div>\s*<\/article>$/, () => `${wordField(i)}\n      </div>\n    </article>`)}\n    ${art}`));
  addPageArt(["/pt/contato/", "/en/contact/"][i], () => pageArt("contato", "titulo"), beforeHero);
});
addPageArt("404.html", () => pageArt("404", "cena", { codigo: semPreencher("404") }), afterMain);

const notFound = path.join(out, "404.html");
for (const filePath of [notFound, ...walkHtml(path.join(out, "pt")), ...walkHtml(path.join(out, "en"))]) {
  if (!fs.existsSync(filePath)) continue;
  const html = fs.readFileSync(filePath, "utf8");
  const lang = /<html[^>]+lang="en/i.test(html) ? "en" : "pt";
  fs.writeFileSync(filePath, html
    .replace(/<link rel="stylesheet"/, () => `${themeScript}\n  ${transitionStyle}\n  ${fontPreload}<link rel="stylesheet"`)
    .replace(/<button[^>]*class="menu-toggle"/, (match) => themeButton(lang) + match), "utf8");
}

for (const filePath of [...walkHtml(path.join(out, "pt")), ...walkHtml(path.join(out, "en"))]) {
  if (!routedFiles.has(filePath)) {
    console.warn(`Aviso: ${path.relative(out, filePath)} não está em routes e ficou fora do sitemap.`);
  }
}

const sitemapEntries = routes.flatMap(([ptURL, enURL]) => [ptURL, enURL].map((url) => `  <url>
    <loc>${siteURL}${url}</loc>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="${siteURL}${ptURL}" />
    <xhtml:link rel="alternate" hreflang="en" href="${siteURL}${enURL}" />
  </url>`));

fs.writeFileSync(
  path.join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries.join("\n")}
</urlset>
`,
  "utf8"
);
fs.writeFileSync(
  path.join(out, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteURL}/sitemap.xml\n`,
  "utf8"
);

// Listas, menu e rodapé prontos no HTML (ver prerender.js).
async function prerenderPages() {
  let done = 0;
  for (const filePath of routedFiles) {
    try {
      fs.writeFileSync(filePath, await prerender(fs.readFileSync(filePath, "utf8"), out), "utf8");
      done += 1;
    } catch (error) {
      console.warn(`Aviso: ${path.relative(out, filePath)} será montada no navegador (${error.message}).`);
    }
  }
  console.log(`Static site copied to /public; ${synchronized} dynamic pages synchronized; ${done} prerendered.`);
}

prerenderPages();
