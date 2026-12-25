// Apresentação das publicações: um bloco por ano, autores separados por ponto e
// vírgula e o nome de Ronaldo em destaque. Nada é alterado nos dados do painel.
window.PublicacoesPorAno = (function () {
  const NOME = /Ronaldo\s+(?:Corr[êe]a\s+|C\.\s*)?Gomes\s+J(?:[úu]nior|r\.?)/gi;

  function escapeHTML(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // Quem já usa ponto e vírgula fica como está: ali a vírgula pode fazer parte do nome.
  function autores(value) {
    const texto = String(value || "").trim();
    const nomes = texto.split(texto.includes(";") ? ";" : ",").map((nome) => nome.trim()).filter(Boolean);
    return escapeHTML(nomes.join("; ")).replace(NOME, "<strong>$&</strong>");
  }

  // O título leva ao trabalho, como na página inicial e nos eixos.
  function titulo(value, url) {
    const texto = escapeHTML(String(value || "").trim());
    if (!url || url === "#") return texto;
    return `<a class="title-link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${texto}</a>`;
  }

  // Mesmo destino do título: fica visível, mas não se repete no teclado nem no leitor de tela.
  function acesso(url, label, className) {
    if (!url || url === "#") return "";
    return `<a${className ? ` class="${className}"` : ""} href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">${escapeHTML(label)}</a>`;
  }

  // Periódico ou livro, com volume, número, páginas e DOI quando preenchidos no painel.
  function fonte(item, lang, tipo) {
    const detalhes = String(item.detalhes || "").trim();
    const local = lang !== "en" ? detalhes : detalhes
      .replace(/\bv\. /g, "vol. ").replace(/\bn\. /g, "no. ").replace(/\bp\. (?=\d+[–-]\d)/g, "pp. ");
    const veiculo = [String(item.veiculo || "").trim(), local].filter(Boolean).join(", ");
    const doi = String(item.doi || "").trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "");
    const partes = [tipo, veiculo].filter(Boolean).map(escapeHTML);
    if (/^10\.\d{4,}\/\S+$/.test(doi)) {
      partes.push(`<a class="publication-doi" href="https://doi.org/${escapeHTML(encodeURI(doi))}" target="_blank" rel="noopener noreferrer">DOI ${escapeHTML(doi)}</a>`);
    }
    return partes.length ? `<p class="publication-source">${partes.join(" · ")}</p>` : "";
  }

  // Os itens já chegam em ordem decrescente de ano.
  function agrupa(items, itemHTML) {
    const anos = new Map();
    items.forEach((item) => {
      const ano = String(item.ano || "").trim();
      if (!anos.has(ano)) anos.set(ano, []);
      anos.get(ano).push(item);
    });
    return Array.from(anos, ([ano, lista]) => `
      <section class="section-row year-group">
        <h2>${escapeHTML(ano)}</h2>
        <ol class="year-items">
          ${lista.map((item) => `<li class="publication-details">${itemHTML(item)}</li>`).join("")}
        </ol>
      </section>
    `).join("");
  }

  return { autores, agrupa, titulo, acesso, fonte };
})();
