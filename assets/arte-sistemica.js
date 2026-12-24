/*
  Artes do site: uma arte mãe e três filhas, feitas com os mesmos 40 pontos.
    inicial               a mãe: pontos dispersos à deriva, que se ligam quando se aproximam
    design                os pontos se alinham em ondas irregulares, que cada escolha reorganiza
    tecnologia-digital    os pontos marcam rotas que se cruzam e se ligam, com sinais circulando
    educacao-linguistica  os pontos se reúnem em torno de cinco vozes, que conversam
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

  /* ---------- Design: reorganizar ---------- */
  const PASSO = 4.2;
  const mudanca = (e) => {
    const ang = acaso(e + 400) * TAU, f = .12 + acaso(e + 500) * .04;
    return { casa: 1 + Math.floor(acaso(e + 200) * 6), fio: Math.floor(acaso(e + 300) * 5), x: Math.cos(ang) * f, y: Math.sin(ang) * f };
  };
  const FIOS_DA_ONDA = [[-.86, .8, -.98, .3], [-1, .97, -.62, 0], [-.7, 1, -.02, .55], [-.98, .72, .36, .15], [-.8, .94, .98, .7]]; // início, fim, altura e ritmo
  const ondas = {
    fio: ABERTO,
    dobra: () => 1,
    pos(k, t, g) {
      // Cada fio tem comprimento, distância e ritmo próprios.
      const [de, ate, v, onda] = FIOS_DA_ONDA[fioDe(k)], q = casaDe(k), solto = q % (POR_FIO - 1) ? (acaso(k + 610) - .5) * .7 : 0;
      const u = mistura(de, ate, (q + solto) / (POR_FIO - 1));
      let x = u * g.w * .42 + Math.sin(v * 2.1 + t * .15) * g.w * .025;
      let y = v * g.h * .29 + Math.sin(u * (2.5 + onda * .5) + v * .9 + onda + t * .21) * g.h * (.07 + onda * .03) - u * g.h * .06 + vaga(k, t, 1) * g.h * .008;
      const n = Math.floor(t / PASSO);
      for (let e = n; e > n - 3; e--) {
        const o = mudanca(e), d = Math.hypot(casaDe(k) - o.casa, fioDe(k) - o.fio), s = t - e * PASSO - d * .32; // chega depois a quem está mais longe
        const f = suave(s / 2) * (1 - suave((s - 5.6) / 5)) * Math.exp(-d * d / 2.6) * g.m;
        x += o.x * f; y += o.y * f;
      }
      if (g.puxa) {
        const f = sino(Math.hypot(x - g.puxa[0], y - g.puxa[1]) / (g.m * .2)) * .45 * g.puxa[2];
        x += (g.puxa[0] - x) * f; y += (g.puxa[1] - y) * f;
      }
      const b = g.w * .42, f = g.w * .055; // perto da borda, o deslocamento perde força
      if (Math.abs(x) > b) x = Math.sign(x) * (b + f * Math.tanh((Math.abs(x) - b) / f));
      return [x, y];
    },
    linhas(c, P, t, g, a) {
      const fio = (f) => Array.from({ length: POR_FIO }, (_, q) => P[q * FIOS + f]);
      for (let f = 0; f < FIOS - 1; f++) for (const q of [.33, .66]) {
        const A = fio(f), B = fio(f + 1); risco(c, g, a * .26, .8);
        curva(c, A.map((p, n) => [mistura(p[0], B[n][0], q), mistura(p[1], B[n][1], q)]));
      }
      // Entre um fio e outro, só alguns pontos se ligam.
      c.setLineDash([1.5, 5]);
      for (let k = 0; k < N - 1; k++) {
        if (fioDe(k) === FIOS - 1 || acaso(k + 720) > .75) continue;
        const d = Math.hypot(P[k][0] - P[k + 1][0], P[k][1] - P[k + 1][1]) / g.m; if (d > .24) continue;
        risco(c, g, a * .6 * suave((.24 - d) * 14), 1.1); traco(c, [P[k], P[k + 1]]);
      }
      c.setLineDash([]);
    },
    brilho(k, t) {
      let b = 0; const n = Math.floor(t / PASSO);
      for (let e = n; e > n - 2; e--) {
        const o = mudanca(e), d = Math.hypot(casaDe(k) - o.casa, fioDe(k) - o.fio);
        b = Math.max(b, sino((t - e * PASSO - .7 - d * .5) / .7) * Math.exp(-d * d / 5));
      }
      return b;
    }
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
  const VOZES = [[-.56, -.4], [.36, -.68], [.74, .1], [.12, .56], [-.66, .64]], PORTE = [1.28, .82, 1.02, .92, .68], ORDEM = [0, 3, 1, 4, 2];
  const lugarDaVoz = (f, t, g) => [VOZES[f][0] * (g.w * .5 - g.m * .06) + Math.sin(t * .3 + f * 2) * g.m * .012,
                                    VOZES[f][1] * (g.h * .5 - g.m * .06) + Math.cos(t * .27 + f) * g.m * .012];
  // A fala viaja de uma voz a outra; a resposta começa quando ela chega.
  const FALA = 3.2, vezDe = (f, t) => resto(t / FALA - ORDEM.indexOf(f), FIOS); // 0 a 1: falando; 4 a 5: ouvindo
  const conversa = {
    fio: ABERTO,
    dobra: () => 1,
    pos(k, t, g) {
      const f = fioDe(k), q = casaDe(k), c = lugarDaVoz(f, t, g); if (q === POR_FIO - 1) return c;
      // Da ponta ao centro, o fio se enrola em torno da voz e se abre quando ela fala.
      const s = vezDe(f, t), abre = s < 1.6 ? suave(s / .35) * (1 - suave((s - .7) / .9)) : 0;
      const r = (.055 + (POR_FIO - 2 - q) * .0215) * PORTE[f] * (1 + abre * .2 + (acaso(k + 810) - .5) * .34) * g.m, a = f * 1.3 + (POR_FIO - 2 - q) * (.8 + PORTE[f] * .16) + (acaso(k + 850) - .5) * .5 + t * (f % 2 ? .14 : -.14);
      return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    },
    linhas(c, P, t, g, a) {
      ORDEM.forEach((f, n) => {
        const m = ORDEM[(n + 1) % FIOS], A = P[N - FIOS + f], B = P[N - FIOS + m], dx = B[0] - A[0], dy = B[1] - A[1], M = [(A[0] + B[0]) / 2 - dy * .16, (A[1] + B[1]) / 2 + dx * .16];
        const em = (q) => [0, 1].map((e) => (1 - q) ** 2 * A[e] + 2 * q * (1 - q) * M[e] + q * q * B[e]);
        c.setLineDash([1.5, 5]); risco(c, g, a * .55, 1.1); traco(c, Array.from({ length: 25 }, (_, q) => em(q / 24))); c.setLineDash([]);
        const s = vezDe(f, t); if (s > 1.35) return;
        const h = suave(s / .95), z = suave((s - .3) / 1); c.strokeStyle = c.fillStyle = g.cor.eixos[g.eixo[N - FIOS + f]]; c.globalAlpha = a; c.lineWidth = 2.4 * g.z;
        if (h - z > .01) traco(c, Array.from({ length: 17 }, (_, q) => em(mistura(z, h, q / 16))));
        if (h < 1) { const p = em(h); c.beginPath(); c.arc(p[0], p[1], 4 * g.z, 0, TAU); c.fill(); } c.globalAlpha = 1;
      });
    },
    brilho(k, t) { // quem fala se acende do centro para fora; quem ouve, de fora para o centro
      const s = vezDe(fioDe(k), t), q = POR_FIO - 1 - casaDe(k);
      return limita(Math.max(sino((s - q * .07) / .16), sino((s - 4.92 - (POR_FIO - 1 - q) * .02) / .1) * .8));
    }
  };

  /* ---------- Opções: design ---------- */
  const doFio = (P, f) => Array.from({ length: POR_FIO }, (_, q) => P[q * FIOS + f]);
  const caixaDe = (p) => { const x = p.map((v) => v[0]), y = p.map((v) => v[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };

  // Página: cinco blocos (imagem, título, texto, vídeo e tarefa) que trocam de lugar e de tamanho.
  const PAGINAS = [
    [[0, 0, 7, 6], [7.5, 0, 4.5, 2], [7.5, 2.5, 4.5, 7.5], [0, 6.5, 3.2, 3.5], [3.7, 6.5, 3.3, 3.5]],
    [[4.5, 2.5, 7.5, 4.5], [0, 0, 12, 2], [0, 2.5, 4, 7.5], [4.5, 7.5, 3.5, 2.5], [8.5, 7.5, 3.5, 2.5]],
    [[4.5, 2.3, 4.5, 7.7], [4.5, 0, 7.5, 1.8], [9.5, 2.3, 2.5, 7.7], [0, 0, 4, 4], [0, 4.5, 4, 5.5]],
    [[4.1, 0, 7.9, 5.5], [4.1, 6, 7.9, 1.7], [0, 0, 3.6, 5.5], [4.1, 8.2, 4.6, 1.8], [0, 6, 3.6, 4]]
  ];
  const TROCA = 5.6, bloco = (f, t) => {
    const n = Math.floor(t / TROCA), s = suave((t - n * TROCA - .5 - f * .32) / 1.7), A = PAGINAS[resto(n, 4)][f], B = PAGINAS[resto(n + 1, 4)][f];
    return A.map((v, i) => mistura(v, B[i], s));
  };
  const BORDA = [[0, 0], [.38, 0], [1, 0], [1, .55], [1, 1], [.6, 1], [0, 1], [0, .42]];
  const pagina = {
    fio: FECHADO, dobra: () => 0,
    pos(k, t, g) {
      const e = Math.min(g.w * .86 / 12, g.h * .84 / 10), [x, y, w, h] = bloco(fioDe(k), t), b = BORDA[casaDe(k)];
      return [(x + b[0] * w - 6) * e, (y + b[1] * h - 5) * e];
    },
    linhas(c, P, t, g, a) {
      const m = 11 * g.z;
      for (let f = 0; f < FIOS; f++) {
        const [x, y, X, Y] = caixaDe(doFio(P, f)), w = X - x, h = Y - y;
        if (f === 0) { risco(c, g, a * .3, 1); traco(c, [[x, Y - h * .22], [x + w * .34, y + h * .42], [x + w * .56, y + h * .72], [x + w * .74, y + h * .5], [X, Y - h * .2]]); c.beginPath(); c.arc(x + w * .76, y + h * .24, Math.min(w, h) * .08, 0, TAU); c.stroke(); }
        else if (f === 3) { const u = Math.min(w, h) * .2, cx = (x + X) / 2, cy = (y + Y) / 2; risco(c, g, a * .6, 1.3); c.beginPath(); c.moveTo(cx - u * .7, cy - u); c.lineTo(cx + u, cy); c.lineTo(cx - u * .7, cy + u); c.closePath(); c.stroke(); }
        else if (f === 4) for (let n = 0; n < 3; n++) { const v = y + h * (.27 + n * .23), q = Math.min(h * .07, 6 * g.z); risco(c, g, a * .55, 1.2); c.strokeRect(x + m * 1.3, v - q, q * 2, q * 2); risco(c, g, a * .35, 1.2); traco(c, [[x + m * 1.3 + q * 3.4, v], [X - m * 1.5 - (n === 1 ? w * .16 : 0), v]]); }
        else {
          const passo = f === 1 ? h * .36 : 15 * g.z, topo = f === 1 ? h * .34 : m * 1.8, quantas = Math.max(1, Math.floor((h - topo - m * .6) / passo) + 1);
          for (let n = 0; n < Math.min(quantas, f === 1 ? 2 : 9); n++) { risco(c, g, a * (f === 1 && !n ? .75 : .32), f === 1 && !n ? 3 : 1.2); const v = y + topo + n * passo; traco(c, [[x + m * 1.5, v], [x + m * 1.5 + (w - m * 3) * (f === 1 ? [.72, .46][n] : [1, .9, .96, .6, 1, .86, .94, .7, .5][n]), v]]); }
        }
      }
    },
    brilho(k, t) { const s = t - Math.floor(t / TROCA) * TROCA - .5 - fioDe(k) * .32; return sino((s - .85) / .6) * .7; }
  };

  // Traço: uma forma desenhada por pontos e alças, que vai sendo ajustada; ao fundo ficam as versões anteriores.
  const AJUSTE = 5.2, HARM = [2, 3, 4, 5], versao = (n) => HARM.map((h, i) => [[.24, .17, .09, .06][i] * (.5 + acaso(n * 9 + i) * .8), acaso(n * 9 + i + 40) * TAU]);
  const forma = (V, W, s, x) => { let e = 1; HARM.forEach((h, i) => { e += mistura(V[i][0] * Math.cos(h * x + V[i][1]), W[i][0] * Math.cos(h * x + W[i][1]), s); }); return e; };
  const contorno = (u, t, g) => { const n = Math.floor(t / AJUSTE), x = u * TAU - 1.2, r = forma(versao(n), versao(n + 1), suave((t - n * AJUSTE - 1) / 3), x) * .32; return [Math.cos(x) * r * Math.min(g.w, g.h * 1.35), Math.sin(x) * r * Math.min(g.h, g.w * 1.05)]; };
  const passoDe = (k) => (fioDe(k) + (casaDe(k) + (casaDe(k) % 7 ? (acaso(k + 610) - .5) * .5 : 0)) / POR_FIO) / FIOS;
  const forma2 = {
    fio: ABERTO, dobra: () => 1,
    pos: (k, t, g) => contorno(passoDe(k), t, g),
    linhas(c, P, t, g, a) {
      const n = Math.floor(t / AJUSTE); c.setLineDash([1.5, 6]);
      for (const m of [n - 1, n]) { const V = versao(m); risco(c, g, a * (m === n ? .5 * suave((t - n * AJUSTE - 1) / 2) : .35 * (1 - suave((t - n * AJUSTE - 1) / 3)) + .12), 1); curva(c, Array.from({ length: 61 }, (_, q) => { const x = q / 60 * TAU, r = forma(V, V, 0, x) * .32; return [Math.cos(x) * r * Math.min(g.w, g.h * 1.35), Math.sin(x) * r * Math.min(g.h, g.w * 1.05)]; })); }
      c.setLineDash([]);
      for (let f = 0; f < FIOS; f++) {
        const k = GRANDE + f, m = (f + 1) % FIOS, A = P[k], B = P[m]; risco(c, g, a * .62, 1.35); c.beginPath(); c.moveTo(...A); ligaCurva(c, P[k - FIOS], A, B, P[m + FIOS], 1); c.stroke();
        const u = passoDe(k), p = contorno(u - .012, t, g), q = contorno(u + .012, t, g), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, L = g.m * (.11 + .035 * Math.sin(t * .7 + f * 2));
        const v = [(q[0] - p[0]) / d * L, (q[1] - p[1]) / d * L], z = 3.6 * g.z; risco(c, g, a * .8, 1); traco(c, [[A[0] - v[0], A[1] - v[1]], [A[0] + v[0], A[1] + v[1]]]);
        c.fillStyle = `rgba(${g.cor.linha},${a * .9})`; for (const s of [-1, 1]) c.fillRect(A[0] + v[0] * s - z, A[1] + v[1] * s - z, z * 2, z * 2);
      }
    },
    brilho: (k, t) => (k >= GRANDE ? sino((resto(t, AJUSTE) - 1.4) / .8) * .6 : 0)
  };

  // Peças: um quebra-cabeça de cinco peças que forma casa, barco e pássaro.
  const PECAS = [ // cada figura dá os vértices de cada peça
    [[[-2.4, 0], [2.4, 0], [0, -2.4]], [[-2, 0], [0, 0], [0, 2], [-2, 2]], [[0, 0], [2, 0], [2, 2]], [[1, -2.6], [1.7, -2.6], [1.7, -.7], [1, -1.4]], [[0, 0], [2, 2], [0, 2]]],
    [[[-.2, -3], [2.7, .3], [-.2, .3]], [[-1.4, .8], [1.4, .8], [.9, 2.3], [-.9, 2.3]], [[1.4, .8], [3.4, .8], [.9, 2.3]], [[-3.2, .8], [-1.4, .8], [-.9, 2.3], [-1.9, 2.3]], [[-.5, -2.1], [-.5, .3], [-2.4, .3]]],
    [[[-1.6, -.3], [1.4, -.3], [-1.9, -3]], [[-.4, -.3], [1.4, -.3], [.9, 1.3], [-.9, .9]], [[1.4, -.3], [2.5, -1.3], [2.3, .2]], [[-.4, -.3], [-.9, .9], [-3.6, 1.8], [-2.6, .5]], [[2.5, -1.3], [3.5, -.9], [2.4, -.5]]]
  ];
  const MONTA = 5.8, noContorno = (v, q) => { // oito pontos pelo contorno: os vértices e, entre eles, os restantes
    const n = v.length, base = Math.floor(POR_FIO / n), sobra = POR_FIO % n; let i = 0; for (; i < n; i++) { const m = base + (i < sobra ? 1 : 0); if (q < m) return [mistura(v[i][0], v[(i + 1) % n][0], q / m), mistura(v[i][1], v[(i + 1) % n][1], q / m)]; q -= m; } return v[0];
  };
  const pecas = {
    fio: FECHADO, dobra: () => 0,
    pos(k, t, g) {
      const n = Math.floor(t / MONTA), f = fioDe(k), s = suave((t - n * MONTA - .4 - f * .3) / 2), A = noContorno(PECAS[resto(n, 3)][f], casaDe(k)), B = noContorno(PECAS[resto(n + 1, 3)][f], casaDe(k)), e = Math.min(g.w * .84 / 7.2, g.h * .82 / 5.8);
      const solta = Math.sin(s * Math.PI) * .5, a = f * 1.3; // no caminho, as peças se afastam
      return [(mistura(A[0], B[0], s) + Math.cos(a) * solta + Math.sin(t * .5 + f) * .03) * e, (mistura(A[1], B[1], s) + .3 + Math.sin(a) * solta + Math.cos(t * .45 + f) * .03) * e];
    },
    linhas(c, P, t, g, a) { for (let f = 0; f < FIOS; f++) { c.fillStyle = g.cor.eixos[f % 3]; c.globalAlpha = a * [.16, .1, .2, .13, .18][f]; c.beginPath(); doFio(P, f).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fill(); } c.globalAlpha = 1; },
    brilho(k, t) { const s = resto(t, MONTA) - .4 - fioDe(k) * .3; return sino((s - 1.9) / .4) * .7; }
  };

  /* ---------- Opções: educação linguística ---------- */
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

  const OPCOES = { design: { pagina, pecas, forma: forma2, atual: ondas } };
  const escolhida = (eixo) => { let e = null; try { e = sessionStorage.getItem('opcao-' + eixo); } catch { /* sem armazenamento */ } return OPCOES[eixo][e] ? e : Object.keys(OPCOES[eixo])[0]; };

  const CENAS = { inicial: mae, design: OPCOES.design[escolhida('design')], 'tecnologia-digital': canais, 'educacao-linguistica': baloes };

  /* ---------- Traço comum ---------- */
  function risco(c, g, a, l) { c.strokeStyle = `rgba(${g.cor.linha},${limita(a)})`; c.lineWidth = l * g.z; }
  function traco(c, ps) { c.beginPath(); c.moveTo(...ps[0]); for (let i = 1; i < ps.length; i++) c.lineTo(...ps[i]); c.stroke(); }
  // Um trecho entre b e d; com dobra 0 é reto, com dobra 1 é curvo.
  function ligaCurva(c, a, b, d, e, dobra) {
    const f = dobra / 6; c.bezierCurveTo(b[0] + (d[0] - a[0]) * f, b[1] + (d[1] - a[1]) * f, d[0] - (e[0] - b[0]) * f, d[1] - (e[1] - b[1]) * f, ...d);
  }
  const trecho = (c, p, i, dobra) => ligaCurva(c, p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1], dobra);
  function curva(c, p) { c.beginPath(); c.moveTo(...p[0]); for (let i = 0; i < p.length - 1; i++) trecho(c, p, i, 1); c.stroke(); }

  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const VIAGEM = 2.1, ESPERA = .8; // quanto dura o caminho de cada ponto, e a diferença entre o primeiro e o último

  function Sistema(tela, { cena = 'inicial', tom = 'escuro' } = {}) {
    const c = tela.getContext('2d'), espaco = tela.parentElement, paleta = () => (tom !== 'claro' ? ESCURO : document.documentElement.dataset.tema === 'escuro' ? NOTURNO : CLARO);
    const g = { w: 0, h: 0, m: 0, z: 1, d: 1, cor: paleta(), mouse: null, puxa: null, eixo: [] };
    let atual = cena, antes = cena, t = 7.4, mudou = -99, antesT = 0, quadro = 0, visivel = false, pausado = menosMovimento.matches, parte = -1, viaja = false, ultimos = null, desvio = null, mala = null, textos = [], razao = 0;
    let ordem = Array.from({ length: N }, (_, k) => k); // o lugar de cada ponto no desenho da filha

    // A mãe que chega da página inicial mantém o tamanho e o lugar que tinha lá.
    const gMae = () => (mala ? { ...g, w: mala.w, h: mala.h, m: mala.m, z: mala.z, puxa: null } : g);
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
        const em = (n) => P[resto(n, POR_FIO) * FIOS + f], e = K[q * FIOS + f], F = filha ? fioDe(ordem[f]) : f, forca = mistura(A.fio(q), B.fio(q), e); if (forca < .01) continue;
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
      if (g.mouse && atual === 'design') {
        const p = g.puxa || (g.puxa = [...g.mouse, 0]);
        p[0] += (g.mouse[0] - p[0]) * .08; p[1] += (g.mouse[1] - p[1]) * .08; p[2] += (1 - p[2]) * .06;
      } else if (g.puxa) { g.puxa[2] *= .94; if (g.puxa[2] < .01) g.puxa = null; }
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
    espaco.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = tela.getBoundingClientRect(); g.mouse = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
    });
    espaco.addEventListener('pointerleave', () => { g.mouse = null; });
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
  const eixoAqui = (document.querySelector('canvas[data-arte]') || { dataset: {} }).dataset.arte, NOMES = { pagina: '1. Página', pecas: '2. Peças', forma: '3. Traço', atual: 'Anterior' };
  if (eixoAqui === 'design') {
    const nav = document.createElement('nav'); nav.className = 'opcoes-mae'; nav.setAttribute('aria-label', 'Opções de arte');
    nav.innerHTML = Object.keys(OPCOES[eixoAqui]).map((k) => `<button type="button" data-k="${k}" aria-pressed="${k === escolhida(eixoAqui)}">${NOMES[k]}</button>`).join('');
    nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { sessionStorage.setItem('opcao-' + eixoAqui, b.dataset.k); location.reload(); } }); document.body.append(nav);
  }
})();
