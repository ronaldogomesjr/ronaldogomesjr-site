/*
  Artes das páginas internas: os mesmos 64 pontos da base64, em um desenho próprio de cada página.
  Nas páginas de leitura, o desenho se move uma vez, por menos de cinco segundos, e depois fica parado.
  Na página não encontrada, o movimento continua e tem botão de pausa.
    pesquisa       três grupos de nós, um por linha de pesquisa, que se ligam em uma rede
    projetos       um grupo de nós por projeto, na cor da categoria
    orientacoes    uma linha do tempo, com um arco por orientação
    publicacoes    os 64 caracteres em ordem; os do título, codificado em base64, se abrem um a um
    livros         os 64 caracteres em ordem; os dez algarismos marcam os dez volumes
    sobre          os 64 caracteres em ordem, como legenda da concepção visual
    contato        dois grupos de pontos e a linha que se forma entre eles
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
  // Dentro de um grupo, cada nó se liga aos dois mais próximos.
  function tece(c, P, g, grupo, a, cor, forca = () => 1) {
    const feitas = new Set(); for (let i = 0; i < N; i++) P.map((p, j) => [Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), j]).filter(([, j]) => j !== i && grupo(j) === grupo(i)).sort((x, y) => x[0] - y[0]).slice(0, 2).forEach(([, j]) => { const par = Math.min(i, j) + '-' + Math.max(i, j); if (feitas.has(par)) return; feitas.add(par); c.strokeStyle = cor(i); c.globalAlpha = a * forca(i); c.lineWidth = 1.1; traco(c, [P[i], P[j]]); });
    c.globalAlpha = 1;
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
    // Três linhas de pesquisa: três grupos de nós, cada um na cor de um eixo, que se ligam em uma só rede.
    pesquisa({ codigo }) {
      const CENTROS = [[-.25, -.15], [.02, .26], [.26, -.17]], RAIOS = [[.215, .29], [.24, .2], [.205, .28]];
      const casa = TIPOS.map(() => null), postos = [[], [], []];
      EM_ORDEM.forEach((k) => { const f = k % 3; casa[k] = espalha(postos[f], k, (a, r) => [Math.cos(a) * r, Math.sin(a) * r]); postos[f].push(casa[k]); });
      const pos = (k, t, g) => { const f = k % 3, s = Math.min(t, 4.6), solto = 1 - suave((s - 3.4) / 1.2); return [(CENTROS[f][0] + casa[k][0] * RAIOS[f][0]) * g.w + Math.sin(s * .7 + k) * 2.5 * solto, (CENTROS[f][1] + casa[k][1] * RAIOS[f][1]) * g.h + Math.cos(s * .6 + k * 2) * 2.5 * solto]; };
      let pontes = null; // as ligações entre grupos: as mais curtas, sem repetir ponto
      const acha = (g) => { const P = TIPOS.map((_, k) => pos(k, 9, g)), usados = new Set(), lista = []; for (const [f, h, n] of [[0, 2, 3], [0, 1, 4], [1, 2, 4]]) { const pares = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i % 3 === f && j % 3 === h) pares.push([Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]), i, j]); pares.sort((x, y) => x[0] - y[0]); let q = 0; for (const [, i, j] of pares) { if (q === n) break; if (usados.has(i) || usados.has(j)) continue; usados.add(i); usados.add(j); lista.push([i, j]); q++; } } return { w: g.w, lista }; };
      return {
        ...leitura(codigo), ponto: .74, pos,
        linhas(c, P, t, g) {
          if (!pontes || pontes.w !== g.w) pontes = acha(g);
          tece(c, P, g, (k) => k % 3, .62, (k) => g.cor.eixos[k % 3]);
          pontes.lista.forEach(([i, j], n) => { const u = suave((t - .5 - n * .22) / 1); if (u > 0) { risco(c, g, .7, 1.2); traco(c, [P[i], [mistura(P[i][0], P[j][0], u), mistura(P[i][1], P[j][1], u)]]); } });
        }
      };
    },
    // Cada projeto é um grupo de nós, na cor da sua categoria: a mesma do traço que marca a categoria no filtro.
    projetos({ codigo, dados }) {
      const { itens, ativo } = JSON.parse(dados), G = itens.length, ORDEM = ['categoria_pesquisa', 'categoria_extensao', 'categoria_internacionalizacao'];
      const fila = itens.map((o, n) => ({ ...o, n })).sort((a, b) => ORDEM.indexOf(a.tipos[0]) - ORDEM.indexOf(b.tipos[0]) || a.n - b.n); // na ordem do filtro
      const nos = fila.map(() => []), dono = [], casa = [];
      EM_ORDEM.forEach((k, i) => { dono[k] = i % G; const irmaos = nos[i % G]; casa[k] = espalha(irmaos.map((o) => casa[o]), k, (a, r) => [Math.cos(a) * r, Math.sin(a) * r]); irmaos.push(k); });
      const tom = (k) => { const tipos = fila[dono[k]].tipos; return Math.max(0, ORDEM.indexOf(tipos[nos[dono[k]].indexOf(k) % Math.max(1, tipos.length)])); };
      const forca = (f) => (!ativo || fila[f].tipos.includes(ativo) ? 1 : .2);
      return {
        ...leitura(codigo), ponto: .66, alfa: (k) => forca(dono[k]), cor: tom,
        pos(k, t, g) {
          const f = dono[k], w = g.w / G, r = Math.min(w * .36, g.h * .4), u = suave((t - .2 - acaso(k + 33) * .7) / 2.6);
          const fim = [((f + .5) / G - .5) * g.w + casa[k][0] * r, casa[k][1] * r + (acaso(f + 4) - .5) * g.h * .16], solto = [(acaso(k + 71) - .5) * g.w * .95, (acaso(k + 172) - .5) * g.h * .86];
          return [mistura(solto[0], fim[0], u), mistura(solto[1], fim[1], u)]; // dispersos no começo, reunidos no fim
        },
        linhas(c, P, t, g) { const u = suave((t - 2.4) / 1); if (u > 0) tece(c, P, g, (k) => dono[k], .6 * u, (k) => g.cor.eixos[tom(k)], (k) => forca(dono[k])); }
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
        c.globalAlpha = alfa; c.fillStyle = c.strokeStyle = g.cor.eixos[cena.cor ? cena.cor(k) : k % 3]; c.lineWidth = Math.max(1, 1.8 * z);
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
