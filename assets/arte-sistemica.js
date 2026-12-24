/*
  Artes do site: uma arte mãe e três filhas, feitas com os mesmos 40 pontos.
    inicial               a mãe: pontos dispersos à deriva, que se ligam quando se aproximam
    design                os pontos formam uma folha em cinco dobraduras, da folha ao voo, que recomeça o processo
    tecnologia-digital    os pontos marcam rotas que se cruzam e se ligam, com sinais circulando
    educacao-linguistica  os pontos contornam cinco balões de fala, que conversam
  Nas filhas, os pontos formam cinco fios de oito. Na mãe, os oito de cada fio já são vizinhos.
  Uso: <canvas data-arte="inicial | design | tecnologia-digital | educacao-linguistica">
*/
(() => {
  const N = 40, FIOS = 5, POR_FIO = N / FIOS, TAU = Math.PI * 2;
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
    Em cada cena, um ponto é conhecido pela ordem k: k % 5 diz o fio; Math.floor(k / 5), a posição no fio.
    Cor, tamanho, miolo e transparência são do ponto e não mudam de um desenho a outro.
  */
  const fioDe = (k) => k % FIOS, casaDe = (k) => Math.floor(k / FIOS), GRANDE = N - FIOS;
  const eixoDe = (k) => resto(1 - k, 3), vazado = (k) => k % 4 === 0, veu = (k) => [1, .5, .85, .4, .7][k * 3 % 5];

  /*
    Velocidades: na mãe, no design e na educação linguística, os pontos andam em média 10 px por segundo;
    na tecnologia digital e na educação linguística, os sinais andam a cerca de 120 px por segundo.
    Ao mexer em uma cena, vale medir de novo para manter o mesmo ritmo em todas.
  */

  /* ---------- Mãe: à deriva ---------- */
  // Lugares irregulares, com núcleos e vazios. Em cada fio, os pontos são vizinhos; o último é o maior.
  const LUGARES = [[-0.9,0.15],[0.02,-0.25],[0.18,-0.39],[0.29,0.9],[0.53,-0.83],[-0.67,-0.04],[-0.07,-0.15],[0.16,-0.18],[0.19,0.55],[0.41,-0.33],[-0.46,0.12],[-0.23,-0.14],[0.39,-0.03],[-0.07,0.64],[0.56,-0.04],[-0.32,0.18],[-0.02,0.04],[0.39,0.11],[-0.21,0.66],[0.63,0.08],[-0.27,0.34],[-0.22,0.08],[0.39,0.28],[-0.35,0.56],[0.91,0.13],[-0.44,0.34],[-0.36,-0.09],[0.63,0.32],[-0.1,0.43],[0.89,-0.1],[-0.56,0.48],[-0.38,-0.3],[0.57,0.46],[-0.02,0.28],[0.9,-0.38],[-0.59,0.64],[-0.51,-0.43],[0.71,0.65],[0.16,0.33],[0.65,-0.33]];
  const TAMANHOS = LUGARES.map((_, k) => (k >= GRANDE ? [12.5, 10, 13.5, 11, 9.5][k - GRANDE] : 2.4 + 4.6 * acaso(k + 50) ** 1.4));
  const abre = (x) => Math.sign(x) * Math.abs(x) ** .72 * .93; // espalha a nuvem pelo espaço
  const ABERTO = (q) => (q < POR_FIO - 1 ? .62 : 0), FECHADO = () => .66;
  const vaga = (k, t, n) => { const f = acaso(k + 90) * TAU, v = .21 + acaso(k + 130) * .21; return n ? Math.cos(t * v * .87 + f * 2) + .5 * Math.sin(t * v * 1.6 + f * 5) : Math.sin(t * v + f) + .5 * Math.sin(t * v * 1.9 + f * 3); };
  const arqueado = (A, B, arco) => { const M = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * arco, (A[1] + B[1]) / 2 + (B[0] - A[0]) * arco]; return (q) => [0, 1].map((e) => (1 - q) ** 2 * A[e] + 2 * q * (1 - q) * M[e] + q * q * B[e]); };
  const arco = (i, j) => (acaso(i * 41 + j) - .5) * .6;
  function ligacao(c, em, z, h) { traco(c, Array.from({ length: 13 }, (_, q) => em(mistura(z, h, q / 12)))); }
  const ALCANCE = .205;
  const mae = {
    dobra: () => 1, fio: () => 0,
    pos(k, t, g) {
      const a = k >= GRANDE ? .077 : .11;
      return [(abre(LUGARES[k][0]) + a * vaga(k, t, 0)) * g.w * .45, (abre(LUGARES[k][1]) + a * vaga(k, t, 1)) * g.h * .45];
    },
    // Quem se aproxima se liga; quem se afasta se solta.
    linhas(c, P, t, g, a) {
      const L = ALCANCE * g.m;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d > L) continue;
        c.strokeStyle = (i + j) % 3 ? `rgb(${g.cor.linha})` : g.cor.eixos[eixoDe(i)]; c.globalAlpha = a * .5 * suave((1 - d / L) * 1.7); c.lineWidth = ((i + j) % 5 ? .9 : 1.5) * g.z;
        c.setLineDash((i + j) % 4 ? [] : [2, 5]); ligacao(c, arqueado(P[i], P[j], arco(i, j) + Math.sin(t * .45 + i) * .06), 0, 1);
      }
      c.setLineDash([]); c.globalAlpha = 1;
    },
    brilho: (k, t) => sino((resto(t * .75 + acaso(k + 300) * 9, 9) - 1) / .5) * .5
  };

  /* ---------- Design: processo ---------- */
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
  const noContorno = (v, q) => { // oito pontos: os vértices e, entre eles, os que sobram
    const n = v.length; for (let i = 0; i < n; i++) { const m = Math.floor(POR_FIO / n) + (i < POR_FIO % n ? 1 : 0); if (q < m) return [0, 1].map((e) => mistura(v[i][e], v[(i + 1) % n][e], q / m)); q -= m; } return v[0];
  };
  const dobraduras = {
    fio: FECHADO, dobra: () => 0,
    pos(k, t, g) { const f = fioDe(k), p = noContorno(FOLHA[f], casaDe(k)); return papel(f, p[0], p[1], t, g); },
    linhas(c, P, t, g, a) {
      a **= 4; // só aparece quando os pontos já chegaram
      for (let f = 0; f < FIOS; f++) {
        const v = ativa(f, t), m = (f + 1) % FIOS;
        c.fillStyle = `rgba(${g.cor.linha},${a * (.05 + v * .17)})`; c.beginPath(); FOLHA[f].forEach((p, i) => { const z = papel(f, p[0], p[1], t, g); if (i) c.lineTo(...z); else c.moveTo(...z); }); c.closePath(); c.fill();
        for (const [x, y, X, Y, plano] of VINCOS[f]) { c.setLineDash(plano ? [4, 5] : []); risco(c, g, a * (plano ? .4 : .55) * (1 + v * .6), 1.1); traco(c, [papel(f, x, y, t, g), papel(f, X, Y, t, g)]); }
        // o caminho de uma etapa à outra; do voo, o processo volta à folha
        const A = centro(f, t, g), B = centro(m, t, g), dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), R = (n) => Math.min(g.w * .138, g.h * .188) * ONDE[n][2] * 1.02, de = R(f) / d, ate = 1 - R(m) / d; if (ate - de < .04) continue;
        const em = (u) => [A[0] + dx * u + dy / d * Math.sin(u * Math.PI) * d * .1, A[1] + dy * u - dx / d * Math.sin(u * Math.PI) * d * .1], fim = em(ate), antes = em(ate - .03), z = Math.atan2(fim[1] - antes[1], fim[0] - antes[0]), l = 6 * g.z;
        c.setLineDash([1.5, 5]); risco(c, g, a * (.55 + .4 * v), 1.3); traco(c, Array.from({ length: 21 }, (_, i) => em(mistura(de, ate, i / 20)))); c.setLineDash([]);
        traco(c, [-2.6, 0, 2.6].map((o) => (o ? [fim[0] + Math.cos(z + o) * l, fim[1] + Math.sin(z + o) * l] : fim)));
      }
    },
    brilho: (k, t) => ativa(fioDe(k), t) * .35
  };

  /* ---------- Tecnologia digital: circular ---------- */
  // Cinco rotas de comprimentos e direções diferentes, só com retas e ângulos de 45 graus.
  const ROTAS = [
    [[0, 3], [2, 3], [3, 2], [5, 2], [6, 1], [8, 1], [9, 2], [11, 2]],
    [[1, 0], [2.5, 0], [4, 1.5], [4, 3], [5, 4], [6.5, 4], [7.5, 5], [9, 5]],
    [[0, 6], [1.5, 6], [2.5, 7], [4.5, 7], [5.5, 6], [7.5, 6], [8.5, 7], [11, 7]],
    [[12, 4], [10.5, 4], [9.5, 3], [8, 3], [6.5, 3], [5, 4.5], [3.7, 4.5], [2.2, 4.5]],
    [[3.5, 8], [5, 8], [6.5, 6.5], [6.5, 5.2], [8.2, 3.5], [8.2, 2], [9.7, .5], [11.3, .5]]
  ];
  // Ligações que abrem e fecham entre pontos próximos de rotas diferentes.
  const PONTES = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const A = ROTAS[fioDe(i)][casaDe(i)], B = ROTAS[fioDe(j)][casaDe(j)];
    if (fioDe(i) !== fioDe(j) && Math.hypot(A[0] - B[0], A[1] - B[1]) < 1.55) PONTES.push([i, j]);
  }
  const corrida = (f, t) => resto(t * 1.45 + f * 4.1, POR_FIO + 2.5); // onde está o sinal de cada fio
  const canais = {
    fio: ABERTO,
    dobra: () => 0,
    pos(k, t, g) {
      const e = Math.min(g.w * .9 / 12, g.h * .84 / 8), p = ROTAS[fioDe(k)][casaDe(k)];
      return [(p[0] - 6) * e, (p[1] - 4) * e];
    },
    linhas(c, P, t, g, a) {
      PONTES.forEach(([i, j], n) => {
        const A = P[i], B = P[j], h = suave(Math.sin(t * .65 + n * 1.9) * 1.6 + .5); if (h < .01) return;
        c.setLineDash([1.5, 5]); risco(c, g, a * .7, 1.2); traco(c, [A, [mistura(A[0], B[0], h), mistura(A[1], B[1], h)]]); c.setLineDash([]);
      });
      for (let f = 0; f < FIOS; f++) for (const volta of [0, 5.2]) {
        const s = resto(corrida(f, t) + volta, POR_FIO + 2.5), fim = POR_FIO - 1, forca = suave(s / .4) * (1 - suave((s - fim) / .9)); if (forca < .01) continue;
        const em = (x) => { x = limita(x, 0, fim); const q = Math.min(fim - 1, Math.floor(x)), A = P[q * FIOS + f], B = P[q * FIOS + FIOS + f]; return [mistura(A[0], B[0], x - q), mistura(A[1], B[1], x - q)]; };
        for (let q = 0; q < 9; q++) { risco(c, g, a * forca * (1 - q / 9), 3 - q * .15); traco(c, [em(s - q * .07), em(s - (q + 1) * .07)]); }
        const p = em(s); c.fillStyle = `rgba(${g.cor.linha},${a * forca})`; c.beginPath(); c.arc(p[0], p[1], 3.2 * g.z, 0, TAU); c.fill();
      }
    },
    brilho(k, t) {
      let b = 0; for (const volta of [0, 5.2]) b = Math.max(b, 1 - Math.abs(resto(corrida(fioDe(k), t) + volta, POR_FIO + 2.5) - casaDe(k)) / .7);
      return limita(b);
    }
  };

  /* ---------- Educação linguística: conversar ---------- */
  const ORDEM = [0, 3, 1, 4, 2]; // quem fala depois de quem
  const FALA = 3.2, vezDe = (f, t) => resto(t / FALA - ORDEM.indexOf(f), FIOS); // 0 a 1: falando; 4 a 5: ouvindo
  const doFio = (P, f) => Array.from({ length: POR_FIO }, (_, q) => P[q * FIOS + f]);
  // Balões: cinco falas; quem fala preenche o seu balão, e outro responde.
  const BALOES = [[-.5, -.5, .43, .29, 1], [.52, -.56, .36, .23, -1], [.56, .2, .4, .25, -1], [-.02, .02, .0, 0, 1], [-.56, .34, .37, .23, 1]];
  BALOES[3] = [-.02, .74, .27, .16, -1];
  const CONTORNO = [[-.3, .84], [.62, .8], [1, .12], [.76, -.74], [-.08, -.94], [-.86, -.66], [-1, .2], [-.86, 1.42]];
  const fala = (f, t) => { const s = vezDe(f, t); return s < 1.7 ? suave(s / .3) * (1 - suave((s - 1.1) / .6)) : 0; };
  const RONDA = .9; // com este balanço, os balões têm a mesma velocidade média das outras artes
  const baloes = {
    fio: FECHADO, dobra: (f, q) => (q >= 6 ? .15 : 1),
    pos(k, t, g) {
      const f = fioDe(k), [x, y, w, h, lado] = BALOES[f], p = CONTORNO[casaDe(k)], e = 1 + fala(f, t) * .09;
      return [(x + p[0] * w * lado * e) * g.w * .47 + vaga(k + f, t, 0) * g.m * .006 + Math.sin(t * RONDA + f * 2) * g.m * .019, (y + p[1] * h * e) * g.h * .46 + vaga(k + f, t, 1) * g.m * .006 + Math.cos(t * RONDA * .86 + f) * g.m * .019];
    },
    linhas(c, P, t, g, a) {
      for (let f = 0; f < FIOS; f++) {
        const p = doFio(P, f), v = fala(f, t), s = vezDe(f, t), x = Math.min(p[5][0], p[2][0]), X = Math.max(p[5][0], p[2][0]), y = p[4][1], Y = (p[0][1] + p[1][1]) / 2, n = Y - y > 74 * g.z ? 3 : 2;
        if (v > .01) { c.fillStyle = g.cor.eixos[eixoDe(GRANDE + f)]; c.globalAlpha = a * v * .16; c.beginPath(); c.moveTo(...p[0]); for (let q = 0; q < POR_FIO; q++) ligaCurva(c, p[resto(q - 1, 8)], p[q], p[(q + 1) % 8], p[(q + 2) % 8], q >= 6 ? .15 : 1); c.fill(); c.globalAlpha = 1; }
        for (let i = 0; i < n; i++) { // a fala, escrita aos poucos
          const de = x + (X - x) * .2, L = (X - x) * [.6, .5, .34][i], yy = y + (Y - y) * (i + 1.1) / (n + 1.1), feito = s < 1.7 ? suave((s - .1 - i * .28) / .34) : 1, forca = s < 1.7 ? .95 : .4;
          if (feito < .02) continue; risco(c, g, a * forca, 1.7); c.beginPath(); for (let q = 0; q <= 24 * feito; q++) { const u = q / 24; c.lineTo(de + L * u, yy + Math.sin(u * 15 + f * 2 + i) * 2.6 * g.z * Math.sin(u * Math.PI)); } c.stroke();
        }
      }
    },
    brilho: (k, t) => (casaDe(k) === POR_FIO - 1 ? sino((vezDe(fioDe(k), t) - .15) / .3) : fala(fioDe(k), t) * .25)
  };

  /* ---------- Opções: tecnologia digital ---------- */
  // Uma ponte entre duas pessoas: as mensagens passam por ela nos dois sentidos.
  const agua = (x, n, t) => .82 + n * .09 + Math.sin(x * 7 + n * 1.9 - t * 1.2) * .04 + Math.sin(x * 3.1 - t * .5 + n) * .025;
  const TRAVESSIA = .26, mensagem = (n, t) => resto(t * TRAVESSIA + n * .8, 1.6); // 0 a 1: atravessa; depois, é lida na outra margem
  const lida = (lado, t) => { const u = mensagem(lado, t); return suave((u - .95) / .08) * (1 - suave((u - 1.4) / .18)); };
  const naAgua = (q, t) => { const x = mistura(-.8, .7, q / 7); return [x, agua(x, 0, t)]; };
  const noChao = (chao) => (q, t) => { const x = [-1.06, -.7, -.42, -.12, .16, .48, .74, 1.06][q]; return [x, chao(x, t)]; };
  function ponte({ fios, traca, chao, linhas, desenho, alto = .02 }) {
    const no = (x, y, t, g) => [(x + Math.sin(t * .95) * .036) * g.w * .455, (y + alto + Math.cos(t * .84) * .036) * g.h * .47];
    return {
      fio: (q, f) => (linhas.includes(f) ? .75 * (q < POR_FIO - 1) : traca.includes(f) ? .75 : 0), dobra: (f) => (linhas.includes(f) ? 1 : 0),
      pos(k, t, g) { const p = fios[fioDe(k)](casaDe(k), t); return no(p[0], p[1], t, g); },
      linhas(c, P, t, g, a) {
        a **= 4; const onde = (x, y) => no(x, y, t, g), L = (...ps) => traco(c, ps.map((p) => onde(...p)));
        const em = (de, ate, y, n = 60) => traco(c, Array.from({ length: n + 1 }, (_, i) => { const x = mistura(de, ate, i / n); return onde(x, y(x)); }));
        desenho({ L, em, t, r: (forca, l) => risco(c, g, a * forca, l) });
        for (const n of [1, 2]) { risco(c, g, a * [0, .4, .22][n], 1.1); em(-.62 + n * .1, .66 - n * .16, (x) => agua(x, n, t)); }
        for (const lado of [0, 1]) {
          const s = lado ? 1 : -1, v = lida(lado, t), x = s * .95, e = Math.min(g.w, g.h * 1.2) * .034, p = onde(x, chao(x, t)), cor = g.cor.eixos[lado ? 1 : 2];
          risco(c, g, a * (.7 + v * .3), 1.5); c.beginPath(); c.arc(p[0], p[1] - e * 3.1, e * .72, 0, TAU); c.stroke(); // quem está na margem
          c.beginPath(); c.moveTo(p[0] - e, p[1] - e * .15); c.lineTo(p[0] - e, p[1] - e); c.arc(p[0], p[1] - e, e, Math.PI, TAU); c.lineTo(p[0] + e, p[1] - e * .15); c.stroke();
          if (v > .01) { // a mensagem lida abre um balão
            const w = e * 2.5, h = e * 1.7, X = p[0] - s * e * .9 - w / 2, Y = p[1] - e * 6.6; c.globalAlpha = v * a; c.fillStyle = cor; c.beginPath(); c.roundRect(X, Y, w, h, e * .5); c.fill(); c.beginPath(); c.moveTo(p[0] - s * e * .5 - e * .4, Y + h - 1); c.lineTo(p[0] - s * e * .5 + e * .4, Y + h - 1); c.lineTo(p[0] - s * e * .1, Y + h + e * .7); c.fill(); c.globalAlpha = 1;
          }
          const u = mensagem(lado, t); if (u > 1.05) continue; const vai = (q) => { const X = mistura(-s * .9, s * .9, limita(q)); return onde(X, chao(X, t) - .025); };
          c.strokeStyle = c.fillStyle = cor; for (let q = 0; q < 9; q++) { c.globalAlpha = a * (1 - q / 9); c.lineWidth = (3.4 - q * .2) * g.z; traco(c, [vai(u - q * .011), vai(u - (q + 1) * .011)]); }
          c.globalAlpha = a * (1 - suave((u - .98) / .06)); const z = vai(u); c.beginPath(); c.arc(z[0], z[1], 4.4 * g.z, 0, TAU); c.fill(); c.globalAlpha = 1;
        }
      },
      brilho(k, t) { const x = fios[fioDe(k)](casaDe(k), t), y = chao(x[0], t); if (Math.abs(x[1] - y) > .05) return 0; return .7 * Math.max(...[0, 1].map((n) => sino((x[0] - (n ? 1 : -1) * mistura(-.9, .9, mensagem(n, t))) / .07))); }
    };
  }

  // Estaiada: um mastro inclinado sustenta o caminho com dois leques de cabos.
  const chaoReto = (x, t) => .3 - .05 * (1 - x * x) + Math.sin(t * .9 + x * 2.6) * .022;
  const mastro = (u, lado = 0) => [mistura(-.1, -.36, u) + lado * mistura(.055, .012, u), mistura(.7, -.94, u)];
  const estai = (lado, q, t) => { const x = lado ? mistura(.1, .84, q / 7) : mistura(-.38, -.84, q / 7), a = mastro(mistura(.52, .97, q / 7)); return [a, [x, chaoReto(x, t)]]; };
  const noEstai = (lado) => (q, t) => { const [A, B] = estai(lado, q, t), u = [.62, .4, .7, .5, .28, .6, .42, .74][lado ? q : 7 - q]; return [mistura(A[0], B[0], u), mistura(A[1], B[1], u)]; };
  const estaiada = ponte({
    chao: chaoReto, linhas: [1, 4], traca: [0],
    fios: [(q) => mastro([1, .72, .36, 0, 0, .3, .66, 1][q], q < 4 ? 1 : -1), noChao(chaoReto), noEstai(1), noEstai(0), naAgua],
    desenho({ L, em, t, r }) {
      for (const lado of [0, 1]) for (let q = 0; q < POR_FIO; q++) { r(.55, 1.1); L(...estai(lado, q, t)); }
      r(.5, 1.2); em(-1.06, 1.06, (x) => chaoReto(x, t) + .045);
    }
  });

  // Arcos: uma ponte antiga, de cinco vãos diferentes, com um caminho que sobe e desce.
  const VAOS = [-.86, -.6, -.26, .24, .58, .84], chaoCurvo = (x, t) => .2 - .5 * (1 - Math.min(1, x * x)) ** 1.5 + Math.sin(t * .9 + x * 2.6) * .012;
  const arco5 = (f, u) => { // u vai de um pé ao outro do vão
    const a = VAOS[f] + .025, b = VAOS[f + 1] - .025, m = (a + b) / 2, base = .42, alto = base - chaoCurvo(m, 0) - .13;
    if (u < .2) return [a, mistura(.72, base, u / .2)]; if (u > .8) return [b, mistura(base, .72, (u - .8) / .2)];
    const v = Math.PI * (1 - (u - .2) / .6); return [m + Math.cos(v) * (b - a) / 2, base - Math.sin(v) * alto];
  };
  const arcos = ponte({
    alto: -.12, chao: chaoCurvo, linhas: [], traca: [],
    fios: [0, 1, 2, 3, 4].map((f) => (q) => arco5(f, [0, .2, .33, .46, .58, .7, .8, 1][q])),
    desenho({ L, em, t, r }) {
      for (let f = 0; f < FIOS; f++) {
        r(.85, 1.5); L(...Array.from({ length: 61 }, (_, i) => arco5(f, i / 60)));
        const m = (VAOS[f] + VAOS[f + 1]) / 2; r(.4, 1); // as pedras em volta do arco
        for (let i = 0; i <= 10; i++) { const p = arco5(f, .2 + i * .06), x = p[0] - m, y = p[1] - .42, d = Math.hypot(x, y) || 1; L([p[0] + x / d * .012, p[1] + y / d * .015], [p[0] + x / d * .034, p[1] + y / d * .06]); }
      }
      r(.9, 1.7); em(-1.06, 1.06, (x) => chaoCurvo(x, t)); r(.5, 1.1); em(-1.06, 1.06, (x) => chaoCurvo(x, t) - .05 + .045 * Math.max(0, Math.abs(x) - .84) / .22);
      r(.6, 1.2); L([-.86, .72], [-.86, .24]); L([.84, .72], [.84, .25]);
      r(.3, 1); em(-.8, .78, (x) => agua(x, 0, t));
    }
  });

  // Onda: uma linha contínua passa por cima e por baixo do caminho e o sustenta em dois arcos.
  const chaoOnda = (x, t) => .3 - .06 * (1 - x * x) + Math.sin(t * .9 + x * 2.6) * .022;
  const curvaOnda = (x) => { const n = x < .3 ? 0 : 1, [a, b, alto] = [[-.84, .3, 1.12], [.3, .84, .6]][n], u = (x - a) / (b - a); return .52 - 4 * u * (1 - u) * alto * (n ? 1 : 1 + (u - .5) * -.16); };
  const NA_ONDA = [[-.84, -.74, -.62, -.46, -.28, -.08, .12, .3], [.35, .42, .5, .57, .64, .71, .78, .84]];
  const onda = ponte({
    chao: chaoOnda, linhas: [1, 4], traca: [],
    fios: [(q) => [NA_ONDA[0][q], curvaOnda(NA_ONDA[0][q])], noChao(chaoOnda), (q) => [NA_ONDA[1][q], curvaOnda(NA_ONDA[1][q])], (q, t) => { const x = [-.7, -.5, -.27, -.04, .14, .46, .57, .68][q]; return [x, mistura(curvaOnda(x), chaoOnda(x, t), [.5, .66, .36, .6, .4, .5, .3, .62][q])]; }, naAgua],
    desenho({ em, L, t, r }) {
      r(.95, 2.2); em(-.84, .3, curvaOnda, 90); em(.3, .84, curvaOnda, 60);
      for (const x of [-.7, -.6, -.5, -.385, -.27, -.155, -.04, .05, .14, .4, .46, .515, .57, .625, .68, .73]) { const y = chaoOnda(x, t); if (curvaOnda(x) > y - .03) continue; r(.5, 1.1); L([x, curvaOnda(x)], [x, y]); }
      r(.5, 1.2); em(-1.06, 1.06, (x) => chaoOnda(x, t) + .045);
      r(.7, 1.4); L([.285, .52], [.285, .72]); L([.315, .52], [.315, .72]); L([-.84, .52], [-.84, .68]); L([.84, .52], [.84, .68]);
    }
  });
  const OPCOES = { estaiada, arcos, onda }, NOMES = { estaiada: '1. Estaiada', arcos: '2. Arcos', onda: '3. Onda' };
  const escolhida = () => { let e = null; try { e = sessionStorage.getItem('opcao-tec'); } catch { /* sem armazenamento */ } return OPCOES[e] ? e : 'estaiada'; };

  const CENAS = { inicial: mae, design: dobraduras, 'tecnologia-digital': OPCOES[escolhida()], 'educacao-linguistica': baloes };

  /* ---------- Traço comum ---------- */
  function risco(c, g, a, l) { c.strokeStyle = `rgba(${g.cor.linha},${limita(a)})`; c.lineWidth = l * g.z; }
  function traco(c, ps) { c.beginPath(); c.moveTo(...ps[0]); for (let i = 1; i < ps.length; i++) c.lineTo(...ps[i]); c.stroke(); }
  // Um trecho entre b e d; com dobra 0 é reto, com dobra 1 é curvo.
  function ligaCurva(c, a, b, d, e, dobra) {
    const f = dobra / 6; c.bezierCurveTo(b[0] + (d[0] - a[0]) * f, b[1] + (d[1] - a[1]) * f, d[0] - (e[0] - b[0]) * f, d[1] - (e[1] - b[1]) * f, ...d);
  }

  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const VIAGEM = 2.1, ESPERA = .8; // quanto dura o caminho de cada ponto, e a diferença entre o primeiro e o último

  function Sistema(tela, { cena = 'inicial', tom = 'escuro' } = {}) {
    const c = tela.getContext('2d'), espaco = tela.parentElement, paleta = () => (tom !== 'claro' ? ESCURO : document.documentElement.dataset.tema === 'escuro' ? NOTURNO : CLARO);
    const g = { w: 0, h: 0, m: 0, z: 1, d: 1, cor: paleta(), eixo: [] };
    let atual = cena, antes = cena, t = 7.4, mudou = -99, antesT = 0, quadro = 0, visivel = false, pausado = menosMovimento.matches, parte = -1, viaja = false, ultimos = null, desvio = null, mala = null, textos = [], razao = 0;
    let ordem = Array.from({ length: N }, (_, k) => k); // o lugar de cada ponto no desenho da filha

    // A mãe que chega da página inicial mantém o tamanho e o lugar que tinha lá.
    const gMae = () => (mala ? { ...g, w: mala.w, h: mala.h, m: mala.m, z: mala.z } : g);
    const daMae = (k) => { const p = mae.pos(k, t, gMae()), d = desvio && desvio[k]; return d ? [p[0] + d[0], p[1] + d[1]] : p; };

    // Cada fio da mãe segue inteiro para o fio da filha que está mais perto dele.
    function combina() {
      const M = ordem.map((_, k) => daMae(k)), D = M.map((_, k) => CENAS[cena].pos(k, t + VIAGEM, g)); let melhor = Infinity, fios = null;
      const testa = (feitos, livres) => {
        if (livres.length) { livres.forEach((f) => testa([...feitos, f], livres.filter((x) => x !== f))); return; }
        const custo = M.reduce((s, m, k) => { const d = D[casaDe(k) * FIOS + feitos[fioDe(k)]]; return s + (m[0] - d[0]) ** 2 + (m[1] - d[1]) ** 2; }, 0);
        if (custo < melhor) { melhor = custo; fios = feitos; }
      };
      testa([], [0, 1, 2, 3, 4]); ordem = ordem.map((_, k) => casaDe(k) * FIOS + fios[fioDe(k)]);
    }

    function desenha() {
      if (!g.w) return;
      if (parte > 0) recebe();
      g.z = mala ? mistura(mala.z, zoom(), atual === 'inicial' ? 0 : viaja ? suave((t - mudou) / (VIAGEM + ESPERA)) : 1) : zoom();
      const A = CENAS[antes], B = CENAS[atual], s = t - mudou, cor = g.cor, filha = atual !== 'inicial';
      const K = ordem.map((_, k) => (viaja ? suave((s - k / N * ESPERA) / VIAGEM) : 1)), total = viaja ? suave(s / (VIAGEM + ESPERA)) : 1;
      const lugar = (k) => (filha ? ordem[k] : k);
      const P = K.map((q, k) => {
        const b = filha ? B.pos(ordem[k], t, g) : daMae(k); if (q >= 1) return b;
        const a = daMae(k); return [mistura(a[0], b[0], q), mistura(a[1], b[1], q)];
      });
      const Q = []; g.eixo = []; P.forEach((p, k) => { Q[lugar(k)] = p; g.eixo[lugar(k)] = eixoDe(k); });
      ultimos = P; if (textos.length) revela(P, atual === 'inicial' ? -1 : viaja ? s : 99);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height);
      c.setTransform(g.d, 0, 0, g.d, tela.width / 2, tela.height / 2); c.lineCap = c.lineJoin = 'round';
      // O que é próprio de cada desenho sai e entra; os cinco fios permanecem.
      if (viaja) A.linhas(c, P, t, gMae(), 1 - suave(s / .9));
      B.linhas(c, Q, t, filha ? g : gMae(), viaja ? suave((s - VIAGEM * .75) / 1.1) : 1);
      for (let f = 0; f < FIOS; f++) for (let q = 0; q < POR_FIO; q++) {
        const em = (n) => P[resto(n, POR_FIO) * FIOS + f], e = K[q * FIOS + f], F = filha ? fioDe(ordem[f]) : f, forca = mistura(A.fio(q, f), B.fio(q, F), e); if (forca < .01) continue;
        const volta = mistura(A.fio(POR_FIO - 1), B.fio(POR_FIO - 1), total) > .3, ultimo = POR_FIO - 1;
        const a = !volta && q === 0 ? em(0) : em(q - 1), z = !volta && q >= ultimo - 1 ? em(ultimo) : em(q + 2);
        risco(c, g, forca, 1.35); c.beginPath(); c.moveTo(...em(q)); ligaCurva(c, a, em(q), em(q + 1), z, mistura(A.dobra(f, q), B.dobra(F, q), total)); c.stroke();
      }
      for (let k = 0; k < N; k++) {
        const b = mistura(A.brilho(k, t, g), B.brilho(lugar(k), t, g), K[k]), [x, y] = P[k], r = TAMANHOS[k] * g.z * (1 + b * .3), forca = mistura(veu(k), 1, b);
        c.fillStyle = c.strokeStyle = cor.eixos[eixoDe(k)]; c.lineWidth = 1.6 * g.z; c.beginPath(); c.arc(x, y, r, 0, TAU);
        // O fundo do ponto esconde as linhas que passam por baixo.
        if (cor.fundo) { const f = c.fillStyle; c.fillStyle = cor.fundo; c.globalAlpha = 1; c.fill(); c.fillStyle = f; }
        else { c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; c.fill(); c.globalCompositeOperation = 'source-over'; }
        c.globalAlpha = forca * (vazado(k) ? b * .7 : 1); if (c.globalAlpha > .01) c.fill();
        if (vazado(k)) { c.globalAlpha = forca; c.stroke(); }
        c.lineWidth = g.z;
        if (k >= GRANDE) { c.globalAlpha = .2; c.beginPath(); c.arc(x, y, r * 1.7, 0, TAU); c.stroke(); }
        if (b > .03) { c.globalAlpha = b * .5; c.beginPath(); c.arc(x, y, r + (3 + b * 5) * g.z, 0, TAU); c.stroke(); }
      }
      c.globalAlpha = 1;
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
    function revela(P, s) {
      if (s < .5) return; const f = tela.getBoundingClientRect(), x = f.left + f.width / 2, y = f.top + f.height / 2;
      textos = textos.filter((e) => {
        const q = e.getBoundingClientRect(), dentro = (px, py) => px > q.left - x - 14 && px < q.right - x + 14 && py > q.top - y - 14 && py < q.bottom - y + 14;
        const tocado = s < 90 && P.some((p, k) => { const b = P[k + FIOS] || p; return [0, .25, .5, .75].some((u) => dentro(mistura(p[0], b[0], u), mistura(p[1], b[1], u))); });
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


  /* ---------- Seletor, só nesta prévia ---------- */
  if (document.querySelector('canvas[data-arte=tecnologia-digital]')) {
    const nav = document.createElement('nav'); nav.className = 'opcoes-mae'; nav.setAttribute('aria-label', 'Opções de arte');
    nav.innerHTML = Object.keys(OPCOES).map((k) => `<button type="button" data-k="${k}" aria-pressed="${k === escolhida()}">${NOMES[k]}</button>`).join('');
    nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { sessionStorage.setItem('opcao-tec', b.dataset.k); location.reload(); } }); document.body.append(nav);
  }
})();
