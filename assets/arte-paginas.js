/*
  Artes das páginas internas: os mesmos 64 pontos da base64, em um desenho próprio de cada página.
  Nas páginas de leitura, o desenho se move uma vez, por menos de cinco segundos, e depois fica parado.
  Em Contato e na página não encontrada, o movimento continua e tem botão de pausa.
    pesquisa       três linhas que se aproximam e se ligam
    projetos       um ramo por projeto, que nasce no seu ano e segue aberto
    orientacoes    uma linha do tempo, com um arco por orientação
    publicacoes    os 64 caracteres em ordem; os do título, codificado em base64, se abrem um a um
    livros         os 64 caracteres em ordem; os dez algarismos marcam os dez volumes
    sobre          os 64 caracteres em ordem, como legenda da concepção visual
    contato        um envelope e uma carta que leva uma palavra codificada
    404            os três algarismos do erro e os quatro caracteres em que a base64 os transforma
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
  const janela = (s, dura, borda = .22) => suave(s / borda) * (1 - suave((s - dura + borda) / borda)); // abre, espera e fecha

  // Leitura: os caracteres de um código se abrem um a um, na ordem. Cabe em menos de cinco segundos.
  function leitura(codigo) {
    const ks = [...codigo].map(doNome), passo = Math.min(.36, 3.6 / ks.length), dura = Math.max(passo * 1.9, .55);
    return { fim: .5 + passo * (ks.length - 1) + dura, letra: (k, t) => ks.reduce((u, x, n) => (x === k ? Math.max(u, janela(t - .5 - n * passo, dura)) : u), 0) };
  }

  const CENAS = {
    // Os 64 caracteres em ordem, sobre o fio que já divide a página.
    publicacoes({ codigo }) {
      const l = leitura(codigo);
      return { ...l, ponto: .5, pos: (k, t, g) => [mistura(-.5, .5, (CARACTERES[k] + .5) / N) * g.w, 0] };
    },
    livros({ dados, codigo }) {
      // Volumes de cada coleção, na ordem da página: "12345,6789,0".
      const grupos = (dados || '').split(','), todos = grupos.join(''), vez = {}; // em telas estreitas, um de cada vez
      grupos.forEach((grupo, n) => [...grupo].forEach((x, i) => { vez[x] = .5 + n * 1.35 + i * .13; }));
      return { ...CENAS.publicacoes({ codigo }), fim: 4.8, letra: (k, t, g) => { const s = vez[GLIFOS[k].nome]; if (s === undefined) return 0; return g.w / N < 15 ? janela(t - .5 - todos.indexOf(GLIFOS[k].nome) * .4, .5, .16) : janela(t - s, 1.25); } };
    },
    // Legenda: a passagem abre todos na ordem; depois, o ponto sob o cursor ou o dedo se abre.
    sobre() {
      const colunas = 16, em = (k) => [CARACTERES[k] % colunas, Math.floor(CARACTERES[k] / colunas)];
      return {
        fim: 4.6, ponto: .8, toque: true,
        pos: (k, t, g) => { const [x, y] = em(k); return [((x + .5) / colunas - .5) * g.w, ((y + .5) / 4 - .5) * g.h]; },
        letra: (k, t) => janela(t - .4 - CARACTERES[k] * .05, .95, .3)
      };
    },
    // Três linhas interligadas: cada uma tem a cor de um eixo.
    pesquisa({ codigo }) {
      const vez = [0, 0, 0], total = [22, 21, 21], fio = TIPOS.map((_, k) => [k % 3, vez[k % 3]++]);
      const CAMINHO = [[-.8, -.72, -.3, .22, .1, -.42, -.3], [.02, .2, -.12, -.2, .3, .36, -.02], [.86, .6, .5, .02, -.24, -.02, .34]]; // distantes no começo, ligadas depois
      const y = (f, u, t, g) => { const v = CAMINHO[f], n = limita(u) * (v.length - 1), i = Math.min(v.length - 2, Math.floor(n)), q = n - i, p = (o) => v[limita(i + o, 0, v.length - 1)]; const h = p(0) + .5 * q * (p(1) - p(-1) + q * (2 * p(-1) - 5 * p(0) + 4 * p(1) - p(2) + q * (3 * (p(0) - p(1)) + p(2) - p(-1)))); return (h + .06 * Math.sin(t * 1.1 + f * 2 + u * 4) * (1 - suave((t - 3.2) / 1.4))) * g.h * .46; };
      const x = (u, g) => mistura(-.48, .48, u) * g.w, us = fio.map(([f, n], k) => limita((n + .5 + (acaso(k + 7) - .5) * .5) / total[f]));
      return {
        ...leitura(codigo), ponto: .72, pos: (k, t, g) => [x(us[k], g), y(fio[k][0], us[k], t, g)],
        linhas(c, P, t, g) {
          for (let f = 0; f < 3; f++) { risco(c, g, .5, 1.2); c.strokeStyle = g.cor.eixos[f]; c.globalAlpha = .6; traco(c, Array.from({ length: 90 }, (_, i) => [x(i / 89, g), y(f, i / 89, t, g)])); c.globalAlpha = 1; }
          for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { if (fio[i][0] === fio[j][0]) continue; const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]), L = g.h * .27; if (d > L) continue; risco(c, g, .5 * suave((1 - d / L) * 1.6), 1); traco(c, [P[i], P[j]]); }
        }
      };
    },
    // Cada projeto é um ramo que nasce no seu ano, em uma linha do tempo, e segue aberto, porque está em andamento.
    projetos({ codigo, dados }) {
      const { itens, ativo } = JSON.parse(dados), anos = itens.map((o) => o.ano), de = Math.min(...anos), ate = Math.max(...anos) + 1;
      const fila = itens.map((o, n) => ({ ...o, n })).sort((a, b) => a.ano - b.ano || a.n - b.n), T = fila.length; // o mais antigo sobe mais
      fila.forEach((o, i) => { o.x = (o.ano - de + .3 * fila.slice(0, i).filter((q) => q.ano === o.ano).length) / (ate - de); o.y = 1 - i / Math.max(1, T - .35); });
      const ramo = (o, u, g, t) => { const x = mistura(o.x * .94, 1, u); return [(x - .5) * g.w * .93, g.h * (.44 - .86 * o.y * (u * u * (3 - 2 * Math.min(u, 1)) * .8 + u * .2) ) + Math.sin(u * 5 + o.n * 2 + t * .8) * g.h * .018 * u]; };
      // Os pontos se repartem conforme o tempo de cada projeto.
      const soma = fila.reduce((s, o) => s + 1 - o.x + .1, 0), lugar = {}; let resta = EM_ORDEM.slice().sort((a, b) => acaso(a + 3) - acaso(b + 3));
      fila.forEach((o, i) => { const q = i === T - 1 ? resta.length : Math.round((1 - o.x + .1) / soma * N), ks = resta.slice(0, q); resta = resta.slice(q); ks.forEach((k, m) => { lugar[k] = [o, limita((m + (m && m < q - 1 ? (acaso(k + 60) - .5) * .5 : 0)) / Math.max(1, q - 1)) * .9]; }); });
      const forca = (o) => (!ativo || o.tipos.includes(ativo) ? 1 : .25);
      return {
        ...leitura(codigo), ponto: .7, alfa: (k) => forca(lugar[k][0]), pos: (k, t, g) => ramo(...lugar[k], g, Math.min(t, 4.6)),
        linhas(c, P, t, g) {
          const s = Math.min(t, 4.6);
          for (const o of fila) { risco(c, g, .55 * forca(o)); traco(c, Array.from({ length: 50 }, (_, i) => ramo(o, i / 49 * .9, g, s))); c.setLineDash([2, 4]); const u = suave((t - .6 - o.x) / 1.6); traco(c, Array.from({ length: 9 }, (_, i) => ramo(o, .9 + i / 8 * .17 * u, g, s))); c.setLineDash([]); }
        }
      };
    },
    // Os 64 pontos são o tempo; cada arco vai do começo ao fim de uma orientação. Sem fim, o arco fica aberto.
    orientacoes({ codigo, dados }) {
      const { de, ate, itens } = JSON.parse(dados), anos = ate - de + 1, vistos = {};
      const lugar = (ano, fim) => { const chave = ano + (fim ? 'f' : 'i'), n = vistos[chave] = (vistos[chave] || 0) + 1; return limita(Math.round((ano - de + (fim ? .62 : .1)) / anos * N) + n - 1, 0, N - 1); };
      const arcos = itens.map(([i, f, nivel]) => ({ a: lugar(i), b: f ? lugar(f, true) : N + 3, aberto: !f, nivel }));
      const x = (n, g) => mistura(-.5, .5, (n + .5) / (N + 4)) * g.w, base = (g) => g.h / 2 - 9;
      const pontas = new Set(arcos.flatMap((o) => (o.aberto ? [o.a] : [o.a, o.b])));
      return {
        ...leitura(codigo), ponto: .5, pos: (k, t, g) => [x(CARACTERES[k], g), base(g)], maior: (k) => (pontas.has(CARACTERES[k]) ? 1.25 : 1),
        linhas(c, P, t, g) {
          const maior = Math.max(...arcos.map((o) => o.b - o.a));
          arcos.forEach((o, n) => {
            const A = x(o.a, g), B = x(o.b, g), y = base(g), h = (g.h - 16) * Math.sqrt((o.b - o.a) / maior), u = suave((t - .3 - n * .12) / 1.6), ate = (o.aberto ? .62 : 1) * u; if (u <= 0) return;
            c.strokeStyle = g.cor.eixos[o.nivel === 'doutorado' ? 2 : 1]; c.globalAlpha = .75; c.lineWidth = 1.25; c.setLineDash(o.aberto ? [3, 4] : []);
            traco(c, Array.from({ length: 41 }, (_, i) => { const q = i / 40 * ate * Math.PI; return [mistura(A, B, (1 - Math.cos(q)) / 2), y - Math.sin(q) * h]; }));
          });
          c.setLineDash([]); c.globalAlpha = 1;
        }
      };
    },
    // Um envelope que se abre; a linha da carta é uma palavra em base64.
    contato({ codigo }) {
      const carta = [...codigo].map(doNome), resta = TIPOS.map((_, k) => k).filter((k) => !carta.includes(k)), CICLO = 13, lugar = {};
      const nAba = 14, aba = resta.filter((_, i) => i % 4 === 1).slice(0, nAba), corpo = resta.filter((k) => !aba.includes(k));
      aba.forEach((k, i) => { lugar[k] = ['aba', (i + 1) / (nAba + 1)]; });
      const nBolso = 13, bolso = corpo.filter((_, i) => i % 3 === 2).slice(0, nBolso), borda = corpo.filter((k) => !bolso.includes(k));
      bolso.forEach((k, i) => { lugar[k] = ['bolso', (i + 1) / (nBolso + 1)]; }); borda.forEach((k, i) => { lugar[k] = ['borda', i / borda.length]; }); carta.forEach((k, i) => { lugar[k] = ['carta', i]; });
      const abre = (t) => { const s = resto(t, CICLO); return suave((s - .6) / 1.6) * (1 - suave((s - 10) / 1.6)); }, sobe = (t) => { const s = resto(t, CICLO); return suave((s - 1.7) / 1.8) * (1 - suave((s - 8.4) / 1.8)); };
      const med = (g, t) => { const W = Math.min(g.w * .44, g.h * .43), H = W * .6; return { W, H, x: Math.sin(t * .5) * g.h * .012, y: g.h * .215 + Math.cos(t * .43) * g.h * .012 }; };
      const vBorda = (u) => { const p = 1.28; let d = u * (2 * p + 2 * 2); /* desce, base, sobe, topo */ if (d < p) return [-1, -1 + 2 * d / p]; d -= p; if (d < 2) return [-1 + d, 1]; d -= 2; if (d < p) return [1, 1 - 2 * d / p]; d -= p; return [1 - d, -1]; };
      const vAba = (u, a) => [mistura(-1, 1, u), -1 + (1 - Math.abs(u * 2 - 1)) * mistura(1.12, -.62, a)];
      const vBolso = (u) => [mistura(-1, 1, u), 1 - (1 - Math.abs(u * 2 - 1)) * .92];
      const folha = (g, t) => { const m = med(g, t), y = mistura(.8, -2.12, sobe(t)); return { ...m, topo: y - .4, base: y + 1.1, linha: y }; };
      return {
        fim: 0, inicio: 5.2, ponto: .82,
        pos(k, t, g) {
          const m = folha(g, t), [parte, u] = lugar[k], em = ([x, y]) => [m.x + x * m.W, m.y + y * m.H];
          if (parte === 'borda') return em(vBorda(u)); if (parte === 'aba') return em(vAba(u, abre(t))); if (parte === 'bolso') return em(vBolso(u));
          return em([mistura(-1, 1, (u + .5) / carta.length) * mistura(.46, .7, sobe(t)), m.linha]);
        },
        letra(k, t) { const [parte, i] = lugar[k], s = resto(t, CICLO); return parte === 'carta' ? suave((s - 3 - i * .16) / .35) * (1 - suave((s - 8 - i * .04) / .35)) : 0; },
        alfa(k, t) { return lugar[k][0] === 'carta' ? mistura(.45, 1, sobe(t)) : 1; },
        linhas(c, P, t, g) {
          const m = folha(g, t), em = (x, y) => [m.x + x * m.W, m.y + y * m.H], L = (f, l, ...ps) => { risco(c, g, f, l); traco(c, ps.map((p) => em(...p))); };
          L(.75, 1.4, [-1, -1], [-1, 1], [1, 1], [1, -1], [-1, -1]);
          const s = sobe(t);
          if (s > .02) { // a folha, só acima do bolso
            c.save(); c.beginPath(); c.rect(...em(-1, -5), m.W * 2, m.H * 4); c.clip(); c.fillStyle = g.cor.fundo; const [x, y] = em(-.84, m.topo); c.fillRect(x, y, m.W * 1.68, m.H * 3);
            L(.6 * s, 1.2, [-.84, 2], [-.84, m.topo], [.84, m.topo], [.84, 2]);
            [[.26, .5], [.42, .22]].forEach(([d, l], i) => { risco(c, g, .4 * s, 1.5); traco(c, Array.from({ length: 30 }, (_, q) => { const u = q / 29, p = em(-.64 + u * (l + .7), m.linha + d); return [p[0], p[1] + Math.sin(u * 15 + i) * 2.2 * Math.sin(u * Math.PI)]; })); });
            c.restore(); L(.75, 1.4, [-1, -1], [1, -1]);
          }
          L(.75, 1.4, [-1, -1], [0, vAba(.5, abre(t))[1]], [1, -1]); L(.5, 1.2, [-1, 1], [0, .08], [1, 1]);
        }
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
    const c = tela.getContext('2d'), espaco = tela.parentElement, paleta = () => (document.documentElement.dataset.tema === 'escuro' ? NOTURNO : CLARO);
    const cena = CENAS[tela.dataset.pagina](tela.dataset), continua = !cena.fim, g = { w: 0, h: 0, d: 1, cor: paleta() }, toque = new Float32Array(N);
    let t = 0, visivel = false, quadro = 0, antes = 0, alvo = -1, pausado = continua && lePausa() ? lePausa() === 'sim' : menosMovimento.matches;
    if (pausado) t = continua ? cena.inicio : cena.fim;

    function desenha() {
      if (!g.w) return;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height); c.setTransform(g.d, 0, 0, g.d, tela.width / 2, tela.height / 2); c.lineCap = c.lineJoin = 'round';
      const z = limita(Math.min(g.w / 560, 1.1), .62) * cena.ponto, P = TIPOS.map((_, k) => cena.pos(k, t, g)), corpo = 20 * limita(g.w / 600, .8, 1.05);
      if (cena.linhas) cena.linhas(c, P, t, g);
      const us = TIPOS.map((_, k) => Math.max(cena.letra ? cena.letra(k, t, g) : 0, toque[k]));
      TIPOS.map((_, k) => k).sort((a, b) => us[a] - us[b]).forEach((k) => { // as letras por cima
        const u = us[k], [x, y] = P[k], r = TAMANHOS[k] * z * (cena.maior ? cena.maior(k) : 1), glifo = GLIFOS[k], alfa = cena.alfa ? cena.alfa(k, t) : 1;
        c.globalAlpha = 1; c.fillStyle = g.cor.fundo; c.beginPath(); c.arc(x, y, mistura(r, Math.max(r, glifo.meia * corpo + 2), u), 0, TAU); c.fill();
        c.globalAlpha = alfa; c.fillStyle = c.strokeStyle = g.cor.eixos[k % 3]; c.lineWidth = Math.max(1, 1.8 * z);
        const R = r * suave(1 - u * 1.4);
        if (R > .3) {
          c.beginPath(); c.arc(x, y, R, 0, TAU); if (TIPOS[k] === ALGARISMO) c.stroke(); else c.fill();
          if (TIPOS[k] >= MAIS && u < .05) { const e = r * .56; c.globalAlpha = 1; c.strokeStyle = g.cor.fundo; c.lineWidth = r * .3; if (TIPOS[k] === MAIS) { traco(c, [[x - e, y], [x + e, y]]); traco(c, [[x, y - e], [x, y + e]]); } else traco(c, [[x - e * .5, y + e], [x + e * .5, y - e]]); }
        }
        if (u > .02) { const n = suave((u - .2) / .8), e = corpo * mistura(.3, 1, n) / 1000; c.save(); c.translate(x, y); c.scale(e, e); c.globalAlpha = alfa * n; c.fill(glifo.forma); c.restore(); }
      });
      c.globalAlpha = 1;
    }
    const andaToque = (dt) => { let falta = false; for (let k = 0; k < N; k++) { const fim = k === alvo ? 1 : 0; if (toque[k] !== fim) { toque[k] = limita(toque[k] + Math.sign(fim - toque[k]) * dt * 4.5); falta = true; } } return falta; };
    function passo(ms) {
      quadro = 0; if (!visivel) return; const dt = Math.min(.05, (ms - antes) / 1000 || 0); antes = ms;
      const andando = !pausado && (continua || t < cena.fim); if (andando) t += dt;
      const tocando = cena.toque && andaToque(dt); desenha(); if (andando || tocando) quadro = requestAnimationFrame(passo);
    }
    const anda = () => { if (!quadro && visivel) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
    new ResizeObserver(() => { const r = tela.getBoundingClientRect(); if (!r.width) return; g.d = Math.min(devicePixelRatio || 1, 2); g.w = espaco.clientWidth && cena.toque ? espaco.clientWidth : r.width; g.h = r.height; tela.width = Math.round(r.width * g.d); tela.height = Math.round(r.height * g.d); desenha(); }).observe(tela);
    new IntersectionObserver((e) => { visivel = e.at(-1).isIntersecting; anda(); }, { threshold: [0, .6] }).observe(tela);
    document.addEventListener('tema', () => { g.cor = paleta(); desenha(); });

    if (cena.toque) {
      const mira = (e) => { const r = tela.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; let menor = r.width / 26; alvo = -1; for (let k = 0; k < N; k++) { const p = cena.pos(k, t, g), d = Math.hypot(p[0] - x, p[1] - y); if (d < menor) { menor = d; alvo = k; } } anda(); };
      tela.addEventListener('pointermove', mira); tela.addEventListener('pointerdown', mira); tela.addEventListener('pointerleave', () => { alvo = -1; anda(); });
    }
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
