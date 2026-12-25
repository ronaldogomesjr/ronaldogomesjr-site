/*
  Artes das páginas internas: os mesmos 64 pontos da base64, em escala menor que a das artes dos eixos.
  Nas páginas de conteúdo, um desenho pequeno ao lado do título, ligado ao que a página traz. Ele se forma uma vez, em menos de cinco segundos, e fica parado.
    pesquisa       três linhas que se encontram em um ponto
    projetos       um contorno que ainda não se fechou
    orientacoes    dois percursos lado a lado; um deles segue sozinho
    publicacoes    linhas de um parágrafo; os caracteres do título, em base64, se abrem um a um
    livros         dez lombadas, uma por volume, com os dez algarismos
    sobre          só os pontos em ordem, no fio que antecede "Concepção visual"
    contato        dois grupos de pontos e a linha que se forma entre eles
    404            os três algarismos do erro e os quatro caracteres em que a base64 os transforma; tem botão de pausa
  Uso: <canvas data-pagina="..." data-codigo="..." data-dados="...">, montado em build.js.
*/
(() => {
  const N = 64, TAU = Math.PI * 2;
  const acaso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
  const mistura = (a, b, k) => a + (b - a) * k;
  const resto = (a, b) => ((a % b) + b) % b;
  const CLARO = { linha: '71,83,79', fundo: '#faf9f6', eixos: ['#687d64', '#255a60', '#a47744'] };
  const NOTURNO = { linha: '196,206,198', fundo: '#141a19', eixos: ['#9db398', '#8fc0c5', '#d3a878'] };

  // Os mesmos pontos de arte-sistemica.js: tipo, tamanho, cor e caractere não mudam.
  const MAIUSCULA = 0, ALGARISMO = 2, MAIS = 3;
  const TIPOS = []; for (let k = 0, n = 0; k < N; k++) TIPOS.push(k >= N - 2 ? MAIS + k - (N - 2) : k % 6 === 3 ? ALGARISMO : n++ % 2);
  const TAMANHOS = TIPOS.map((tipo, k) => [5.6 + 3 * acaso(k + 50) ** 2, 3.5 + .5 * acaso(k + 50), 5.2, 7.6, 7.6][tipo]);
  const CARACTERES = (() => { const vez = [0, 26, 52, 62, 63]; return TIPOS.map((tipo) => vez[tipo]++); })();
  const GLIFOS = CARACTERES.map((i) => { const [nome, meia, forma] = window.ARTE_CARACTERES[i]; return { nome, meia: meia / 1000, forma: new Path2D(forma) }; });
  const EM_ORDEM = CARACTERES.map((i, k) => [i, k]).sort((a, b) => a[0] - b[0]).map((p) => p[1]); // do A à barra
  const doNome = (nome) => GLIFOS.findIndex((g) => g.nome === nome);

  const traco = (c, ps) => { c.beginPath(); ps.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); };
  const risco = (c, g, a, l = 1.2) => { c.strokeStyle = `rgba(${g.cor.linha},${limita(a)})`; c.lineWidth = l; };
  const arqueado = (A, B, arco) => { const M = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * arco, (A[1] + B[1]) / 2 + (B[0] - A[0]) * arco]; return (q) => [0, 1].map((e) => (1 - q) ** 2 * A[e] + 2 * q * (1 - q) * M[e] + q * q * B[e]); };
  const janela = (s, dura, borda = .22) => suave(s / borda) * (1 - suave((s - dura + borda) / borda)); // abre, espera e fecha

  // Leitura: os caracteres de um código se abrem um a um, na ordem. Cabe em menos de cinco segundos.
  function leitura(codigo) {
    const ks = [...codigo].map(doNome), passo = Math.min(.36, 3.6 / ks.length), dura = Math.max(passo * 1.9, .55);
    return { fim: .5 + passo * (ks.length - 1) + dura, letra: (k, t) => ks.reduce((u, x, n) => (x === k ? Math.max(u, janela(t - .5 - n * passo, dura)) : u), 0) };
  }

  // Lugar para mais um nó em um grupo irregular, dentro de um círculo: entre vários ao acaso, o mais afastado dos outros.
  function espalha(postos, k, em) {
    let melhor = -1, fica; for (let v = 0; v < 14; v++) { const p = em(acaso(k * 3 + v * 17 + 5) * TAU, Math.sqrt(acaso(k * 7 + v * 11 + 9))), d = Math.min(9, ...postos.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))); if (d > melhor) { melhor = d; fica = p; } }
    return fica;
  }

  // Uma curva que passa por todos os pontos de V; u vai de 0 a 1.
  function curva(V, u) {
    const n = limita(u) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(n)), q = n - i, p = (o) => V[limita(i + o, 0, V.length - 1)];
    return [0, 1].map((e) => { const [a, b, d, f] = [p(-1)[e], p(0)[e], p(1)[e], p(2)[e]]; return b + .5 * q * (d - a + q * (2 * a - 5 * b + 4 * d - f + q * (3 * (b - d) + f - a))); });
  }
  function trilha(c, g, em, de, ate, cor) {
    if (ate <= de) return; risco(c, g, .55, 1.1); if (cor) { c.strokeStyle = cor; c.globalAlpha = .65; }
    traco(c, Array.from({ length: 60 }, (_, i) => { const p = em(mistura(de, ate, i / 59)); return [p[0] * g.w, p[1] * g.h]; })); c.globalAlpha = 1;
  }
  // Os pontos chegam de perto, um após o outro, e o traço os acompanha; depois tudo fica parado.
  const chegada = ({ onde, quando, traca }) => ({
    fim: 4.4, pequeno: true,
    pos(k, t, g) { const [x, y] = onde(k), solto = 1 - suave((t - .3 - quando(k) * 2) / 1.7); return [x * g.w + (acaso(k + 71) - .5) * g.w * .12 * solto, y * g.h + (acaso(k + 172) - .5) * g.h * .34 * solto]; },
    linhas(c, P, t, g) { traca(c, g, limita((t - 1.5) / 2.4)); }
  });

  const CENAS = {
    // Pesquisa: três linhas, cada uma na cor de um eixo, que se encontram em um ponto.
    pesquisa() {
      const M = [.1, -.02], ramos = [[[-.4, -.4], .14], [[-.16, .47], .16], [[.47, .16], .2]].map(([de, arco]) => arqueado(de, M, arco)), encontro = N - 2, vez = [0, 0, 0], total = [22, 21, 20];
      const lugar = TIPOS.map((_, k) => (k === encontro ? null : [k % 3, vez[k % 3]++]));
      const u = (k) => (lugar[k] ? lugar[k][1] / total[lugar[k][0]] : 1);
      return chegada({ onde: (k) => (lugar[k] ? ramos[lugar[k][0]](u(k)) : M), quando: u, traca(c, g, p) { ramos.forEach((r, f) => trilha(c, g, r, 0, p, g.cor.eixos[f])); } });
    },
    // Projetos: um contorno com um lado para cada projeto em andamento; o último lado ainda não se fechou, e alguns pontos estão a caminho.
    projetos({ dados }) {
      const L = limita(Number(dados) || 5, 3, 9), V = Array.from({ length: L + 1 }, (_, i) => { const a = -.5 + i / L * TAU, r = i % L ? 1 + (acaso(i + 2) - .5) * .16 : 1; return [.2 + Math.cos(a) * .235 * r, .03 + Math.sin(a) * .46 * r]; });
      const contorno = (u) => { const n = limita(u) * (L - .62), i = Math.min(L - 1, Math.floor(n)); return [0, 1].map((e) => mistura(V[i][e], V[i + 1][e], n - i)); };
      const A = contorno(1), B = V[L], SOLTOS = [[.3, .02, -.13], [.52, .045, .02], [.66, .015, -.2], [.86, .075, -.1]].map(([u, x, y]) => [mistura(A[0], B[0], u) + x, mistura(A[1], B[1], u) + y]);
      const ks = EM_ORDEM.slice().sort((a, b) => acaso(a + 3) - acaso(b + 3)), n = N - SOLTOS.length, i = ks.map((_, k) => ks.indexOf(k));
      return chegada({ onde: (k) => (i[k] < n ? contorno(i[k] / (n - 1)) : SOLTOS[i[k] - n]), quando: (k) => Math.min(1, i[k] / n), traca(c, g, p) { if (p <= 0) return; risco(c, g, .55, 1.1); traco(c, Array.from({ length: 90 }, (_, q) => { const z = contorno(q / 89 * p); return [z[0] * g.w, z[1] * g.h]; })); } });
    },
    // Orientações: dois percursos lado a lado; um deles termina, e o outro segue sozinho.
    orientacoes() {
      const longo = (u) => curva([[-.48, .4], [-.24, .3], [0, .2], [.2, -.04], [.34, -.28], [.48, -.42]], u), curto = (u) => curva([[-.48, .14], [-.25, .06], [-.02, -.06], [.12, -.2]], u);
      const ks = EM_ORDEM.slice().sort((a, b) => acaso(a + 5) - acaso(b + 5)), n = 40, i = ks.map((_, k) => ks.indexOf(k));
      return chegada({ onde: (k) => (i[k] < n ? longo(i[k] / (n - 1)) : curto((i[k] - n) / (N - n - 1))), quando: (k) => (i[k] < n ? i[k] / n : (i[k] - n) / (N - n) * .62), traca(c, g, p) { trilha(c, g, longo, 0, p); trilha(c, g, curto, 0, Math.min(1, p / .62)); } });
    },
    // Publicações: os 64 caracteres em ordem, em linhas de texto; os do título, codificado em base64, se abrem um a um.
    publicacoes({ codigo }) {
      const LINHAS = [15, 14, 15, 13, 7], l = leitura(codigo);
      return { ...l, pequeno: true, letra: (k, t, g) => (g.w > 200 ? l.letra(k, t) : 0), pos(k, t, g) { let i = CARACTERES[k], f = 0; while (i >= LINHAS[f]) i -= LINHAS[f++]; return [((i + .5) / 15 - .5) * g.w * .9 + g.w * .04, (f - 2) * g.h * .2]; } };
    },
    // Livros didáticos: dez lombadas, uma por volume, reunidas por coleção; os dez algarismos se abrem na ordem dos anos.
    livros({ dados }) {
      const grupos = dados.split(','), T = grupos.join('').length, passo = .072, lombadas = [];
      grupos.forEach((grupo, n) => [...grupo].forEach((x) => { const i = lombadas.length, so = grupo.length === 1; lombadas.push({ x: .47 - (T - i - .5) * passo - (so ? .066 : .055) + (n === 0 ? -.012 : 0), alto: [.74, .84, .7][n % 3], tomba: so ? -.2 : 0, k: doNome(x), n }); }));
      const outros = EM_ORDEM.filter((k) => !lombadas.some((b) => b.k === k)), lugar = {}, q = lombadas.map((_, i) => Math.floor(outros.length / T) + (i < outros.length % T ? 1 : 0));
      lombadas.forEach((b, i) => { lugar[b.k] = [i, .15]; outros.splice(0, q[i]).forEach((k, m) => { lugar[k] = [i, .88 - m * .095]; }); });
      // Ponto da lombada: d para os lados, u da base ao topo. A que está só se apoia nas outras.
      const em = (b, d, u, g) => { const l = passo * .42 * g.w, h = b.alto * g.h, a = b.tomba, X = d * l + l, Y = -u * h; return [b.x * g.w - l + X * Math.cos(a) - Y * Math.sin(a) + (a ? h * Math.sin(-a) + l * .2 : 0), .47 * g.h + X * Math.sin(a) + Y * Math.cos(a)]; };
      return {
        fim: 4.7, pequeno: true, ponto: .74,
        pos: (k, t, g) => em(lombadas[lugar[k][0]], 0, lugar[k][1], g),
        letra: (k, t, g) => { const i = lombadas.findIndex((b) => b.k === k); return i < 0 || g.w < 200 ? 0 : janela(t - .5 - i * .2 - lombadas[i].n * .3, 1.5); },
        linhas(c, P, t, g) { for (const b of lombadas) { c.strokeStyle = g.cor.eixos[b.n % 3]; c.globalAlpha = .6; c.lineWidth = 1.1; traco(c, [[-1, 0], [-1, 1], [1, 1], [1, 0], [-1, 0]].map(([d, u]) => em(b, d, u, g))); } c.globalAlpha = 1; }
      };
    },
    // No fio que antecede "Concepção visual", onde o texto fala dos 64 caracteres, abrem-se os que limitam cada conjunto.
    sobre: () => ({ fim: 4.8, ponto: .5, pos: (k, t, g) => [mistura(-.5, .5, (CARACTERES[k] + .5) / N) * g.w, 0], letra: (k, t) => { const n = 'AZaz09+/'.indexOf(GLIFOS[k].nome); return n < 0 ? 0 : janela(t - .5 - n * .5, .72); } }),
    // Dois grupos separados, de tamanhos diferentes, e uma linha tênue que se forma entre eles.
    contato() {
      const LADOS = [{ n: 38, x: -.3, y: .03, rx: .19, ry: .38 }, { n: 26, x: .345, y: -.1, rx: .145, ry: .31 }], casa = [], lado = [], postos = [[], []];
      EM_ORDEM.slice().sort((a, b) => acaso(a + 11) - acaso(b + 11)).forEach((k, i) => { const f = i < LADOS[0].n ? 0 : 1; lado[k] = f; casa[k] = espalha(postos[f], k + 40, (a, r) => [Math.cos(a) * r, Math.sin(a) * r]); postos[f].push(casa[k]); });
      const vira = (f, borda) => casa.reduce((m, p, k) => (lado[k] === f && (m < 0 || p[0] * borda - Math.abs(p[1]) * .5 > casa[m][0] * borda - Math.abs(casa[m][1]) * .5) ? k : m), -1), de = vira(0, 1), ate = vira(1, -1);
      return {
        fim: 4.6, ponto: .7,
        pos(k, t, g) { const l = LADOS[lado[k]], s = Math.min(t, 4.6), solto = 1 - suave((s - 3) / 1.6); return [(l.x + casa[k][0] * l.rx) * g.w + Math.sin(s * .8 + k) * 3 * solto, (l.y + casa[k][1] * l.ry) * g.h + Math.cos(s * .7 + k * 2) * 3 * solto]; },
        linhas(c, P, t, g) { const u = suave((t - .8) / 3.2), em = arqueado(P[de], P[ate], -.16); if (u > 0) { risco(c, g, .7, 1.2); traco(c, Array.from({ length: 50 }, (_, i) => em(i / 49 * u))); } }
      };
    },
    // 4, 0 e 4 são três bytes, 24 bits; a base64 os reparte em quatro grupos de 6 bits: N, D, A e 0.
    404({ codigo }) {
      const quatro = [...codigo].map(doNome), resta = TIPOS.map((_, k) => k).filter((k) => !quatro.includes(k)).sort((a, b) => acaso(a + 21) - acaso(b + 21)), CICLO = 14, lugar = {};
      const Q4 = [[.42, -1], [-1, .36], [.95, .36]], H4 = [[.42, -1], [.42, 1]];
      const no4 = (i) => { if (i < 13) { const u = i / 12 * 2; return u < 1 ? [mistura(.42, -1, u), mistura(-1, .36, u)] : [mistura(-1, .95, u - 1), .36]; } return [.42, mistura(-.72, 1, [0, .2, .42, .8, 1, .62][i - 13])]; };
      resta.forEach((k, i) => { const d = i < 19 ? 0 : i < 41 ? 1 : 2, n = i - [0, 19, 41][d]; lugar[k] = d === 1 ? [1, Math.cos(n / 22 * TAU - 1.2) * .86, Math.sin(n / 22 * TAU - 1.2)] : [d, ...no4(n)]; });
      quatro.forEach((k, i) => { lugar[k] = [3, i, 0]; });
      const solto = resta[19 + 3]; // o ponto que se perde do zero e volta
      const foge = (t) => { const s = resto(t, CICLO); return suave((s - 5) / 3) * (1 - suave((s - 10.4) / 3)); };
      const m = (g) => { const e = Math.min(g.w / 7.4, g.h * .3); return { e, y: -g.h * .13 }; }, cx = (d) => [-2.45, 0, 2.45][d];
      const vaga = (k, t, n) => Math.sin(t * (.5 + acaso(k + 130) * .4) + acaso(k + 90 + n) * TAU);
      const casa = (k, t, g) => { const { e, y } = m(g), [d, a, b] = lugar[k]; return d === 3 ? [(a - 1.5) * 1.63 * e, y + 2.02 * e] : [(cx(d) + a) * e * .92 + vaga(k, t, 0) * e * .035, y + b * e * 1.12 + vaga(k, t, 1) * e * .035]; };
      const BITS = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]]; // de qual byte sai cada grupo
      return {
        fim: 0, inicio: 3.4, ponto: .95,
        pos(k, t, g) { const p = casa(k, t, g); if (k !== solto) return p; const { e } = m(g), u = foge(t); return [p[0] + u * e * 1.05, p[1] - u * e * .5 + Math.sin(u * Math.PI) * e * .25]; },
        letra: (k, t) => { const i = quatro.indexOf(k), s = resto(t, CICLO); return i < 0 ? 0 : suave((s - .8 - i * .5) / .5) * (1 - suave((s - 12.2 - i * .2) / .5)); },
        linhas(c, P, t, g) {
          const { e, y } = m(g), em = (d) => (p) => [(cx(d) + p[0]) * e * .92, y + p[1] * e * 1.12];
          for (const d of [0, 2]) { risco(c, g, .6, 1.4); traco(c, Q4.map(em(d))); traco(c, H4.map(em(d))); }
          const zero = resta.slice(19, 41); zero.forEach((k, i) => { const o = zero[(i + 1) % 22], a = casa(k, t, g), b = casa(o, t, g), rompe = k === solto || o === solto ? 1 - foge(t) : 1; if (rompe > .02) { risco(c, g, .6 * rompe, 1.4); traco(c, [a, b]); } });
          c.setLineDash([2, 5]); for (const [d, n] of BITS) { const s = resto(t, CICLO), a = suave((s - .5 - n * .5) / .6) * (1 - suave((s - 12) / .8)); if (a < .02) continue; const A = [cx(d) * e * .92 + (n - d - .5) * e * .5, y + e * 1.36], B = P[quatro[n]]; risco(c, g, .6 * a, 1.2); traco(c, [A, [B[0], B[1] - e * .24]]); } c.setLineDash([]);
        }
      };
    }
  };

  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const EN = document.documentElement.lang.toLowerCase().startsWith('en');
  const TEXTO = EN ? ['Pause animation', 'Resume animation'] : ['Pausar movimento', 'Retomar movimento'];
  const lePausa = () => { try { return sessionStorage.getItem('arte-pausada'); } catch { return null; } };

  document.querySelectorAll('canvas[data-pagina]').forEach((tela) => {
    const c = tela.getContext('2d'), paleta = () => (document.documentElement.dataset.tema === 'escuro' ? NOTURNO : CLARO);
    const cena = CENAS[tela.dataset.pagina](tela.dataset), continua = !cena.fim, g = { w: 0, h: 0, d: 1, cor: paleta() };
    let t = 0, visivel = false, quadro = 0, antes = 0, pausado = continua && lePausa() ? lePausa() === 'sim' : menosMovimento.matches;
    if (pausado) t = continua ? cena.inicio : cena.fim;

    function desenha() {
      if (!g.w) return;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height); c.setTransform(g.d, 0, 0, g.d, tela.width / 2, tela.height / 2); c.lineCap = c.lineJoin = 'round';
      const z = cena.pequeno ? Math.max(.27, g.w / 300 * .46) * (cena.ponto || 1) : limita(Math.min(g.w / 560, 1.1), .62) * cena.ponto, P = TIPOS.map((_, k) => cena.pos(k, t, g)), corpo = 20 * limita(g.w / 600, .8, 1.05);
      if (cena.linhas) cena.linhas(c, P, t, g);
      const us = TIPOS.map((_, k) => (cena.letra ? cena.letra(k, t, g) : 0));
      TIPOS.map((_, k) => k).sort((a, b) => us[a] - us[b]).forEach((k) => { // as letras por cima
        const u = us[k], [x, y] = P[k], r = TAMANHOS[k] * z, glifo = GLIFOS[k];
        c.globalAlpha = 1; c.fillStyle = g.cor.fundo; c.beginPath(); c.arc(x, y, mistura(r, Math.max(r, glifo.meia * corpo + 2), u), 0, TAU); c.fill();
        c.fillStyle = c.strokeStyle = g.cor.eixos[k % 3]; c.lineWidth = Math.max(cena.pequeno ? .8 : 1, 1.8 * z);
        const R = r * suave(1 - u * 1.4);
        if (R > .3) {
          c.beginPath(); c.arc(x, y, R, 0, TAU); if (TIPOS[k] === ALGARISMO) c.stroke(); else c.fill();
          if (TIPOS[k] >= MAIS && u < .05) { const e = r * .56; c.globalAlpha = 1; c.strokeStyle = g.cor.fundo; c.lineWidth = r * .3; if (TIPOS[k] === MAIS) { traco(c, [[x - e, y], [x + e, y]]); traco(c, [[x, y - e], [x, y + e]]); } else traco(c, [[x - e * .5, y + e], [x + e * .5, y - e]]); }
        }
        if (u > .02) { const n = suave((u - .2) / .8), e = corpo * mistura(.3, 1, n) / 1000; c.save(); c.translate(x, y); c.scale(e, e); c.globalAlpha = n; c.fill(glifo.forma); c.restore(); }
      });
      c.globalAlpha = 1;
    }
    function passo(ms) {
      quadro = 0; if (!visivel) return; const dt = Math.min(.05, (ms - antes) / 1000 || 0); antes = ms;
      const andando = !pausado && (continua || t < cena.fim); if (andando) t += dt;
      desenha(); if (andando) quadro = requestAnimationFrame(passo);
    }
    const anda = () => { if (!quadro && visivel) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
    const cabe = () => { // em telas estreitas, um título longo não deixa espaço para o desenho
      const h1 = cena.pequeno && document.querySelector('h1'); if (!h1) return; const a = document.createRange(); a.selectNodeContents(h1); const r = tela.getBoundingClientRect();
      tela.style.visibility = [...a.getClientRects()].some((q) => q.right > r.left - 14 && q.bottom > r.top && q.top < r.bottom) ? 'hidden' : '';
    };
    document.fonts.ready.then(cabe);
    new ResizeObserver(() => { const r = tela.getBoundingClientRect(); if (!r.width) return; cabe(); g.d = Math.min(devicePixelRatio || 1, 2); g.w = r.width; g.h = r.height; tela.width = Math.round(r.width * g.d); tela.height = Math.round(r.height * g.d); desenha(); }).observe(tela);
    new IntersectionObserver((e) => { visivel = e.at(-1).isIntersecting; anda(); }, { threshold: [0, .6] }).observe(tela);
    document.addEventListener('tema', () => { g.cor = paleta(); desenha(); });

    if (continua) {
      const botao = document.createElement('button'); botao.type = 'button'; botao.className = 'arte-pausa';
      botao.innerHTML = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10"/><path class="arte-pausa__pausar" d="M8.7 7.6v6.8M13.3 7.6v6.8"/><path class="arte-pausa__seguir" d="M9 7.4l5.4 3.6L9 14.6z"/></svg>';
      const mostra = () => { botao.title = TEXTO[+pausado]; botao.setAttribute('aria-label', TEXTO[+pausado]); botao.classList.toggle('esta-pausado', pausado); anda(); };
      botao.addEventListener('click', () => { pausado = !pausado; try { sessionStorage.setItem('arte-pausada', pausado ? 'sim' : 'nao'); } catch { /* sem armazenamento */ } mostra(); });
      menosMovimento.addEventListener('change', (e) => { pausado = e.matches; mostra(); }); tela.after(botao); mostra();
    } else menosMovimento.addEventListener('change', (e) => { pausado = e.matches; if (pausado) t = cena.fim; desenha(); });
    tela.arte = { vai(s) { pausado = true; t = s; desenha(); } }; // para fotografar um instante
  });
})();
