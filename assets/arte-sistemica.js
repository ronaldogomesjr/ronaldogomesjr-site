/*
  Artes do site: uma arte mãe e três filhas, feitas com os mesmos 64 pontos.
  O número vem da base 64, que escreve qualquer conteúdo digital com 26 maiúsculas, 26 minúsculas, 10 algarismos e 2 sinais, + e /.
  Nas artes, são 26 pontos maiores, 26 menores, 10 vazados e 2 com o sinal recortado, todos sempre visíveis.
    inicial               a mãe: pontos dispersos à deriva, que se ligam quando se aproximam
    design                uma folha em cinco dobraduras, da folha ao voo, que recomeça o processo
    tecnologia-digital    uma ponte entre duas pessoas, que trocam mensagens
    educacao-linguistica  cinco balões de fala, que conversam
  Nada além dos 64 pontos deve parecer um ponto: mensagens e detalhes são feitos só de linhas.
  Uso: <canvas data-arte="inicial | design | tecnologia-digital | educacao-linguistica">
*/
(() => {
  const N = 64, FIOS = 5, TAU = Math.PI * 2;
  const acaso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
  const mistura = (a, b, k) => a + (b - a) * k;
  const resto = (a, b) => ((a % b) + b) % b;
  const sino = (x) => Math.exp(-x * x);

  const CLARO = { linha: '71,83,79', fundo: '#faf9f6', eixos: ['#687d64', '#255a60', '#a47744'] };
  const NOTURNO = { linha: '196,206,198', fundo: '#141a19', eixos: ['#9db398', '#8fc0c5', '#d3a878'] }; // página inicial na versão escura
  const ESCURO = { linha: '247,244,236', fundo: null, eixos: ['#cfddc6', '#b5d3da', '#efd2a6'] };

  /*
    Tamanho, cor e miolo são do ponto e não mudam de um desenho a outro.
    Cada filha tem 64 lugares, com o mesmo número de maiúsculas, minúsculas, algarismos e sinais; cada ponto vai para um lugar do seu tipo.
  */
  const MAIUSCULA = 0, MINUSCULA = 1, ALGARISMO = 2, MAIS = 3, BARRA = 4;
  const TIPOS = []; for (let k = 0, n = 0; k < N; k++) TIPOS.push(k >= N - 2 ? MAIS + k - (N - 2) : k % 6 === 3 ? ALGARISMO : n++ % 2);
  const eixoDe = (k) => k % 3;
  /*
    Velocidades: na mãe, no design e na educação linguística, os pontos andam em média 10 px por segundo;
    na tecnologia digital e na educação linguística, os sinais andam a cerca de 120 px por segundo.
    Ao mexer em uma cena, vale medir de novo para manter o mesmo ritmo em todas.
  */

  /* ---------- Mãe: à deriva ---------- */
  // Lugares irregulares, com núcleos e vazios.
  const LUGARES = [[-0.86,0.24],[0.06,-0.34],[0.27,-0.47],[0.38,0.86],[0.59,-0.81],[-0.7,-0.09],[-0.14,-0.24],[0.25,-0.27],[0.28,0.6],[0.49,-0.42],[-0.54,0.2],[-0.31,-0.23],[0.47,-0.07],[-0.14,0.67],[0.62,-0.09],[-0.41,0.28],[-0.06,0.09],[0.47,0.19],[-0.3,0.69],[0.67,0.15],[-0.36,0.44],[-0.31,0.15],[0.47,0.37],[-0.44,0.61],[0.87,0.21],[-0.51,0.41],[-0.45,-0.16],[0.67,0.39],[-0.18,0.51],[0.86,-0.18],[-0.62,0.53],[-0.46,-0.39],[0.61,0.55],[-0.06,0.37],[0.86,-0.46],[-0.64,0.7],[-0.57,-0.51],[0.73,0.68],[0.25,0.42],[0.68,-0.42],[0.25,-0.82],[-0.9,-0.27],[-0.04,-0.89],[-0.32,-0.74],[0.23,0.02],[0.1,0.75],[-0.95,-0.04],[0.06,-0.69],[-0.61,-0.72],[-0.08,0.91],[-0.71,0.39],[-0.19,-0.53],[-0.67,-0.31],[0.95,0.03],[0.78,-0.02],[0.44,-0.63],[0.42,-0.82],[0.46,0.59],[0.18,0.22],[0.12,-0.16],[-0.24,-0.01],[-0.22,0.3],[0.06,0.54],[0.66,-0.62]];
  const TAMANHOS = TIPOS.map((tipo, k) => [5.6 + 3 * acaso(k + 50) ** 2, 3.5 + .5 * acaso(k + 50), 5.2, 7.6, 7.6][tipo]);
  /*
    Teste: os caracteres da base64 nos pontos (contornos em arte-caracteres.js). O ponto k tem sempre o mesmo caractere.
      0  sem caracteres
      1  recortados: o ponto cresce e o caractere é vazado nele (nos algarismos, o contrário)
      2  no lugar: o caractere substitui o ponto
      3  em alguns momentos: o ponto se abre em caractere quando participa do que a arte conta, e volta a ser ponto
  */
  const CONTORNOS = window.ARTE_CARACTERES || [];
  const modo = () => (CONTORNOS.length === N ? +document.documentElement.dataset.caracteres || 0 : 0);
  const CARACTERES = (() => { const vez = [0, 26, 52, 62, 63]; return TIPOS.map((tipo) => vez[tipo]++); })();
  const GLIFOS = CARACTERES.map((i) => (CONTORNOS[i] ? { nome: CONTORNOS[i][0], meia: CONTORNOS[i][1] / 1000, forma: new Path2D(CONTORNOS[i][2]) } : null));
  const DISCO = [[9.6, 8], [8, 7], [8.8, 7.4], [9.6, 8], [9.6, 8]]; // raio do ponto com caractere recortado, e o menor raio em telas pequenas
  const CORPO = { 2: [17, 13], 3: [20, 14.5] }; // tamanho da letra, e o menor em telas pequenas
  const IMPROPRIAS = new RegExp(atob('Y3V8cHV0YXxwdXRvfHBhdXxwaWNhfHJvbGF8eG90YXxtZXJkYXxmb2RhfGZvZGV8Y2FnYXxtaWpvfHBlaWRvfGNvbmF8YnVycnxmZWlhfGZlaW98bGl4b3xvZGlvfG1vcnRlfG1hdGF8bWF0YXJ8bWFsfG5heml8c2V4fGFuYWx8YW51c3xjdW18YXNzfGZ1Y2t8c2hpdHxkaWNrfGNvY2t8Y3VudHx0aXR8ZmFnfGdheXxzbHV0fHNsYWd8cGlzc3xjcmFwfGRhbW58aGVsbHxkaWV8ZGVhZHxraWxsfGhhdGV8cmFwZXxwb3JufG51ZGV8aGl2fGt5c3x3dGZ8dmlhZHx2ZWFkb3xiaWNoYXxwcmV0b3xtYWNhY298cG9icmV8Z29yZHx0b2xvfGNvcm5vfHVjfGF0dXB8b3R1cHx1YXB8YWNpcHxhbG9yfGF0b3h8YWRyZW18YWRvZnxlZG9mfGFnYWN8b2ppbXxvZGllcHxhbm9jfHJydWJ8YWllZnxvaWVmfG94aWx8b2lkb3xldHJvbXxhdGFtfHJhdGFtfGxhbXxpemFufHhlc3xsYW5hfHN1bmF8bXVjfHNzYXxrY3VmfHRpaHN8a2NpZHxrY29jfHRudWN8dGl0fGdhZnx5YWd8dHVsc3xnYWxzfHNzaXB8cGFyY3xubWFkfGxsZWh8ZWlkfGRhZWR8bGxpa3xldGFofGVwYXJ8bnJvcHxlZHVufHZpaHxzeWt8ZnR3fGRhaXZ8b2RhZXZ8YWhjaWJ8b3RlcnB8b2NhY2FtfGVyYm9wfGRyb2d8b2xvdHxvbnJvYw==')); // palavras a evitar entre letras vizinhas, codificadas para não ficarem à vista no código
  // Espaço que cada ponto ocupa, para que nenhum cubra outro.
  const ocupa = (k, z) => { const m = modo(); return m === 1 ? Math.max(DISCO[TIPOS[k]][0] * z, DISCO[TIPOS[k]][1]) : m === 2 ? Math.max(CORPO[2][0] * z, CORPO[2][1]) * .5 : TAMANHOS[k] * z; };
  const vaga = (k, t, n) => { const f = acaso(k + 90) * TAU, v = .235 + acaso(k + 130) * .235; return n ? Math.cos(t * v * .87 + f * 2) + .5 * Math.sin(t * v * 1.6 + f * 5) : Math.sin(t * v + f) + .5 * Math.sin(t * v * 1.9 + f * 3); };
  const arqueado = (A, B, arco) => { const M = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * arco, (A[1] + B[1]) / 2 + (B[0] - A[0]) * arco]; return (q) => [0, 1].map((e) => (1 - q) ** 2 * A[e] + 2 * q * (1 - q) * M[e] + q * q * B[e]); };
  const arco = (i, j) => (acaso(i * 41 + j) - .5) * .6;
  const ALCANCE = .16;
  // Todos os lugares em um instante; quem chega perto demais se afasta, e nenhum ponto cobre outro.
  let feita = null;
  function deriva(t, g) {
    const m = modo(); if (feita && feita.t === t && feita.m === m && feita.w === g.w && feita.h === g.h && feita.z === g.z) return feita.P;
    const P = LUGARES.map((l, k) => [(l[0] + .1 * vaga(k, t, 0)) * g.w * .44, (l[1] + .1 * vaga(k, t, 1)) * g.h * .44]);
    for (let n = 0; n < 5; n++) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const x = P[i][0] - P[j][0], y = P[i][1] - P[j][1], d = Math.hypot(x, y) || 1, L = ocupa(i, g.z) + ocupa(j, g.z) + 9 * g.z; if (d >= L) continue;
      const f = (L - d) / d * .4; P[i][0] += x * f; P[i][1] += y * f; P[j][0] -= x * f; P[j][1] -= y * f;
    }
    // Perto da borda, o ponto perde o impulso: nenhum sai da tela.
    const X = g.w / 2 - 14 * g.z, Y = g.h / 2 - 14 * g.z, freia = (x, L) => { const l = L * .8, s = Math.abs(x) - l; return s > 0 ? Math.sign(x) * (l + (L - l) * Math.tanh(s / (L - l))) : x; };
    P.forEach((p) => { p[0] = freia(p[0], X); p[1] = freia(p[1], Y); });
    feita = { t, m, w: g.w, h: g.h, z: g.z, P }; return P;
  }
  const mae = {
    pos: (k, t, g) => deriva(t, g)[k],
    // Quem se aproxima se liga; quem se afasta se solta.
    linhas(c, P, t, g, a) {
      const L = ALCANCE * g.m;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d > L) continue;
        c.strokeStyle = (i + j) % 3 ? `rgb(${g.cor.linha})` : g.cor.eixos[eixoDe(i)]; c.globalAlpha = a * .5 * suave((1 - d / L) * 1.7); c.lineWidth = ((i + j) % 5 ? .9 : 1.5) * g.z;
        const em = arqueado(P[i], P[j], arco(i, j) + Math.sin(t * .45 + i) * .06); c.setLineDash((i + j) % 4 ? [] : [2, 5]); traco(c, Array.from({ length: 13 }, (_, q) => em(q / 12)));
      }
      c.setLineDash([]); c.globalAlpha = 1;
    },
    brilho: (k, t) => sino((resto(t * .75 + acaso(k + 300) * 9, 9) - 1) / .5) * .5,
    // Cerca de dez de cada vez, cada um por três segundos.
    letra: (k, t) => { const s = resto(t + acaso(k + 410) * 19, 19); return suave(s / .6) * (1 - suave((s - 2.8) / .6)); }
  };

  /* ---------- Design: processo ---------- */
  // Dá tipo a cada lugar: os dois sinais têm lugar certo; os destacados são maiúsculas; em cada fio, dois são algarismos; o restante completa a conta.
  function tipa(destaque, fio, mais, barra) {
    const tipos = destaque.map((d, k) => (k === mais ? MAIS : k === barra ? BARRA : d ? MAIUSCULA : -1));
    for (let f = 0; f < FIOS; f++) { const livres = tipos.flatMap((x, k) => (x < 0 && fio[k] === f ? [k] : [])); for (const u of [.2, .7]) tipos[livres[Math.floor(livres.length * u)]] = ALGARISMO; }
    let faltam = 26 - tipos.filter((x) => x === MAIUSCULA).length; const livres = tipos.flatMap((x, k) => (x < 0 ? [k] : [])), salto = livres.length / Math.max(1, faltam);
    livres.forEach((k) => { tipos[k] = MINUSCULA; }); for (let n = 0; n < faltam; n++) tipos[livres[Math.floor((n + .5) * salto)]] = MAIUSCULA;
    return tipos;
  }
  // Dobraduras: a mesma folha em cinco momentos, da folha ao voo, que recomeça o processo.
  const FOLHA = [
    [[-.72, -1], [.72, -1], [.72, 1], [-.72, 1]],
    [[0, -1], [.72, -.28], [.72, 1], [-.72, 1], [-.72, -.28]],
    [[0, -1], [.62, .55], [.62, 1], [-.62, 1], [-.62, .55]],
    [[-.34, -1], [.4, .5], [.4, 1], [-.34, 1]],
    [[1.15, -.92], [-1.15, 0], [-.48, .29], [-.23, .98], [.09, .48], [.69, .83]]
  ];
  const VINCOS = [ // o último número diz se o vinco ainda é só um plano (tracejado)
    [[0, -1, 0, 1, 1], [-.72, -.28, 0, -1, 1], [.72, -.28, 0, -1, 1]],
    [[-.72, -.28, .72, -.28, 0], [0, -1, 0, -.28, 0], [0, -1, .62, .55, 1], [0, -1, -.62, .55, 1]],
    [[0, -1, 0, 1, 0], [0, -1, .3, 1, 0], [0, -1, -.3, 1, 0]],
    [[-.34, -1, .02, 1, 1], [-.34, -1, .16, 1, 0]],
    [[1.15, -.92, -.48, .29, 0], [1.15, -.92, .09, .48, 0], [-.23, .98, -.12, .4, 0]]
  ];
  const ONDE = [[-.72, -.42, .78], [-.1, -.62, .84], [.56, -.46, .9], [.7, .5, .84], [-.3, .5, 1.12]];
  const ETAPA = 2.6, daEtapa = (f, t) => resto(t / ETAPA - f, FIOS), ativa = (f, t) => { const s = daEtapa(f, t); return s < 1.4 ? suave(s / .3) * (1 - suave((s - .95) / .45)) : 0; };
  const centro = (f, t, g) => { const v = f === 4 ? ativa(4, t) : 0; return [ONDE[f][0] * g.w * .43 + Math.sin(t * .92 + f * 2) * g.m * .016 + v * g.m * .06, ONDE[f][1] * g.h * .46 + Math.cos(t * .8 + f) * g.m * .016 - v * g.m * .06]; };
  const papel = (f, x, y, t, g) => { const c = centro(f, t, g), e = Math.min(g.w * .138, g.h * .188) * ONDE[f][2] * (1 + ativa(f, t) * .07), a = Math.sin(t * .4 + f * 1.7) * .05 + [-.1, .05, .1, .16, 0][f]; return [c[0] + (x * Math.cos(a) - y * Math.sin(a)) * e, c[1] + (y * Math.cos(a) + x * Math.sin(a)) * e]; };
  const REPARTE = [[3, 4, 3, 4], [2, 3, 3, 3, 2], [4, 1, 2, 1, 4], [3, 1, 1, 4], [5, 2, 2, 1, 2, 4]]; // quantos pontos em cada lado, contando o vértice inicial
  const LADOS = FOLHA.flatMap((v, f) => REPARTE[f].flatMap((m, i) => Array.from({ length: m }, (_, q) => ({ f, vertice: !q, p: [0, 1].map((e) => mistura(v[i][e], v[(i + 1) % v.length][e], q / m)) }))));
  const dobraduras = {
    fios: FOLHA.map((_, f) => ({ lugares: LADOS.flatMap((l, k) => (l.f === f ? [k] : [])), fecha: true, dobra: () => 0 })),
    tipos: tipa(LADOS.map((l) => l.vertice), LADOS.map((l) => l.f), 0, LADOS.findIndex((l) => l.f === 4)),
    pos: (k, t, g) => papel(LADOS[k].f, ...LADOS[k].p, t, g),
    // Com caracteres, o preenchimento entra por último e por trás, para o recorte das linhas não o furar.
    preenche(c, P, t, g, a) { a **= 4; for (let f = 0; f < FIOS; f++) this.folha(c, f, t, g, a * (.05 + ativa(f, t) * .17)); },
    folha(c, f, t, g, a) { c.fillStyle = `rgba(${g.cor.linha},${a})`; c.beginPath(); FOLHA[f].forEach((p, i) => { const z = papel(f, p[0], p[1], t, g); if (i) c.lineTo(...z); else c.moveTo(...z); }); c.closePath(); c.fill(); },
    linhas(c, P, t, g, a) {
      a **= 4; // só aparece quando os pontos já chegaram
      for (let f = 0; f < FIOS; f++) {
        const v = ativa(f, t), m = (f + 1) % FIOS;
        if (!modo()) this.folha(c, f, t, g, a * (.05 + v * .17));
        for (const [x, y, X, Y, plano] of VINCOS[f]) { c.setLineDash(plano ? [4, 5] : []); risco(c, g, a * (plano ? .4 : .55) * (1 + v * .6), 1.1); traco(c, [papel(f, x, y, t, g), papel(f, X, Y, t, g)]); }
        // o caminho de uma etapa à outra; do voo, o processo volta à folha
        const A = centro(f, t, g), B = centro(m, t, g), dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), R = (n) => Math.min(g.w * .138, g.h * .188) * ONDE[n][2] * 1.02, de = R(f) / d, ate = 1 - R(m) / d; if (ate - de < .04) continue;
        const em = (u) => [A[0] + dx * u + dy / d * Math.sin(u * Math.PI) * d * .1, A[1] + dy * u - dx / d * Math.sin(u * Math.PI) * d * .1], fim = em(ate), antes = em(ate - .03), z = Math.atan2(fim[1] - antes[1], fim[0] - antes[0]), l = 6 * g.z;
        c.setLineDash([1.5, 5]); risco(c, g, a * (.55 + .4 * v), 1.3); traco(c, Array.from({ length: 21 }, (_, i) => em(mistura(de, ate, i / 20)))); c.setLineDash([]);
        traco(c, [-2.6, 0, 2.6].map((o) => (o ? [fim[0] + Math.cos(z + o) * l, fim[1] + Math.sin(z + o) * l] : fim)));
      }
    },
    brilho: (k, t) => ativa(LADOS[k].f, t) * .35,
    letra: (k, t) => ativa(LADOS[k].f, t) // a etapa em curso
  };

  /* ---------- Tecnologia digital: ponte ---------- */
  // Uma ponte liga duas pessoas: as mensagens passam por ela nos dois sentidos.
  const CHAO = -.16, CORRIMAO = -.33, PILAR = .68, ARCO = [-.6, .6, .4]; // alturas do caminho e do corrimão, lugar dos pilares, vão do arco
  const noArco = (x) => mistura(CHAO + .08, ARCO[2], (x / ARCO[1]) ** 2);
  // De fora para dentro, nos dois lados: posição e tipo de cada lugar.
  const V = MAIUSCULA, v = MINUSCULA, n = ALGARISMO, XIS = [1.04, .84, .68, .45, .27, .09], NO_ARCO = [.6, .48, .36, .25, .14, .05];
  const espelha = (ps, meio = []) => [...ps.map(([x, y, tipo]) => [-x, y, tipo]), ...meio, ...ps.slice().reverse()];
  const doPilar = (s) => [[-.08, CHAO, v], [.08, CHAO, v], [.08, .09, V], [.08, .3, s > 0 ? V : v], [.08, .6, v], [.15, .6, v], [.15, .72, n], [-.15, .72, n], [-.15, .6, v], [-.08, .6, v], [-.08, .3, s > 0 ? v : V], [-.08, .09, V]].map(([x, y, tipo]) => [s * PILAR + x, y, tipo]);
  const PARTES = [
    espelha(XIS.map((x, i) => [x, CORRIMAO, [n, V, v, V, V, v][i]]), [[0, CORRIMAO, MAIS]]), espelha(XIS.map((x, i) => [x, CHAO, [V, v, V, V, V, v][i]]), [[0, CHAO, BARRA]]),
    espelha(NO_ARCO.map((x, i) => [x, noArco(x), [V, V, n, V, v, v][i]])), doPilar(-1), doPilar(1), [[-.94, CHAO, n], [.94, CHAO, n]] // por último, as cabeças
  ];
  const PONTE = PARTES.flat(), CABECA = N - 2;
  const agua = (x, n, t) => .62 + n * .1 + Math.sin(x * 7 + n * 1.9 - t * 1.2) * .035 + Math.sin(x * 3.1 - t * .5 + n) * .02;
  const TRAVESSIA = .26, mensagem = (n, t) => resto(t * TRAVESSIA + n * .8, 1.6); // 0 a 1: atravessa; depois, é lida na outra margem
  const lida = (lado, t) => { const u = mensagem(lado, t); return suave((u - .95) / .08) * (1 - suave((u - 1.4) / .18)); };
  const naPonte = (x, y, t, g) => [(x + Math.sin(t * 1.02) * .037) * g.w * .455, (y - .06 + Math.cos(t * .9) * .039) * Math.min(g.h * .5, g.w * .5)];
  const corpo = (g) => Math.min(g.w, g.h * 1.2) * .034;
  const ponte = {
    fios: PARTES.slice(0, 5).map((p, f) => { const de = PARTES.slice(0, f).flat().length; return { lugares: p.map((_, q) => de + q), fecha: f > 2, dobra: () => (f === 2 ? 1 : 0) }; }),
    tipos: PONTE.map((p) => p[2]),
    pos(k, t, g) { const [x, y] = PONTE[k], p = naPonte(x, y, t, g); return k < CABECA ? p : [p[0], p[1] - corpo(g) * 3.3]; },
    raio: (k, g) => (k < CABECA ? 0 : corpo(g) * .74), // a cabeça de cada pessoa é um dos 64 pontos
    linhas(c, P, t, g, a) {
      a **= 4; const onde = (x, y) => naPonte(x, y, t, g), L = (forca, l, ...ps) => { risco(c, g, a * forca, l); traco(c, ps.map((p) => onde(...p))); };
      L(1, 4, [-1.04, CHAO], [1.04, CHAO]); L(.9, 2, [-1.04, CORRIMAO], [1.04, CORRIMAO]);
      for (const s of [-1, 1]) for (const x of XIS) L(.7, 1.4, [s * x, CORRIMAO], [s * x, CHAO]);
      for (const x of [-.48, -.36, .36, .48]) L(.7, 1.4, [x, CHAO], [x, noArco(x)]);
      L(1, 2.4, ...Array.from({ length: 61 }, (_, i) => { const x = mistura(ARCO[0], ARCO[1], i / 60); return [x, noArco(x)]; }));
      for (const m of [-PILAR, PILAR]) { L(.6, 1.2, [m - .08, .6], [m + .08, .6]); for (let n = 0; n < 5; n++) { const x = m + [-.02, .035, -.035, .02, -.03][n]; L(.45, 1.1, [x, -.02 + n * .125], [x + .03, -.02 + n * .125]); } }
      for (const n of [0, 1, 2]) { risco(c, g, a * [.55, .4, .22][n], 1.2); traco(c, Array.from({ length: 41 }, (_, i) => { const x = mistura(-.42 + n * .1, .46 - n * .13, i / 40); return onde(x, agua(x, n, t)); })); }
      for (const lado of [0, 1]) {
        const s = lado ? 1 : -1, v = lida(lado, t), x = s * .94, e = corpo(g), p = onde(x, CHAO), cor = g.cor.eixos[lado ? 1 : 2];
        risco(c, g, a * (.7 + v * .3), 1.5); // quem está na margem
        c.beginPath(); c.moveTo(p[0] - e, p[1] - e * .15); c.lineTo(p[0] - e, p[1] - e); c.arc(p[0], p[1] - e, e, Math.PI, TAU); c.lineTo(p[0] + e, p[1] - e * .15); c.stroke();
        if (v > .01) { // a mensagem lida abre um balão
          const w = e * 2.5, h = e * 1.7, X = p[0] - s * e * .9 - w / 2, Y = p[1] - e * 7; c.globalAlpha = v * a; c.fillStyle = cor; c.beginPath(); c.roundRect(X, Y, w, h, e * .5); c.fill(); c.beginPath(); c.moveTo(p[0] - s * e * .5 - e * .4, Y + h - 1); c.lineTo(p[0] - s * e * .5 + e * .4, Y + h - 1); c.lineTo(p[0] - s * e * .1, Y + h + e * .7); c.fill(); c.globalAlpha = 1;
        }
        const u = mensagem(lado, t); if (u > 1.05) continue; const vai = (q) => { const X = mistura(-s * .9, s * .9, limita(q)); return onde(X, CHAO - .075); };
        c.strokeStyle = c.fillStyle = cor; for (let q = 0; q < 9; q++) { c.globalAlpha = a * (1 - q / 9); c.lineWidth = (3.8 - q * .2) * g.z; traco(c, [vai(u - q * .014), vai(u - (q + 1) * .014)]); }
        c.globalAlpha = 1;
      }
    },
    brilho(k, t) { if (k >= CABECA) return 0; const [x, y] = PONTE[k]; if (y > CHAO || y < CORRIMAO) return 0; return .7 * Math.max(...[0, 1].map((lado) => sino((x - (lado ? 1 : -1) * mistura(-.9, .9, mensagem(lado, t))) / .07))); },
    letra(k, t) { if (k >= CABECA) return 0; const [x, y] = PONTE[k]; if (y > CHAO || y < CORRIMAO) return 0; return suave(1.5 * Math.max(...[0, 1].map((lado) => sino((x - (lado ? 1 : -1) * mistura(-.9, .9, mensagem(lado, t))) / .17)))); } // por onde a mensagem passa
  };

  /* ---------- Educação linguística: conversar ---------- */
  const ORDEM = [0, 3, 1, 4, 2]; // quem fala depois de quem
  const FALA = 3.2, vezDe = (f, t) => resto(t / FALA - ORDEM.indexOf(f), FIOS); // 0 a 1: falando; 4 a 5: ouvindo
  // Balões: cinco falas; quem fala preenche o seu balão, e outro responde.
  const BALOES = [[-.5, -.5, .43, .29, 1], [.52, -.56, .36, .23, -1], [.56, .2, .4, .25, -1], [-.02, .74, .27, .16, -1], [-.56, .34, .37, .23, 1]];
  const CONTORNO = [[-.3, .84], [.62, .8], [1, .12], [.76, -.74], [-.08, -.94], [-.86, -.66], [-1, .2], [-.86, 1.42]];
  const fala = (f, t) => { const s = vezDe(f, t); return s < 1.7 ? suave(s / .3) * (1 - suave((s - 1.1) / .6)) : 0; };
  const RONDA = .9; // com este balanço, os balões têm a mesma velocidade média das outras artes
  // Pontos à mesma distância pelo contorno, a partir da ponta do balão.
  const QUANTOS = [14, 12, 14, 11, 13];
  const NO_BALAO = BALOES.flatMap(([, , w, h, lado], f) => {
    const n = CONTORNO.length, linha = [];
    for (let i = 0; i < n; i++) {
      const [a, b, d, e] = [-1, 0, 1, 2].map((s) => CONTORNO[resto(n - 1 + i + s, n)]), forca = (i === 0 || i === n - 1 ? .15 : 1) / 6;
      for (let u = 0; u < 1; u += .02) { const o = 1 - u; linha.push([0, 1].map((x) => o ** 3 * b[x] + 3 * o * o * u * (b[x] + (d[x] - a[x]) * forca) + 3 * o * u * u * (d[x] - (e[x] - b[x]) * forca) + u ** 3 * d[x])); }
    }
    const soma = [0]; linha.forEach((p, i) => { const q = linha[(i + 1) % linha.length]; soma.push(soma[i] + Math.hypot((p[0] - q[0]) * w * 1.15, (p[1] - q[1]) * h)); });
    return Array.from({ length: QUANTOS[f] }, (_, q) => { const p = linha[soma.findIndex((s) => s >= soma[soma.length - 1] * q / QUANTOS[f]) % linha.length]; return { f, q, x: p[0] * lado, y: p[1] }; });
  });
  const balao = (f, t, g) => { // centro, meia largura e meia altura
    const [x, y, w, h] = BALOES[f], e = 1 + fala(f, t) * .09; return [x * g.w * .47 + Math.sin(t * RONDA + f * 2) * g.m * .0195, y * g.h * .46 + Math.cos(t * RONDA * .86 + f) * g.m * .0195, w * g.w * .47 * e, h * g.h * .46 * e];
  };
  const baloes = {
    fios: BALOES.map((_, f) => ({ lugares: NO_BALAO.flatMap((l, k) => (l.f === f ? [k] : [])), fecha: true, dobra: (q) => (q === 0 || q === QUANTOS[f] - 1 ? .15 : 1) })),
    tipos: tipa(NO_BALAO.map((l) => l.q % 3 === 0), NO_BALAO.map((l) => l.f), 0, NO_BALAO.findIndex((l) => l.f === 2)),
    pos(k, t, g) { const l = NO_BALAO[k], [x, y, w, h] = balao(l.f, t, g); return [x + l.x * w + vaga(k + l.f, t, 0) * g.m * .003, y + l.y * h + vaga(k + l.f, t, 1) * g.m * .003]; },
    preenche(c, P, t, g, a) { for (let f = 0; f < FIOS; f++) this.balao(c, P, f, fala(f, t), g, a); },
    balao(c, P, f, v, g, a) { if (v > .01) { c.fillStyle = g.cor.eixos[f % 3]; c.globalAlpha = a * v * .16; contorna(c, this.fios[f], P); c.fill(); c.globalAlpha = 1; } },
    linhas(c, P, t, g, a) {
      for (let f = 0; f < FIOS; f++) {
        const [cx, cy, w, h] = balao(f, t, g), v = fala(f, t), s = vezDe(f, t), x = cx - w * .93, X = cx + w * .93, y = cy - h * .92, Y = cy + h * .82, n = Y - y > 74 * g.z ? 3 : 2;
        if (!modo()) this.balao(c, P, f, v, g, a);
        for (let i = 0; i < n; i++) { // a fala, escrita aos poucos
          const de = x + (X - x) * .2, L = (X - x) * [.6, .5, .34][i], yy = y + (Y - y) * (i + 1.1) / (n + 1.1), feito = s < 1.7 ? suave((s - .1 - i * .28) / .34) : 1, forca = s < 1.7 ? .95 : .4;
          if (feito < .02) continue; risco(c, g, a * forca, 1.7); c.beginPath(); for (let q = 0; q <= 24 * feito; q++) { const u = q / 24; c.lineTo(de + L * u, yy + Math.sin(u * 15 + f * 2 + i) * 2.6 * g.z * Math.sin(u * Math.PI)); } c.stroke();
        }
      }
    },
    brilho: (k, t) => (NO_BALAO[k].q ? fala(NO_BALAO[k].f, t) * .25 : sino((vezDe(NO_BALAO[k].f, t) - .15) / .3)),
    letra: (k, t) => fala(NO_BALAO[k].f, t) // quem fala
  };

  const CENAS = { inicial: mae, design: dobraduras, 'tecnologia-digital': ponte, 'educacao-linguistica': baloes };

  /* ---------- Traço comum ---------- */
  function risco(c, g, a, l) { c.strokeStyle = `rgba(${g.cor.linha},${limita(a)})`; c.lineWidth = l * g.z; }
  function traco(c, ps) { c.beginPath(); c.moveTo(...ps[0]); for (let i = 1; i < ps.length; i++) c.lineTo(...ps[i]); c.stroke(); }
  // Um trecho entre b e d; com dobra 0 é reto, com dobra 1 é curvo.
  function ligaCurva(c, a, b, d, e, dobra) {
    const f = dobra / 6; c.bezierCurveTo(b[0] + (d[0] - a[0]) * f, b[1] + (d[1] - a[1]) * f, d[0] - (e[0] - b[0]) * f, d[1] - (e[1] - b[1]) * f, ...d);
  }
  // Um fio liga lugares seguidos; o trecho q vai do lugar q ao seguinte.
  const trechosDe = (fio) => fio.lugares.length - (fio.fecha ? 0 : 1);
  const pontas = (fio, P, q) => { const n = fio.lugares.length, em = (i) => P[fio.lugares[fio.fecha ? resto(i, n) : limita(i, 0, n - 1)]]; return [em(q - 1), em(q), em(q + 1), em(q + 2)]; };
  function contorna(c, fio, P) { c.beginPath(); c.moveTo(...P[fio.lugares[0]]); for (let q = 0; q < trechosDe(fio); q++) ligaCurva(c, ...pontas(fio, P, q), fio.dobra(q)); }

  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const VIAGEM = 2.1, ESPERA = .8; // quanto dura o caminho de cada ponto, e a diferença entre o primeiro e o último

  const porTipo = (B) => { const livres = [0, 1, 2, 3, 4].map((tipo) => B.tipos.flatMap((x, l) => (x === tipo ? [l] : []))); return TIPOS.map((tipo) => livres[tipo].shift()); };

  function Sistema(tela, { cena = 'inicial', tom = 'escuro' } = {}) {
    const c = tela.getContext('2d'), espaco = tela.parentElement, paleta = () => (tom !== 'claro' ? ESCURO : document.documentElement.dataset.tema === 'escuro' ? NOTURNO : CLARO);
    const g = { w: 0, h: 0, m: 0, z: 1, d: 1, cor: paleta() };
    let atual = cena, antes = cena, t = 7.4, mudou = -99, antesT = 0, quadro = 0, visivel = false, pausado = menosMovimento.matches, parte = -1, viaja = false, ultimos = null, desvio = null, mala = null, textos = [], razao = 0;
    let ordem = cena === 'inicial' ? Array.from({ length: N }, (_, k) => k) : porTipo(CENAS[cena]); // o lugar de cada ponto no desenho da filha

    // A mãe que chega da página inicial mantém o tamanho e o lugar que tinha lá.
    const gMae = () => (mala ? { ...g, w: mala.w, h: mala.h, m: mala.m, z: mala.z } : g);
    const daMae = (k) => { const p = mae.pos(k, t, gMae()), d = desvio && desvio[k]; return d ? [p[0] + d[0], p[1] + d[1]] : p; };

    // Se letras vizinhas formam uma palavra imprópria (nos dois sentidos do fio), troca um dos pontos com o do mesmo tipo que menos muda o caminho.
    function evitaPalavras(B, custo) {
      if (!CONTORNOS.length) return;
      const acha = () => { const em = []; ordem.forEach((l, k) => { em[l] = k; }); return B.fios.flatMap((fio) => { const ks = fio.lugares.map((l) => em[l]), volta = fio.fecha ? ks.concat(ks.slice(0, 5)) : ks, achou = volta.map((k) => GLIFOS[k].nome).join('').toLowerCase().match(IMPROPRIAS); return achou ? [volta.slice(achou.index, achou.index + achou[0].length)] : []; }); };
      const troca = (i, j) => { [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; };
      for (let n = 0, ruins = acha(); ruins.length && n < 12; n++, ruins = acha()) {
        const opcoes = ruins[0].flatMap((i) => ordem.flatMap((_, j) => (j !== i && TIPOS[i] === TIPOS[j] ? [[i, j, custo(i, ordem[j]) + custo(j, ordem[i]) - custo(i, ordem[i]) - custo(j, ordem[j])]] : []))).sort((a, b) => a[2] - b[2]);
        const boa = opcoes.find(([i, j]) => { troca(i, j); const sim = acha().length < ruins.length; if (!sim) troca(i, j); return sim; }); if (!boa) break;
      }
    }
    // Cada ponto da mãe vai para um lugar do seu tipo, com o menor caminho somado.
    function combina() {
      const B = CENAS[cena], M = ordem.map((_, k) => daMae(k)), D = ordem.map((_, k) => B.pos(k, t + VIAGEM, g)), custo = (k, l) => (M[k][0] - D[l][0]) ** 2 + (M[k][1] - D[l][1]) ** 2;
      ordem = porTipo(B);
      for (let mudou = true, n = 0; mudou && n < 30; n++) { mudou = false; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (TIPOS[i] === TIPOS[j] && custo(i, ordem[j]) + custo(j, ordem[i]) < custo(i, ordem[i]) + custo(j, ordem[j]) - .01) { [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; mudou = true; } }
      evitaPalavras(B, custo);
    }

    const forma = (glifo, x, y, corpo, a = 1) => { c.save(); c.translate(x, y); c.scale(corpo / 1000, corpo / 1000); c.globalAlpha = a; c.fill(glifo.forma); c.restore(); };
    // Um ponto com o seu caractere; u vai de 0, só o ponto, a 1, só o caractere.
    function letra(k, x, y, u, b, proprio, q) {
      const usa = modo(), glifo = GLIFOS[k], tipo = TIPOS[k], cor = g.cor.eixos[eixoDe(k)], fundo = g.cor.fundo;
      const apaga = (r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fundo) c.fillStyle = fundo; else c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = cor; };
      c.fillStyle = c.strokeStyle = cor; c.lineWidth = 1.5 * g.z; c.globalAlpha = 1;
      if (usa === 1) {
        const base = ocupa(k, g.z), r = mistura(base, Math.max(proprio, base), q) * (1 + b * .2), corpo = Math.min(r * 1.75, r * .86 / glifo.meia);
        apaga(r); c.beginPath(); c.arc(x, y, r, 0, TAU);
        if (tipo === ALGARISMO) { c.stroke(); forma(glifo, x, y, corpo); return; }
        c.fill(); if (fundo) c.fillStyle = fundo; else c.globalCompositeOperation = 'destination-out';
        forma(glifo, x, y, corpo); c.globalCompositeOperation = 'source-over'; return;
      }
      const cheio = Math.max(CORPO[usa][0] * g.z, CORPO[usa][1]), r = TAMANHOS[k] * g.z * (1 + b * .35), cabeca = proprio ? q : 0; // a cabeça de cada pessoa continua desenhada
      apaga(mistura(r, glifo.meia * cheio + 1.5 * g.z, u));
      const some = suave(1 - u * 1.4), nasce = suave((u - .2) / .8), R = mistura(r * some, Math.max(proprio, r), cabeca);
      if (R > .4) { c.beginPath(); c.arc(x, y, R, 0, TAU); if (tipo === ALGARISMO) c.stroke(); else c.fill(); }
      forma(glifo, x, y, mistura(cheio, Math.min(cheio, proprio * .8 / glifo.meia), cabeca) * mistura(.3, 1, nasce), nasce);
    }

    function desenha() {
      if (!g.w) return;
      if (parte > 0) recebe();
      g.z = mala ? mistura(mala.z, zoom(), atual === 'inicial' ? 0 : viaja ? suave((t - mudou) / (VIAGEM + ESPERA)) : 1) : zoom();
      const A = CENAS[antes], B = CENAS[atual], s = t - mudou, cor = g.cor, filha = atual !== 'inicial', usa = modo();
      const K = ordem.map((l) => (viaja ? suave((s - l / N * ESPERA) / VIAGEM) : 1)); // um desenho se forma parte por parte
      const lugar = (k) => (filha ? ordem[k] : k);
      const P = K.map((q, k) => {
        const b = filha ? B.pos(ordem[k], t, g) : daMae(k); if (q >= 1) return b;
        const a = daMae(k); return [mistura(a[0], b[0], q), mistura(a[1], b[1], q)];
      });
      const Q = [], KQ = []; P.forEach((p, k) => { Q[lugar(k)] = p; KQ[lugar(k)] = K[k]; });
      ultimos = P; if (textos.length) revela(P, Q, atual === 'inicial' ? -1 : viaja ? s : 99);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height);
      c.setTransform(g.d, 0, 0, g.d, tela.width / 2, tela.height / 2); c.lineCap = c.lineJoin = 'round';
      // O que é próprio de cada desenho sai e entra; os fios se formam quando os pontos chegam.
      if (viaja) A.linhas(c, P, t, gMae(), 1 - suave(s / .9));
      B.linhas(c, Q, t, filha ? g : gMae(), viaja ? suave((s - VIAGEM * .75) / 1.1) : 1);
      if (filha) for (const fio of B.fios) for (let q = 0; q < trechosDe(fio); q++) {
        const n = fio.lugares.length, forca = .75 * suave((Math.min(KQ[fio.lugares[q]], KQ[fio.lugares[(q + 1) % n]]) - .35) / .65); if (forca < .01) continue;
        const p = pontas(fio, Q, q); risco(c, g, forca, 1.35); c.beginPath(); c.moveTo(...p[1]); ligaCurva(c, ...p, fio.dobra(q)); c.stroke();
      }
      for (let k = 0; k < N; k++) {
        const l = lugar(k), b = mistura(A.brilho(k, t), B.brilho(l, t), K[k]), [x, y] = P[k], proprio = (B.raio && B.raio(l, g)) || 0, vazado = TIPOS[k] === ALGARISMO;
        if (usa) { const u = usa === 3 ? mistura(A.letra(k, t), B.letra(l, t), K[k]) : 1; if (u > .01) { letra(k, x, y, u, b, proprio, K[k]); continue; } }
        const base = TAMANHOS[k] * g.z, r = mistura(base, proprio || base, K[k]) * (1 + b * .35);
        c.fillStyle = c.strokeStyle = cor.eixos[eixoDe(k)]; c.lineWidth = 1.8 * g.z; c.beginPath(); c.arc(x, y, r, 0, TAU);
        // O fundo do ponto esconde as linhas que passam por baixo.
        if (cor.fundo) { const f = c.fillStyle; c.fillStyle = cor.fundo; c.globalAlpha = 1; c.fill(); c.fillStyle = f; }
        else { c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; c.fill(); c.globalCompositeOperation = 'source-over'; }
        if (vazado) c.stroke(); else c.fill();
        if (TIPOS[k] >= MAIS) { // o sinal é recortado no ponto
          const e = r * .56; if (cor.fundo) c.strokeStyle = cor.fundo; else c.globalCompositeOperation = 'destination-out';
          c.lineWidth = r * .3; if (TIPOS[k] === MAIS) { traco(c, [[x - e, y], [x + e, y]]); traco(c, [[x, y - e], [x, y + e]]); } else traco(c, [[x - e * .5, y + e], [x + e * .5, y - e]]);
          c.globalCompositeOperation = 'source-over';
        }
      }
      c.globalAlpha = 1;
      if (usa && B.preenche) { c.globalCompositeOperation = 'destination-over'; B.preenche(c, Q, t, g, viaja ? suave((s - VIAGEM * .75) / 1.1) : 1); c.globalCompositeOperation = 'source-over'; }
    }
    function passo(ms) {
      quadro = 0; if (!visivel || pausado) return;
      const dt = Math.min(.05, (ms - antesT) / 1000 || 0); antesT = ms; t += dt;
      if (parte > 0 && (parte -= dt) <= 0) { combina(); atual = cena; mudou = t; viaja = true; }
      if (viaja && t - mudou > VIAGEM + ESPERA + 1) { viaja = false; antes = atual; if (mala) { mala = desvio = null; ['--sobra-x', '--sobra-y'].forEach((v) => espaco.style.removeProperty(v)); } }
      desenha(); quadro = requestAnimationFrame(passo);
    }
    function anda() { if (!quadro && visivel && !pausado) { antesT = performance.now(); quadro = requestAnimationFrame(passo); } }
    const zoom = () => limita(g.m / 520, .62, 1.12);
    function mede() {
      // O desenho segue o espaço da arte; a tela sobra em volta para os pontos chegarem de fora dele.
      const r = espaco.getBoundingClientRect(), f = tela.getBoundingClientRect(); if (!r.width || !r.height) return;
      g.d = Math.min(devicePixelRatio || 1, 2); g.w = r.width; g.h = r.height; g.m = Math.min(r.width, r.height * 1.15);
      g.z = zoom();
      tela.width = Math.round(f.width * g.d); tela.height = Math.round(f.height * g.d); desenha();
    }
    const ve = () => { visivel = !!mala || razao > (parte > 0 ? .5 : 0); anda(); };
    new ResizeObserver(mede).observe(tela);
    new IntersectionObserver((e) => { razao = e[e.length - 1].intersectionRatio; ve(); }, { threshold: [0, .05, .5] }).observe(espaco);
    document.addEventListener('tema', () => { g.cor = paleta(); desenha(); });
    document.addEventListener('caracteres', desenha);

    // A página inicial guarda onde os pontos estavam na tela; a página do eixo começa exatamente dali.
    function guardaMae() {
      if (!ultimos || pausado) return; const r = tela.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      try { sessionStorage.setItem('arte-mae', JSON.stringify({ quando: Date.now(), t, w: g.w, h: g.h, m: g.m, z: g.z, pontos: ultimos.map((p) => [Math.round(p[0] + x), Math.round(p[1] + y)]) })); } catch { /* sem armazenamento */ }
    }
    function recebe() {
      if (!mala || !g.w) return;
      // Refeito a cada quadro até a partida, porque a página ainda pode se ajustar enquanto carrega.
      const r = espaco.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + scrollY + r.height / 2, antesG = gMae();
      desvio = mala.pontos.map((p, k) => { const m = mae.pos(k, mala.t, antesG); return [p[0] - x - m[0], p[1] - y - m[1]]; });
      // A tela cresce até alcançar todos os pontos e volta ao tamanho normal no fim do caminho.
      const longe = (i, c, meio) => Math.ceil(Math.max(60, ...mala.pontos.map((p) => Math.abs(p[i] - c) - meio + 40)));
      espaco.style.setProperty('--sobra-x', longe(0, x, r.width / 2) + 'px'); espaco.style.setProperty('--sobra-y', Math.max(170, longe(1, y, r.height / 2)) + 'px');
      // O texto que está no caminho dos pontos espera; o restante aparece logo.
      const X = mala.pontos.map((p) => p[0]), Y = mala.pontos.map((p) => p[1]), caixa = [Math.min(...X, r.left), Math.min(...Y, r.top + scrollY), Math.max(...X, r.right), Math.max(...Y, r.bottom + scrollY)];
      textos = textos.filter((e) => { const q = e.getBoundingClientRect(), fica = q.right > caixa[0] - 10 && q.left < caixa[2] + 10 && q.bottom + scrollY > caixa[1] - 10 && q.top + scrollY < caixa[3] + 10; if (!fica) mostraTexto(e); return fica; });
    }
    // Cada texto aparece quando nenhum ponto ou fio passa mais por ele.
    const mostraTexto = (e) => e.classList.add('ja-aparece');
    function revela(P, Q, s) {
      if (s < .5) return; const f = tela.getBoundingClientRect(), x = f.left + f.width / 2, y = f.top + f.height / 2;
      textos = textos.filter((e) => {
        const q = e.getBoundingClientRect(), dentro = (px, py) => px > q.left - x - 14 && px < q.right - x + 14 && py > q.top - y - 14 && py < q.bottom - y + 14;
        const passa = (p, b) => [0, .25, .5, .75].some((u) => dentro(mistura(p[0], b[0], u), mistura(p[1], b[1], u)));
        const tocado = s < 90 && (P.some((p) => dentro(...p)) || (CENAS[atual].fios || []).some((fio) => fio.lugares.some((l, q) => passa(Q[l], Q[fio.lugares[(q + 1) % fio.lugares.length]]))));
        if (!tocado) mostraTexto(e); return tocado;
      });
    }

    const api = {
      guardaMae,
      // Ao abrir a página de um eixo, os pontos saem do desenho da mãe e formam o da filha.
      chega() {
        if (pausado) { document.documentElement.classList.remove('mae-chega'); return; }
        antes = atual = 'inicial'; parte = 1.1;
        try {
          const m = JSON.parse(sessionStorage.getItem('arte-mae')); sessionStorage.removeItem('arte-mae');
          if (m && Date.now() - m.quando < 8000 && m.pontos.length === N) { t = m.t; mala = m; parte = .7; textos = [...document.querySelectorAll('.concept-copy h1, .concept-copy p, .concept-perspective')]; ve(); }
        } catch { /* sem armazenamento */ }
        if (!mala) document.documentElement.classList.remove('mae-chega');
      },
      pausa(v) { pausado = v; if (v) { parte = -1; textos.forEach(mostraTexto); textos = []; mala = desvio = null; ['--sobra-x', '--sobra-y'].forEach((n) => espaco.style.removeProperty(n)); antes = atual = cena; viaja = false; desenha(); } else anda(); }
    };
    return api;
  }

  /* ---------- Ligação com as páginas ---------- */
  const EN = document.documentElement.lang.toLowerCase().startsWith('en');
  const TEXTO = EN ? { pausa: 'Pause animation', segue: 'Resume animation' } : { pausa: 'Pausar movimento', segue: 'Retomar movimento' };
  const guarda = {
    le() { try { return sessionStorage.getItem('arte-pausada'); } catch { return null; } },
    grava(v) { try { sessionStorage.setItem('arte-pausada', v ? 'sim' : 'nao'); } catch { /* sem armazenamento */ } }
  };

  document.querySelectorAll('canvas[data-arte]').forEach((tela) => {
    const cena = tela.dataset.arte, arte = Sistema(tela, { cena, tom: cena === 'inicial' ? 'claro' : 'escuro' });
    let pausado = guarda.le() ? guarda.le() === 'sim' : menosMovimento.matches;

    const botao = document.createElement('button');
    botao.type = 'button'; botao.className = 'arte-pausa';
    botao.innerHTML = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10"/><path class="arte-pausa__pausar" d="M8.7 7.6v6.8M13.3 7.6v6.8"/><path class="arte-pausa__seguir" d="M9 7.4l5.4 3.6L9 14.6z"/></svg>';
    const mostra = () => {
      const t = pausado ? TEXTO.segue : TEXTO.pausa;
      botao.title = t; botao.setAttribute('aria-label', t); botao.classList.toggle('esta-pausado', pausado); arte.pausa(pausado);
    };
    botao.addEventListener('click', () => { pausado = !pausado; guarda.grava(pausado); mostra(); });
    menosMovimento.addEventListener('change', (e) => { pausado = e.matches; mostra(); });
    tela.after(botao); mostra();

    if (cena === 'inicial') addEventListener('pagehide', arte.guardaMae); else arte.chega();
  });

})();
