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
  const vaga = (k, t, n) => { const f = acaso(k + 90) * TAU, v = .21 + acaso(k + 130) * .21; return n ? Math.cos(t * v * .87 + f * 2) + .5 * Math.sin(t * v * 1.6 + f * 5) : Math.sin(t * v + f) + .5 * Math.sin(t * v * 1.9 + f * 3); };
  const arqueado = (A, B, arco) => { const M = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * arco, (A[1] + B[1]) / 2 + (B[0] - A[0]) * arco]; return (q) => [0, 1].map((e) => (1 - q) ** 2 * A[e] + 2 * q * (1 - q) * M[e] + q * q * B[e]); };
  const arco = (i, j) => (acaso(i * 41 + j) - .5) * .6;
  function ligacao(c, em, z, h) { traco(c, Array.from({ length: 13 }, (_, q) => em(mistura(z, h, q / 12)))); }
  const ALCANCE = .205;
  const mae = {
    dobra: 1, fio: 0,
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
    fio: .62,
    dobra: 1,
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
    fio: .62,
    dobra: 0,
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
    fio: .62,
    dobra: 1,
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

  const CENAS = { inicial: mae, design: ondas, 'tecnologia-digital': canais, 'educacao-linguistica': conversa };

  /* ---------- Traço comum ---------- */
  function risco(c, g, a, l) { c.strokeStyle = `rgba(${g.cor.linha},${limita(a)})`; c.lineWidth = l * g.z; }
  function traco(c, ps) { c.beginPath(); c.moveTo(...ps[0]); for (let i = 1; i < ps.length; i++) c.lineTo(...ps[i]); c.stroke(); }
  // Um trecho entre dois pontos; com dobra 0 é reto, com dobra 1 é curvo.
  function trecho(c, p, i, dobra) {
    const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d, f = dobra / 6;
    c.bezierCurveTo(b[0] + (d[0] - a[0]) * f, b[1] + (d[1] - a[1]) * f, d[0] - (e[0] - b[0]) * f, d[1] - (e[1] - b[1]) * f, ...d);
  }
  function curva(c, p) { c.beginPath(); c.moveTo(...p[0]); for (let i = 0; i < p.length - 1; i++) trecho(c, p, i, 1); c.stroke(); }

  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const VIAGEM = 2.1, ESPERA = .8; // quanto dura o caminho de cada ponto, e a diferença entre o primeiro e o último

  function Sistema(tela, { cena = 'inicial', tom = 'escuro' } = {}) {
    const c = tela.getContext('2d'), espaco = tela.parentElement, paleta = () => (tom !== 'claro' ? ESCURO : document.documentElement.dataset.tema === 'escuro' ? NOTURNO : CLARO);
    const g = { w: 0, h: 0, m: 0, z: 1, d: 1, cor: paleta(), mouse: null, puxa: null, eixo: [] };
    let atual = cena, antes = cena, t = 7.4, mudou = -99, antesT = 0, quadro = 0, visivel = false, pausado = menosMovimento.matches, parte = -1, viaja = false, ultimos = null, desvio = null;
    let ordem = Array.from({ length: N }, (_, k) => k); // o lugar de cada ponto no desenho da filha

    // Cada fio da mãe segue inteiro para o fio da filha que está mais perto dele.
    function combina() {
      const M = ordem.map((_, k) => mae.pos(k, t, g)), D = M.map((_, k) => CENAS[cena].pos(k, t + VIAGEM, g)); let melhor = Infinity, fios = null;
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
      const A = CENAS[antes], B = CENAS[atual], s = t - mudou, cor = g.cor, filha = atual !== 'inicial';
      const K = ordem.map((_, k) => (viaja ? suave((s - k / N * ESPERA) / VIAGEM) : 1)), total = viaja ? suave(s / (VIAGEM + ESPERA)) : 1;
      const lugar = (k) => (filha ? ordem[k] : k), daMae = (k) => { const p = mae.pos(k, t, g), d = desvio && desvio[k]; return d ? [p[0] + d[0], p[1] + d[1]] : p; };
      const P = K.map((q, k) => {
        const b = filha ? B.pos(ordem[k], t, g) : daMae(k); if (q >= 1) return b;
        const a = daMae(k); return [mistura(a[0], b[0], q), mistura(a[1], b[1], q)];
      });
      const Q = []; g.eixo = []; P.forEach((p, k) => { Q[lugar(k)] = p; g.eixo[lugar(k)] = eixoDe(k); });
      ultimos = P;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height);
      c.setTransform(g.d, 0, 0, g.d, tela.width / 2, tela.height / 2); c.lineCap = c.lineJoin = 'round';
      // O que é próprio de cada desenho sai e entra; os cinco fios permanecem.
      if (viaja) A.linhas(c, P, t, g, 1 - suave(s / .9));
      B.linhas(c, Q, t, g, viaja ? suave((s - VIAGEM * .75) / 1.1) : 1);
      const dobra = mistura(A.dobra, B.dobra, total);
      for (let f = 0; f < FIOS; f++) {
        const fio = Array.from({ length: POR_FIO }, (_, q) => P[q * FIOS + f]);
        for (let q = 0; q < POR_FIO - 1; q++) {
          risco(c, g, mistura(A.fio, B.fio, K[q * FIOS + f]), 1.35); c.beginPath(); c.moveTo(...fio[q]); trecho(c, fio, q, dobra); c.stroke();
        }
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
      if (viaja && t - mudou > VIAGEM + ESPERA + 1) { viaja = false; antes = atual; }
      if (g.mouse && atual === 'design') {
        const p = g.puxa || (g.puxa = [...g.mouse, 0]);
        p[0] += (g.mouse[0] - p[0]) * .08; p[1] += (g.mouse[1] - p[1]) * .08; p[2] += (1 - p[2]) * .06;
      } else if (g.puxa) { g.puxa[2] *= .94; if (g.puxa[2] < .01) g.puxa = null; }
      desenha(); quadro = requestAnimationFrame(passo);
    }
    function anda() { if (!quadro && visivel && !pausado) { antesT = performance.now(); quadro = requestAnimationFrame(passo); } }
    function mede() {
      // O desenho segue o espaço da arte; a tela sobra em volta para os pontos chegarem de fora dele.
      const r = espaco.getBoundingClientRect(), f = tela.getBoundingClientRect(); if (!r.width || !r.height) return;
      g.d = Math.min(devicePixelRatio || 1, 2); g.w = r.width; g.h = r.height; g.m = Math.min(r.width, r.height * 1.15);
      g.z = limita(g.m / 520, .62, 1.12);
      tela.width = Math.round(f.width * g.d); tela.height = Math.round(f.height * g.d); desenha();
    }
    new ResizeObserver(mede).observe(tela);
    new IntersectionObserver((e) => { visivel = e[e.length - 1].intersectionRatio > (parte > 0 ? .5 : 0); anda(); }, { threshold: [0, .05, .5] }).observe(espaco);
    espaco.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = tela.getBoundingClientRect(); g.mouse = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
    });
    espaco.addEventListener('pointerleave', () => { g.mouse = null; });
    document.addEventListener('tema', () => { g.cor = paleta(); desenha(); });

    // A página inicial guarda onde os pontos estavam na tela; a página do eixo começa exatamente dali.
    function guardaMae() {
      if (!ultimos) return; const r = tela.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      try { sessionStorage.setItem('arte-mae', JSON.stringify({ quando: Date.now(), t, pontos: ultimos.map((p) => [Math.round(p[0] + x), Math.round(p[1] + y)]) })); } catch { /* sem armazenamento */ }
    }
    let mala = null;
    function recebe() {
      if (!mala || !g.w) return;
      const r = espaco.getBoundingClientRect(), base = r.bottom + scrollY, x = r.left + r.width / 2, y = base - r.height / 2;
      // Refeito a cada quadro até a partida, porque a página ainda pode se ajustar enquanto carrega.
      // Só vale quando ela cabe ao lado do texto. Em uma coluna, a mãe já entra no espaço da arte, sem cobrir o texto.
      const cabe = r.width < innerWidth * .7 && mala.pontos.every((p) => p[0] > r.left - 12 && p[1] < base + 8);
      desvio = cabe ? mala.pontos.map((p, k) => { const m = mae.pos(k, t, g); return [p[0] - x - m[0], p[1] - y - m[1]]; }) : null;
    }

    const api = {
      guardaMae,
      // Ao abrir a página de um eixo, os pontos saem do desenho da mãe e formam o da filha.
      chega() {
        if (pausado) return;
        antes = atual = 'inicial'; parte = 1.1;
        try {
          const m = JSON.parse(sessionStorage.getItem('arte-mae')); sessionStorage.removeItem('arte-mae');
          if (m && Date.now() - m.quando < 8000 && m.pontos.length === N) { t = m.t; mala = m; parte = .7; }
        } catch { /* sem armazenamento */ }
      },
      pausa(v) { pausado = v; if (v) { parte = -1; antes = atual = cena; viaja = false; desenha(); } else anda(); }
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
