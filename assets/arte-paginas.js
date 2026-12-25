/*
  Artes das páginas internas: os mesmos 64 pontos da base64, em escala menor que a das artes dos eixos.
  Nas páginas de conteúdo, só pontos pequenos sobre o fio que já existe, em ordem: A a Z, a a z, 0 a 9, + e /.
  Alguns se abrem em caractere uma vez, por menos de cinco segundos, e depois tudo fica parado.
    titulo         os caracteres do título da página, codificado em base64
    livros         os dez algarismos, um para cada volume
    sobre          uma linha sinuosa, com um ponto maior para cada ano citado em "Formação e atuação"
    caracteres     em Sobre, abaixo de "Concepção visual": a rede à deriva, em que os 64 pontos viram os 64 caracteres e voltam; tem botão de pausa
                   Com uma palavra no campo, os pontos a escrevem em base64. O texto não sai da página nem é guardado.
    contato        os pontos chegam dispersos, como na página inicial, e se reúnem em um envelope pequeno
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

  // A rede da página inicial: os mesmos lugares e a mesma regra. Quem está perto se liga.
  const LUGARES = [[-0.86,0.24],[0.06,-0.34],[0.27,-0.47],[0.38,0.86],[0.59,-0.81],[-0.7,-0.09],[-0.14,-0.24],[0.25,-0.27],[0.28,0.6],[0.49,-0.42],[-0.54,0.2],[-0.31,-0.23],[0.47,-0.07],[-0.14,0.67],[0.62,-0.09],[-0.41,0.28],[-0.06,0.09],[0.47,0.19],[-0.3,0.69],[0.67,0.15],[-0.36,0.44],[-0.31,0.15],[0.47,0.37],[-0.44,0.61],[0.87,0.21],[-0.51,0.41],[-0.45,-0.16],[0.67,0.39],[-0.18,0.51],[0.86,-0.18],[-0.62,0.53],[-0.46,-0.39],[0.61,0.55],[-0.06,0.37],[0.86,-0.46],[-0.64,0.7],[-0.57,-0.51],[0.73,0.68],[0.25,0.42],[0.68,-0.42],[0.25,-0.82],[-0.9,-0.27],[-0.04,-0.89],[-0.32,-0.74],[0.23,0.02],[0.1,0.75],[-0.95,-0.04],[0.06,-0.69],[-0.61,-0.72],[-0.08,0.91],[-0.71,0.39],[-0.19,-0.53],[-0.67,-0.31],[0.95,0.03],[0.78,-0.02],[0.44,-0.63],[0.42,-0.82],[0.46,0.59],[0.18,0.22],[0.12,-0.16],[-0.24,-0.01],[-0.22,0.3],[0.06,0.54],[0.66,-0.62]];
  const vaga = (k, t, n) => { const f = acaso(k + 90) * TAU, v = .235 + acaso(k + 130) * .235; return n ? Math.cos(t * v * .87 + f * 2) + .5 * Math.sin(t * v * 1.6 + f * 5) : Math.sin(t * v + f) + .5 * Math.sin(t * v * 1.9 + f * 3); };
  function afasta(P, z, prende, folga = 7, minimo = 0) {
    for (let n = 0; n < 6; n++) { for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const x = P[i][0] - P[j][0], y = P[i][1] - P[j][1], d = Math.hypot(x, y) || 1, L = Math.max(minimo, (TAMANHOS[i] + TAMANHOS[j] + folga) * z); if (d >= L) continue;
      const f = (L - d) / d * .4; P[i][0] += x * f; P[i][1] += y * f; P[j][0] -= x * f; P[j][1] -= y * f;
    } P.forEach(prende); }
    return P;
  }
  function ligacoes(c, P, g, L, vale = () => 1) {
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]), a = d < L ? vale(i, j) : 0; if (!a) continue;
      c.strokeStyle = (i + j) % 3 ? `rgb(${g.cor.linha})` : g.cor.eixos[i % 3]; c.globalAlpha = a * .5 * suave((1 - d / L) * 1.7); c.lineWidth = (i + j) % 5 ? .8 : 1.2;
      const em = arqueado(P[i], P[j], (acaso(i * 41 + j) - .5) * .6); c.setLineDash((i + j) % 4 ? [] : [2, 5]); traco(c, Array.from({ length: 13 }, (_, q) => em(q / 12)));
    }
    c.setLineDash([]); c.globalAlpha = 1;
  }

  // Pontos à mesma distância ao longo de uma linha.
  function aoLongo(V, n, fecha) {
    const S = [0]; for (let i = 1; i < V.length; i++) S.push(S[i - 1] + Math.hypot(V[i][0] - V[i - 1][0], V[i][1] - V[i - 1][1]));
    return Array.from({ length: n }, (_, m) => { const d = S.at(-1) * (fecha ? m / n : (m + (fecha === false ? .5 : 0)) / (n - (fecha === false ? 0 : 1))); let i = 1; while (i < V.length - 1 && S[i] < d) i++; const u = (d - S[i - 1]) / (S[i] - S[i - 1] || 1); return [0, 1].map((e) => mistura(V[i - 1][e], V[i][e], u)); });
  }

  /*
    Os pontos chegam dispersos, nos lugares da página inicial, e se reúnem em um desenho, uma vez. Depois, tudo fica parado.
      fios      [linha, quantos pontos, modo de aoLongo]; a linha aparece, tênue, quando os pontos chegam
      casas     um lugar para cada ponto, em vez de distribuí-los pelos fios, com a distância entre vizinhos em passo
      medida    altura do desenho nas suas próprias unidades, centrado em 0
  */
  function reune({ fios = [], casas, passo = 0, medida, largura = 0, vulto }) {
    const FIM = 4.4; let alvo = [], solto = [], e = 1;
    return {
      fim: FIM, vulto,
      prepara(g) {
        const L = g.solto || { x: g.x, y: g.y, w: g.largo, h: g.alto }, z = limita(L.w / 560, .42, .85);
        e = Math.min(g.alto / medida, largura ? g.largo / largura : 1e9); g.escala = limita((passo || fios.reduce((m, [V]) => m + V.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - V[i][0], p[1] - V[i][1]), 0), 0) / N) * e * .07, .27, .72);
        solto = LUGARES.map((l) => [L.x + l[0] * L.w * .48, L.y + l[1] * L.h * .46]); afasta(solto, z, (p) => { p[0] = limita(p[0], L.x - L.w / 2 + 6, L.x + L.w / 2 - 6); p[1] = limita(p[1], L.y - L.h / 2 + 6, L.y + L.h / 2 - 6); });
        const no = (p) => [g.x + p[0] * e, g.y + p[1] * e];
        if (casas) { alvo = casas.map(no); return; }
        // Cada ponto vai para um lugar na mesma ordem, da esquerda para a direita: os caminhos quase não se cruzam.
        const lugares = fios.flatMap(([V, n, modo]) => aoLongo(V, n, modo)).map(no).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        solto.map((p, k) => [p[0] + p[1] * .01, k]).sort((a, b) => a[0] - b[0]).forEach(([, k], i) => { alvo[k] = lugares[i]; });
      },
      todos: (t, g) => solto.map((p, k) => { const q = suave((t - .7 - acaso(k + 17) * .8) / 2.5), v = 3 * (1 - q); return [mistura(p[0], alvo[k][0], q) + vaga(k, t, 0) * v, mistura(p[1], alvo[k][1], q) + vaga(k, t, 1) * v]; }),
      linhas(c, P, t, g) {
        const some = 1 - suave((t - .5) / 1.3), surge = suave((t - 2.9) / 1.4); if (some > .01) ligacoes(c, P, g, limita((g.solto || { w: g.largo }).w * .15, 24, 60), () => some);
        if (surge > 0) for (const [V] of fios) { risco(c, g, .5 * surge, 1); traco(c, V.map((p) => [g.x + p[0] * e, g.y + p[1] * e])); }
      }
    };
  }

  // Para escrever em linha: a altura do centro de cada caractere sobre a linha de base e a sua largura, em milésimos do corpo, na ordem da base64.
  const CENTRO = [356,352,352,352,352,352,352,352,352,255,352,352,352,352,352,352,248,352,352,352,348,355,355,352,352,356,248,375,246,375,246,382,136,378,358,244,378,378,250,250,246,136,136,249,248,296,244,247,247,244,124,247,326,334,330,278,367,278,368,278,336,278,256,354];
  const LARGURA = [658,534,552,651,520,499,591,715,288,281,675,494,892,718,682,533,712,603,473,591,707,675,998,693,667,522,472,536,418,523,434,338,477,593,280,210,581,280,873,593,479,536,515,411,354,354,568,540,811,539,550,412,504,405,467,420,500,398,476,463,464,477,515,389];
  // A palavra em UTF-8, para os acentos valerem, e então em base64.
  const emBase64 = (texto) => btoa(String.fromCharCode(...new TextEncoder().encode(texto.normalize('NFC'))));

  const CENAS = {
    // Os 64 caracteres em ordem, sobre o fio que já divide a página.
    titulo({ codigo }) {
      const l = leitura(codigo);
      return { ...l, ponto: .5, pos: (k, t, g) => [mistura(-.5, .5, (CARACTERES[k] + .5) / N) * g.w, 0] };
    },
    livros({ dados, codigo }) {
      // Volumes de cada coleção, na ordem da página: "12345,6789,0".
      const grupos = (dados || '').split(','), todos = grupos.join(''), vez = {}; // em telas estreitas, um de cada vez
      grupos.forEach((grupo, n) => [...grupo].forEach((x, i) => { vez[x] = .5 + n * 1.35 + i * .13; }));
      return { ...CENAS.titulo({ codigo }), fim: 4.8, letra: (k, t, g) => { const s = vez[GLIFOS[k].nome]; if (s === undefined) return 0; return g.w / N < 15 ? janela(t - .5 - todos.indexOf(GLIFOS[k].nome) * .4, .5, .16) : janela(t - s, 1.25); } };
    },
    // O percurso: a distância entre os pontos maiores acompanha a distância entre os anos, e a linha segue aberta depois do último.
    sobre({ dados }) {
      const ANOS = dados.split(',').map(Number).slice(0, 10), LARGO = 3.2, ALTO = 1.75;
      const V = Array.from({ length: 90 }, (_, i) => { const u = i / 89; return [(u - .5) * 3.1, Math.sin(u * TAU * 1.12 + .5) * .62 * (1 - .25 * u) - (u - .5) * .55]; }), F = aoLongo(V, 1000);
      const maiores = EM_ORDEM.slice(0, 26).filter((k) => TAMANHOS[k] > 6.4).concat(EM_ORDEM.slice(0, 26).filter((k) => TAMANHOS[k] <= 6.4)).slice(0, ANOS.length), menores = EM_ORDEM.filter((k) => !maiores.includes(k)).sort((a, b) => LUGARES[a][0] - LUGARES[b][0]);
      const ordem = []; ANOS.forEach((a, i) => ordem.push(Math.max(Math.round(1 + (a - ANOS[0]) / (ANOS.at(-1) - ANOS[0] || 1) * 55), i ? ordem[i - 1] + 6 : 0)));
      const vao = (i) => (ordem.includes(i) ? 2.7 : 1), S = [0]; for (let i = 1; i < N; i++) S.push(S[i - 1] + vao(i - 1) + vao(i)); // em volta de um ponto maior, mais espaço
      const casas = []; let n = 0; S.forEach((d, i) => { const m = ordem.indexOf(i); casas[m < 0 ? menores[n++] : maiores[m]] = F[Math.round(d / S[N - 1] * 999)]; });
      const feito = reune({ medida: ALTO, largura: LARGO, fios: [[V]], casas, passo: .11, vulto: (k, t) => mistura(1, (maiores.includes(k) ? 12 : 2.7 + (TAMANHOS[k] - 3.5) * .2) / TAMANHOS[k], suave((t - 1.6) / 2)) });
      return {
        ponto: .8, ...feito,
        // O vazio disponível: entre o texto e a foto; acima do parágrafo, ao lado do título; ou, no celular, ao lado da foto.
        mede(tela, g) {
          const r = tela.getBoundingClientRect(), de = (q) => ({ x0: q.left - r.left - g.w / 2, x1: q.right - r.left - g.w / 2, y0: q.top - r.top - g.h / 2, y1: q.bottom - r.top - g.h / 2 }), no = (e) => document.querySelector(e);
          const f = de(no('.about-photo-frame').getBoundingClientRect()), h = no('.about-page-hero h1'), p = de(h.nextElementSibling.getBoundingClientRect()), texto = document.createRange(); texto.selectNodeContents(h); const q = de(texto.getBoundingClientRect());
          let b; if (f.y0 >= p.y1) b = { x0: f.x1 + 14, x1: g.w / 2 - 2, y0: f.y0 + 6, y1: f.y1 - 6, alto: 150 };
          else if (f.x0 - p.x1 > 230) b = { x0: p.x1 + 20, x1: f.x0 - 34, y0: f.y0, y1: f.y1, alto: 160 };
          else b = { x0: Math.max(q.x1 + 30, f.x0 - 270), x1: f.x0 - 34, y0: f.y0 - 14, y1: p.y0 - 14, alto: 160 };
          g.x = (b.x0 + b.x1) / 2; g.y = (b.y0 + b.y1) / 2; g.largo = Math.min(250, b.x1 - b.x0 - 8); g.alto = Math.min(b.alto, b.y1 - b.y0 - 8); feito.prepara(g);
        }
      };
    },
    // Os pontos se abrem um a um, na ordem da base64; por alguns segundos, os 64 são caracteres; depois voltam a ser pontos, na mesma ordem.
    caracteres() {
      const CICLO = 22, ABRE = 1, FECHA = 13, ONDA = 7, corpo = (g) => limita(g.w / 40, 17, 25);
      /*
        A palavra: cada ponto só existe uma vez. O primeiro uso de um caractere é o próprio ponto, que vai até a linha;
        as repetições saem dele, mais claras. O sinal "=" só completa o tamanho e não é um dos 64: não sai de nenhum ponto.
      */
      let codigo = [], letras = [], alto = 0, corpoLinha = 24, ativo = 0; const vai = new Array(N).fill(0), alvo = new Array(N).fill(null), LADO = LUGARES.map((l) => (l[1] < 0 ? -1 : 1));
      const largo = (x) => (x === '=' ? 520 : LARGURA[CARACTERES[doNome(x)]]) + 170;
      function compoe(g) { // o maior corpo em que o código cabe; a linha só quebra depois de um grupo de quatro
        if (!codigo.length) return;
        for (corpoLinha = Math.min(40, g.w / 11); ; corpoLinha -= 1) {
          const linhas = [[]]; let soma = 0;
          for (let i = 0; i < codigo.length; i += 4) { const q = codigo.slice(i, i + 4), l = q.reduce((n, x) => n + largo(x), 0) * corpoLinha / 1000; if (soma && soma + l > g.w - 12) { linhas.push([]); soma = 0; } linhas.at(-1).push(...q.map((x, n) => [x, i + n])); soma += l; }
          alto = linhas.length * corpoLinha * 1.35; if (alto > g.h * .5 && corpoLinha > 15) continue;
          linhas.forEach((linha, n) => { let x = -linha.reduce((m, [q]) => m + largo(q), 0) / 2; const y = (n - (linhas.length - 1) / 2) * corpoLinha * 1.35 + corpoLinha * .3; for (const [q, i] of linha) { letras[i].x = (x + largo(q) / 2) * corpoLinha / 1000; letras[i].y = y - (q === '=' ? 300 : CENTRO[CARACTERES[letras[i].k]]) * corpoLinha / 1000; x += largo(q); } });
          return;
        }
      }
      return {
        fim: 0, inicio: 11, ponto: 1, corpo,
        escreve(texto, g) {
          codigo = [...(texto && emBase64(texto))]; const antes = letras, vistos = new Set();
          letras = codigo.map((x, i) => { const k = doNome(x), nova = k < 0 || vistos.has(k); vistos.add(k); return { q: x, k, nova, u: antes[i] && antes[i].q === x && antes[i].nova === nova ? antes[i].u : 0 }; });
          compoe(g);
        },
        mede(tela, g) { compoe(g); },
        corpoDe: (k, g) => mistura(corpo(g), corpoLinha, suave(vai[k])), solta: (k) => 1 - suave(vai[k]),
        forca: (k) => mistura(1, .5, suave(ativo) * (1 - suave(vai[k]))),
        // dt infinito põe tudo no lugar de uma vez: é o que acontece com a arte em pausa.
        avanca(dt) {
          const anda = (v, a, dura) => (a > v ? Math.min(a, v + dt / dura) : Math.max(a, v - dt / dura)); ativo = anda(ativo, +!!codigo.length, .8);
          for (let k = 0; k < N; k++) { const l = letras.find((q) => q.k === k && !q.nova), fica = 1 - Math.exp(-dt * 8); if (l) alvo[k] = alvo[k] && vai[k] > 0 ? [mistura(alvo[k][0], l.x, fica), mistura(alvo[k][1], l.y, fica)] : [l.x, l.y]; vai[k] = anda(vai[k], +!!l, .9); }
          for (const l of letras) if (l.nova && (l.k < 0 || vai[l.k] > .7)) l.u = anda(l.u, 1, .7);
        },
        todos(t, g) {
          const m = corpo(g) * .75, X = g.w / 2 - m, Y = g.h / 2 - m, freia = (x, L) => { const l = L * .8, s = Math.abs(x) - l; return s > 0 ? Math.sign(x) * (l + (L - l) * Math.tanh(s / (L - l))) : x; };
          const a = suave(ativo), B = Math.min(alto / 2 + 22, Y * .8), abre = (y, k) => mistura(y, LADO[k] * (B + Math.max(0, LADO[k] * y) * (Y - B) / Y), a); // com uma palavra, os outros pontos deixam o meio livre
          const P = afasta(LUGARES.map((l, k) => [(l[0] + .1 * vaga(k, t, 0)) * g.w * .48, abre((l[1] + .1 * vaga(k, t, 1)) * g.h * .46, k)]), 1, (p, k) => { p[0] = freia(p[0], X); p[1] = freia(p[1], Y); if (a) p[1] = LADO[k] * Math.max(LADO[k] * p[1], mistura(-Y, B, a)); }, 7, corpo(g) * mistura(1.35, .9, a));
          return P.map((p, k) => (vai[k] ? [mistura(p[0], alvo[k][0], suave(vai[k])), mistura(p[1], alvo[k][1], suave(vai[k]))] : p));
        },
        letra: (k, t) => { const s = resto(t, CICLO), d = CARACTERES[k] / (N - 1) * ONDA; return Math.max(suave((s - ABRE - d) / .8) * (1 - suave((s - FECHA - d) / .8)) * (1 - suave(ativo)), suave((vai[k] - .2) / .5)); },
        linhas(c, P, t, g) { ligacoes(c, P, g, limita(g.w * .13, 62, 118), (i, j) => (1 - vai[i]) * (1 - vai[j]) * (LADO[i] === LADO[j] ? 1 - ativo * .4 : 1 - ativo)); },
        depois(c, P, t, g) {
          for (const l of letras) {
            if (!l.nova || !l.u) continue; const u = suave(l.u);
            if (l.k < 0) { const e = corpoLinha * .23; c.globalAlpha = .6 * u; c.strokeStyle = `rgb(${g.cor.linha})`; c.lineWidth = corpoLinha * .065; for (const d of [-.1, .1]) traco(c, [[l.x - e, l.y + d * corpoLinha], [l.x + e, l.y + d * corpoLinha]]); continue; }
            const e = corpoLinha / 1000; c.save(); c.translate(mistura(P[l.k][0], l.x, u), mistura(P[l.k][1], l.y, u)); c.scale(e, e); c.globalAlpha = .62 * Math.min(1, u * 3); c.fillStyle = g.cor.eixos[l.k % 3]; c.fill(GLIFOS[l.k].forma); c.restore();
          }
          c.globalAlpha = 1;
        }
      };
    },
    // Um envelope pequeno, só o contorno e a aba.
    contato() {
      const LADO = 1.52, V = [[-LADO, -1], [LADO, -1], [LADO, 1], [-LADO, 1], [-LADO, -1]], ABA = [[-LADO, -1], [0, .12], [LADO, -1]], feito = reune({ fios: [[V, 47], [ABA, 17, false]], medida: 2 });
      return { ponto: .72, ...feito, mede(tela, g) { g.alto = Math.min(g.h * .56, 92); g.largo = g.alto * LADO; g.x = g.w / 2 - g.largo / 2 - 8; g.y = g.h * .02; g.solto = { x: 0, y: 0, w: g.w - 8, h: g.h }; feito.prepara(g); } };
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
      const z = g.escala || limita(Math.min(g.w / 560, 1.1), .62) * cena.ponto, P = cena.todos ? cena.todos(t, g) : TIPOS.map((_, k) => cena.pos(k, t, g)), corpo = cena.corpo ? cena.corpo(g) : 20 * limita(g.w / 600, .8, 1.05);
      if (cena.linhas) cena.linhas(c, P, t, g);
      const us = TIPOS.map((_, k) => (cena.letra ? cena.letra(k, t, g) : 0));
      TIPOS.map((_, k) => k).sort((a, b) => us[a] - us[b]).forEach((k) => { // as letras por cima
        const u = us[k], [x, y] = P[k], r = TAMANHOS[k] * z * (cena.vulto ? cena.vulto(k, t) : 1), glifo = GLIFOS[k], corpoK = cena.corpoDe ? cena.corpoDe(k, g) : corpo, forca = cena.forca ? cena.forca(k) : 1;
        c.globalAlpha = 1; c.fillStyle = g.cor.fundo; c.beginPath(); c.arc(x, y, mistura(r, Math.max(r, glifo.meia * corpo + 2), u) * (cena.solta ? cena.solta(k) : 1), 0, TAU); c.fill(); c.globalAlpha = forca;
        c.fillStyle = c.strokeStyle = g.cor.eixos[k % 3]; c.lineWidth = Math.max(1, 1.8 * z);
        const R = r * suave(1 - u * 1.4);
        if (R > .3) {
          c.beginPath(); c.arc(x, y, R, 0, TAU); if (TIPOS[k] === ALGARISMO) c.stroke(); else c.fill();
          if (TIPOS[k] >= MAIS && u < .05) { const e = r * .56; c.globalAlpha = 1; c.strokeStyle = g.cor.fundo; c.lineWidth = r * .3; if (TIPOS[k] === MAIS) { traco(c, [[x - e, y], [x + e, y]]); traco(c, [[x, y - e], [x, y + e]]); } else traco(c, [[x - e * .5, y + e], [x + e * .5, y - e]]); }
        }
        if (u > .02) { const n = suave((u - .2) / .8), e = corpoK * mistura(.3, 1, n) / 1000; c.save(); c.translate(x, y); c.scale(e, e); c.globalAlpha = n * forca; c.fill(glifo.forma); c.restore(); }
      });
      c.globalAlpha = 1; if (cena.depois) cena.depois(c, P, t, g);
    }
    function passo(ms) {
      quadro = 0; if (!visivel) return; const dt = limita((ms - antes) / 1000 || 0, 0, .05); antes = ms;
      const andando = !pausado && (continua || t < cena.fim); if (andando) t += dt; if (cena.avanca && andando) cena.avanca(dt);
      desenha(); if (andando) quadro = requestAnimationFrame(passo);
    }
    const anda = () => { if (!quadro && visivel) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
    new ResizeObserver(() => { const r = tela.getBoundingClientRect(); if (!r.width) return; g.d = Math.min(devicePixelRatio || 1, 2); g.w = r.width; g.h = r.height; tela.width = Math.round(r.width * g.d); tela.height = Math.round(r.height * g.d); if (cena.mede) cena.mede(tela, g); desenha(); }).observe(tela);
    new IntersectionObserver((e) => { visivel = e.at(-1).isIntersecting; anda(); }, { threshold: [0, .6] }).observe(tela);
    document.addEventListener('tema', () => { g.cor = paleta(); desenha(); });

    const campo = cena.escreve && document.querySelector('.palavra-base64');
    if (campo) {
      const entrada = campo.querySelector('input'), saida = campo.querySelector('output'), nota = campo.querySelector('[data-igual]'), repete = campo.querySelector('[data-repete]'); campo.hidden = false;
      const escreve = () => { const texto = entrada.value.trim(), codigo = texto && emBase64(texto); saida.textContent = codigo; nota.hidden = !codigo.includes('='); repete.hidden = !/([^=]).*\1/.test(codigo); cena.escreve(texto, g); if (pausado) { cena.avanca(Infinity); desenha(); } else anda(); };
      entrada.addEventListener('input', escreve); addEventListener('pageshow', escreve); // ao voltar, o navegador pode devolver o texto ao campo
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
