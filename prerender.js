// Grava no HTML, durante o build, o que os scripts de assets/ montariam no navegador:
// menu, rodapé, abertura da página inicial, publicações, projetos, orientações,
// livros didáticos, contatos e grupos de pesquisa.
//
// Os próprios scripts são executados aqui, com um documento mínimo, para que exista uma
// única versão de cada lista. O que fica pronto recebe data-pronto, e o navegador não
// o monta de novo. Se algo falhar, a página segue como antes: a lista é montada no navegador.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RENDERERS = /^(site-content|home-content|footer-links|publicacoes-por-ano|cms-render|cms-render-v64|projects-render-v78|academic-books-render-v79|supervisions-render|textbooks-render-v83|research-groups-v72)\.js$/;
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

const escapeAttribute = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const unescape = (value) => value.replaceAll("&quot;", '"').replaceAll("&#039;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
const camel = (name) => name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

function parseElements(html) {
  const elements = [];
  const stack = [];
  const token = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>]+))?)*)\s*(\/?)>/g;
  for (const match of html.matchAll(token)) {
    if (!match[3]) continue;
    const tag = match[3].toLowerCase();
    if (match[2]) {
      const index = stack.findLastIndex((element) => element.tag === tag);
      if (index < 0) continue;
      stack[index].innerEnd = match.index;
      stack.length = index;
      continue;
    }
    const attributes = new Map();
    for (const [, name, a, b, c] of match[4].matchAll(/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g)) {
      attributes.set(name.toLowerCase(), unescape(a ?? b ?? c ?? ""));
    }
    const element = createElement(tag, attributes);
    element.start = match.index;
    element.innerStart = element.innerEnd = match.index + match[0].length;
    elements.push(element);
    if (!VOID.has(tag) && !match[5]) stack.push(element);
  }
  return elements;
}

function createElement(tag, attributes) {
  const element = {
    tag,
    attributes,
    content: null,
    touched: false,
    getAttribute: (name) => attributes.get(name) ?? null,
    hasAttribute: (name) => attributes.has(name),
    setAttribute(name, value) { attributes.set(name, String(value)); element.touched = true; },
    addEventListener() {},
    querySelectorAll: () => [],
    get href() { return attributes.get("href") || ""; },
    get lang() { return attributes.get("lang") || ""; },
    get innerHTML() { return element.content ?? ""; },
    set innerHTML(value) { element.content = String(value); },
    set textContent(value) { element.content = escapeAttribute(value).replaceAll("&quot;", '"'); },
    dataset: new Proxy({}, {
      get: (_, key) => [...attributes].find(([name]) => name.startsWith("data-") && camel(name.slice(5)) === key)?.[1]
    }),
    classList: {
      toggle(name, force) {
        const classes = new Set((attributes.get("class") || "").split(/\s+/).filter(Boolean));
        const on = force ?? !classes.has(name);
        if (on) classes.add(name); else classes.delete(name);
        element.setAttribute("class", [...classes].join(" "));
        return on;
      }
    }
  };
  return element;
}

// Seletores usados pelos scripts: tag, .classe e [atributo="valor"], sem combinadores.
function matcher(source) {
  const selector = source.replaceAll(":not([data-pronto])", "");
  if (!/^[\w-]*(?:\.[\w-]+|\[[\w-]+(?:="[^"]*")?\])*$/.test(selector)) throw new Error(`Seletor não previsto: ${selector}`);
  const tag = selector.match(/^[\w-]+/)?.[0];
  const classes = [...selector.replace(/\[[^\]]*\]/g, "").matchAll(/\.([\w-]+)/g)].map((match) => match[1]);
  const attributes = [...selector.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)];
  return (element) =>
    (!tag || element.tag === tag) &&
    classes.every((name) => (element.attributes.get("class") || "").split(/\s+/).includes(name)) &&
    attributes.every(([, name, value]) => element.attributes.has(name) && (value === undefined || element.attributes.get(name) === value));
}

// Troca do fim para o começo, para que as posições anteriores continuem válidas.
// A tag de abertura e o conteúdo são trocas separadas: um elemento externo pode mudar
// só a classe enquanto um interno recebe a lista.
function serialize(html, elements) {
  const changes = [];
  for (const element of elements) {
    if (element.content !== null) {
      element.attributes.set("data-pronto", "");
      changes.push([element.innerStart, element.innerEnd, element.content]);
    }
    if (element.content !== null || element.touched) {
      const attributes = [...element.attributes].map(([name, value]) => value === "" ? ` ${name}` : ` ${name}="${escapeAttribute(value)}"`).join("");
      changes.push([element.start, element.innerStart, `<${element.tag}${attributes}>`]);
    }
  }
  return changes
    .sort((a, b) => b[0] - a[0])
    .reduce((result, [start, end, text]) => result.slice(0, start) + text + result.slice(end), html);
}

async function prerender(html, out) {
  const elements = parseElements(html);
  const scripts = [...html.matchAll(/<script src="\/assets\/([^"?]+)[^"]*"/g)].map((match) => match[1]).filter((name) => RENDERERS.test(name));
  const ready = [];
  const errors = [];
  const select = (selector) => elements.filter(matcher(selector));
  const document = {
    documentElement: elements.find((element) => element.tag === "html"),
    querySelector: (selector) => select(selector)[0] || null,
    querySelectorAll: select,
    addEventListener: (type, handler) => { if (type === "DOMContentLoaded") ready.push(handler); }
  };
  const context = vm.createContext({
    document,
    URL,
    console: { log() {}, warn() {}, error: (...values) => errors.push(values.map(String).join(" ")) },
    fetch: async (url) => {
      const file = path.join(out, String(url).split("?")[0]);
      return { ok: fs.existsSync(file), status: 200, json: async () => JSON.parse(fs.readFileSync(file, "utf8")) };
    }
  });
  context.window = context;

  for (const name of scripts) vm.runInContext(fs.readFileSync(path.join(out, "assets", name), "utf8"), context, { filename: name });
  for (const handler of ready) await handler();
  await new Promise((resolve) => setImmediate(resolve));
  if (errors.length) throw new Error(errors.join("; "));
  return serialize(html, elements);
}

module.exports = { prerender };
