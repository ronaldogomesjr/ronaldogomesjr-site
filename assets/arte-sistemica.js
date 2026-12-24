/*
  Artes do site: uma arte mãe e três filhas, feitas com os mesmos 40 pontos.
  Os pontos formam cinco fios de oito. Os fios nunca se desfazem: o que muda é o desenho.
    inicial               a mãe: cinco fios que crescem do centro, cada ponto abrindo lugar para outros
    design                os cinco fios se estendem como ondas, que cada escolha reorganiza
    tecnologia-digital    os cinco fios viram canais, que se cruzam e trocam de posição
    educacao-linguistica  cada fio se recolhe em torno de uma voz, e as vozes conversam
  Uso: <canvas data-arte="inicial | design | tecnologia-digital | educacao-linguistica">
*/
(() => {
  const N = 40, FIOS = 5, POR_FIO = N / FIOS, TAU = Math.PI * 2, GIRO = TAU / 5 + .066;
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
    Em cada cena, um ponto é conhecido pela ordem k: 0 é o mais novo, 39 o mais antigo.
    k % 5 diz o fio; Math.floor(k / 5), a posição no fio. O tamanho cresce com a idade,
    e por isso o mesmo ponto pode ser reconhecido de um desenho a outro.
  */
  const fioDe = (k) => k % FIOS, casaDe = (k) => Math.floor(k / FIOS);
  const tamanho = (idade) => 2.2 + 7.4 * (limita(idade, 0, N) / N) ** 1.5;

  /* ---------- Mãe: crescer ---------- */
  const PULSO = 7.5; // segundos entre um impulso e outro
  const chegada = (idade, t) => { // há quanto tempo o impulso passou por quem tem essa idade
    return resto(t, PULSO) - (idade / N) ** .7 * 4.6;
  };
  const espiral = {
    cresce: true,
    dobra: 1,
    pos(k, t, g) {
      const idade = k + g.fracao, a = (g.nascidos - k) * GIRO + t * .035, r = ((idade + .5) / N) ** .7;
      return [Math.cos(a) * r * Math.min(g.w * .465, g.h * .56), Math.sin(a) * r * Math.min(g.h * .465, g.w * .5)];
    },
    presenca: (k, g) => suave((k + g.fracao) / 1.4) * suave((N - k - g.fracao) / 2.2),
    // Quando o impulso chega a um ponto, ele se liga aos vizinhos dos outros fios.
    linhas(c, P, t, g, a) {
      for (const [salto, forte] of [[4, .8], [9, 1]]) for (let k = 0; k + salto < N; k++) {
        const s = resto(chegada(k + g.fracao, t), PULSO), h = suave(s / .9), z = suave((s - 4.6) / 2.4), vivo = espiral.presenca(k, g) * espiral.presenca(k + salto, g);
        if (h - z < .01) continue;
        const A = P[k], B = P[k + salto], em = (q) => [mistura(A[0], B[0], q), mistura(A[1], B[1], q)];
        c.strokeStyle = g.cor.eixos[g.eixo[k]]; c.globalAlpha = a * vivo * forte * mistura(.85, .4, suave(s / 2.6)); c.lineWidth = mistura(1.7, .9, suave(s / 2.6)) * g.z;
        traco(c, [em(z), em(h)]);
      }
      c.globalAlpha = 1;
    },
    fio: (k, t, g) => espiral.presenca(k, g) * espiral.presenca(k + FIOS, g),
    brilho: (k, t, g) => sino((chegada(k + g.fracao, t) - .15) / .45)
  };

  /* ---------- Opções de mãe próximas da arte original ---------- */
  // Lugares irregulares, com núcleos e vazios. Em cada fio, os pontos são vizinhos; o último é o maior.
  const LUGARES = [[-0.9,0.15],[0.02,-0.25],[0.18,-0.39],[0.29,0.9],[0.53,-0.83],[-0.67,-0.04],[-0.07,-0.15],[0.16,-0.18],[0.19,0.55],[0.41,-0.33],[-0.46,0.12],[-0.23,-0.14],[0.39,-0.03],[-0.07,0.64],[0.56,-0.04],[-0.32,0.18],[-0.02,0.04],[0.39,0.11],[-0.21,0.66],[0.63,0.08],[-0.27,0.34],[-0.22,0.08],[0.39,0.28],[-0.35,0.56],[0.91,0.13],[-0.44,0.34],[-0.36,-0.09],[0.63,0.32],[-0.1,0.43],[0.89,-0.1],[-0.56,0.48],[-0.38,-0.3],[0.57,0.46],[-0.02,0.28],[0.9,-0.38],[-0.59,0.64],[-0.51,-0.43],[0.71,0.65],[0.16,0.33],[0.65,-0.33]];
  const TAMANHOS = LUGARES.map((_, k) => (k >= N - FIOS ? [12.5, 10, 13.5, 11, 9.5][k - N + FIOS] : 2.4 + 4.6 * acaso(k + 50) ** 1.4));
  const abre = (x, e) => Math.sign(x) * Math.abs(x) ** e; // quanto a nuvem se espalha pelo espaço
  const vagar = (solto, e) => (k, t, g) => {
    const f = acaso(k + 90) * TAU, v = .1 + acaso(k + 130) * .1, a = solto * (k >= N - FIOS ? .7 : 1);
    return [(abre(LUGARES[k][0], e) * .93 + a * (Math.sin(t * v + f) + .5 * Math.sin(t * v * 1.9 + f * 3))) * g.w * .45,
            (abre(LUGARES[k][1], e) * .93 + a * (Math.cos(t * v * .87 + f * 2) + .5 * Math.sin(t * v * 1.6 + f * 5))) * g.h * .45];
  };
  const arqueado = (A, B, arco) => { const M = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * arco, (A[1] + B[1]) / 2 + (B[0] - A[0]) * arco]; return (q) => [0, 1].map((e) => (1 - q) ** 2 * A[e] + 2 * q * (1 - q) * M[e] + q * q * B[e]); };
  const arco = (i, j) => (acaso(i * 41 + j) - .5) * .6;
  function ligacao(c, em, z, h) { traco(c, Array.from({ length: 13 }, (_, q) => em(mistura(z, h, q / 12)))); }
  // Proximidade, como na original: quem se aproxima se liga; quem se afasta se solta.
  function porPerto(c, P, t, g, a, alcance, forte) {
    const L = alcance * g.m;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d > L) continue;
      c.strokeStyle = (i + j) % 3 ? `rgb(${g.cor.linha})` : g.cor.eixos[g.eixo[i]]; c.globalAlpha = a * forte * suave((1 - d / L) * 1.7); c.lineWidth = ((i + j) % 5 ? .9 : 1.5) * g.z;
      c.setLineDash((i + j) % 4 ? [] : [2, 5]); ligacao(c, arqueado(P[i], P[j], arco(i, j) + Math.sin(t * .3 + i) * .06), 0, 1);
    }
    c.setLineDash([]); c.globalAlpha = 1;
  }
  const deriva = {
    dobra: 1, suaves: true, pos: vagar(.11, .72), fio: () => 0,
    linhas: (c, P, t, g, a) => porPerto(c, P, t, g, a, .205, .5),
    brilho: (k, t) => sino((resto(t * .5 + acaso(k + 300) * 9, 9) - 1) / .5) * .5
  };

  // Brotar: uma ligação chega a um ponto e dali nascem outras, até percorrer a rede.
  const longe = (i, j) => Math.hypot(LUGARES[i][0] - LUGARES[j][0], LUGARES[i][1] - LUGARES[j][1]), RODADA = 10, brotos = new Map();
  function broto(n) {
    if (brotos.has(n)) return brotos.get(n);
    const quando = Array(N).fill(Infinity), feitos = new Set(), lista = [], origem = N - 1 - resto(n * 2, FIOS); quando[origem] = 0;
    while (feitos.size < N) {
      let i = -1; for (let k = 0; k < N; k++) if (!feitos.has(k) && (i < 0 || quando[k] < quando[i])) i = k;
      feitos.add(i);
      const perto = [...LUGARES.keys()].filter((j) => j !== i && !feitos.has(j)).sort((x, y) => longe(i, x) * (1 + acaso(n * 7 + x) * .5) - longe(i, y) * (1 + acaso(n * 7 + y) * .5)).slice(0, 3);
      perto.forEach((j, q) => {
        const cresce = .55 + longe(i, j) * 1.7, nasce = quando[i] + .1 + q * .22, chega = nasce + cresce;
        if (chega < quando[j]) quando[j] = chega; else if (q) return;
        lista.push({ i, j, nasce, cresce });
      });
    }
    if (brotos.size > 6) brotos.clear();
    brotos.set(n, { quando, lista }); return brotos.get(n);
  }
  const brotar = {
    dobra: 1, pos: vagar(.055, .84), fio: () => 0,
    linhas(c, P, t, g, a) {
      const n = Math.floor(t / RODADA);
      for (const m of [n - 1, n]) for (const l of broto(m).lista) {
        const s = t - m * RODADA - l.nasce, h = suave(s / l.cresce), z = suave((s - 9.5) / 2); if (s < 0 || h - z < .01) continue;
        const em = arqueado(P[l.i], P[l.j], arco(l.i, l.j)), novo = 1 - suave((s - l.cresce) / 2.6), G = c.createLinearGradient(...P[l.i], ...P[l.j]);
        G.addColorStop(0, g.cor.eixos[g.eixo[l.i]]); G.addColorStop(1, g.cor.eixos[g.eixo[l.j]]);
        c.strokeStyle = G; c.globalAlpha = a * mistura(.4, .95, novo); c.lineWidth = mistura(1, 2.1, novo) * g.z; ligacao(c, em, z, h);
        if (h < 1) { const p = em(h); c.fillStyle = g.cor.eixos[g.eixo[l.i]]; c.globalAlpha = a; c.beginPath(); c.arc(p[0], p[1], 2.8 * g.z, 0, TAU); c.fill(); }
      }
      c.globalAlpha = 1;
    },
    brilho(k, t) { const n = Math.floor(t / RODADA); return Math.max(...[n - 1, n].map((m) => { const s = t - m * RODADA - broto(m).quando[k]; return s < 0 ? 0 : Math.exp(-s * 1.1); })); }
  };

  // Correntes: a dispersão da original, com os cinco fios das filhas já visíveis.
  const correntes = {
    dobra: 1, pos: vagar(.065, .84), fio: () => .8,
    linhas(c, P, t, g, a) {
      porPerto(c, P, t, g, a, .17, .3);
      for (let f = 0; f < FIOS; f++) {
        const s = resto(t * .9 + f * 2.3, 11), fim = POR_FIO - 1; if (s > fim + 1) continue;
        const fio = Array.from({ length: POR_FIO }, (_, q) => P[q * FIOS + f]), x = Math.min(s, fim - .001), q = Math.floor(x), p = noTrecho(fio, q, x - q);
        c.fillStyle = g.cor.eixos[g.eixo[q * FIOS + f]]; c.globalAlpha = a * (1 - suave(s - fim)); c.beginPath(); c.arc(p[0], p[1], 3.6 * g.z, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    },
    brilho: (k, t) => sino((resto(t * .9 + fioDe(k) * 2.3, 11) - casaDe(k)) / .5)
  };
  function noTrecho(p, i, q) {
    const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d;
    return [0, 1].map((n) => { const m = b[n] + (d[n] - a[n]) / 6, o = d[n] - (e[n] - b[n]) / 6, r = 1 - q; return r ** 3 * b[n] + 3 * r * r * q * m + 3 * r * q * q * o + q ** 3 * d[n]; });
  }

  const MAES = { deriva, brotar, correntes, atual: espiral };
  const guardada = (() => { try { return sessionStorage.getItem('opcao-mae'); } catch { return null; } })() || 'deriva';
  const mae = MAES[guardada] || deriva;

  /* ---------- Design: reorganizar ---------- */
  const PASSO = 4.6;
  const mudanca = (e) => {
    const ang = acaso(e + 400) * TAU, f = .12 + acaso(e + 500) * .04;
    return { casa: 1 + Math.floor(acaso(e + 200) * 6), fio: Math.floor(acaso(e + 300) * 5), x: Math.cos(ang) * f, y: Math.sin(ang) * f };
  };
  const ondas = {
    dobra: 1,
    pos(k, t, g) {
      const u = casaDe(k) / (POR_FIO - 1) * 2 - 1, v = fioDe(k) / (FIOS - 1) * 2 - 1;
      let x = u * g.w * .42 + Math.sin(v * 2.1 + t * .13) * g.w * .025;
      let y = v * g.h * .29 + Math.sin(u * 2.7 + v * .9 + t * .2) * g.h * .075 - u * g.h * .06;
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
      for (let f = 0; f < FIOS - 1; f++) for (const q of [.2, .4, .6, .8]) {
        const A = fio(f), B = fio(f + 1); risco(c, g, a * .24, .8);
        curva(c, A.map((p, n) => [mistura(p[0], B[n][0], q), mistura(p[1], B[n][1], q)]));
      }
      c.setLineDash([1.5, 5]); risco(c, g, a * .6, 1.1);
      for (let q = 0; q < POR_FIO; q++) curva(c, P.slice(q * FIOS, q * FIOS + FIOS));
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
  // Em cada coluna, a linha que cada fio ocupa. De uma coluna a outra, fios vizinhos trocam de posição.
  const TROCAS = [[], [0, 2], [3], [1], [0, 3], [2], [1, 3]];
  const LINHA = [[0, 1, 2, 3, 4]];
  TROCAS.forEach((ts) => { const l = [...LINHA[LINHA.length - 1]]; ts.forEach((q) => { const a = l.indexOf(q), b = l.indexOf(q + 1); l[a] = q + 1; l[b] = q; }); LINHA.push(l); });
  const PONTES = [[1, 1], [3, 3], [4, 0], [6, 1], [2, 0], [5, 3]]; // coluna e linha: ligações que abrem e fecham
  const corrida = (f, t) => resto(t * .85 + f * 4.1, POR_FIO + 2.5); // onde está o sinal de cada fio
  const canais = {
    dobra: 0,
    pos(k, t, g) {
      const e = Math.min(g.w * .88 / 7, g.h * .8 / 4);
      return [(casaDe(k) - 3.5) * e, (LINHA[casaDe(k)][fioDe(k)] - 2) * e];
    },
    linhas(c, P, t, g, a) {
      const em = (col, lin) => P[col * FIOS + LINHA[col].indexOf(lin)];
      PONTES.forEach(([col, lin], n) => {
        const A = em(col, lin), B = em(col, lin + 1), h = suave(Math.sin(t * .45 + n * 1.9) * 1.6 + .5); if (h < .01) return;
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
  const VOZES = [[-.62, -.5], [.3, -.64], [.7, .12], [.14, .62], [-.6, .46]], ORDEM = [0, 3, 1, 4, 2];
  const lugarDaVoz = (f, t, g) => [VOZES[f][0] * (g.w * .5 - g.m * .06) + Math.sin(t * .17 + f * 2) * g.m * .012,
                                    VOZES[f][1] * (g.h * .5 - g.m * .06) + Math.cos(t * .15 + f) * g.m * .012];
  // A fala viaja de uma voz a outra; a resposta começa quando ela chega.
  const FALA = 3.4, vezDe = (f, t) => resto(t / FALA - ORDEM.indexOf(f), FIOS); // 0 a 1: falando; 4 a 5: ouvindo
  const conversa = {
    dobra: 1,
    pos(k, t, g) {
      const f = fioDe(k), q = casaDe(k), c = lugarDaVoz(f, t, g); if (q === POR_FIO - 1) return c;
      // Da ponta ao centro, o fio se enrola em torno da voz e se abre quando ela fala.
      const s = vezDe(f, t), abre = s < 1.6 ? suave(s / .35) * (1 - suave((s - .7) / .9)) : 0;
      const r = (.055 + (POR_FIO - 2 - q) * .0215) * (1 + abre * .2) * g.m, a = f * 1.3 + (POR_FIO - 2 - q) * .98 + t * (f % 2 ? .07 : -.07);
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
  const VIAGEM = 2.4, ESPERA = .9; // quanto dura o caminho de cada ponto, e a diferença entre o primeiro e o último

  function Sistema(tela, { cena = 'inicial', tom = 'escuro' } = {}) {
    const c = tela.getContext('2d'), espaco = tela.parentElement, paleta = () => (tom !== 'claro' ? ESCURO : document.documentElement.dataset.tema === 'escuro' ? NOTURNO : CLARO);
    const g = { w: 0, h: 0, m: 0, z: 1, d: 1, cor: paleta(), mouse: null, puxa: null, nascidos: 400, fracao: .5, eixo: [] };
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
      const Q = []; g.eixo = []; P.forEach((p, k) => { Q[lugar(k)] = p; g.eixo[lugar(k)] = resto(g.nascidos - k, 3); });
      ultimos = P;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height);
      c.setTransform(g.d, 0, 0, g.d, tela.width / 2, tela.height / 2); c.lineCap = c.lineJoin = 'round';
      // O que é próprio de cada desenho sai e entra; os cinco fios permanecem.
      if (viaja) { const e = g.eixo; g.eixo = P.map((_, k) => resto(g.nascidos - k, 3)); A.linhas(c, P, t, g, 1 - suave(s / .9)); g.eixo = e; }
      B.linhas(c, Q, t, g, viaja ? suave((s - VIAGEM * .75) / 1.1) : 1);
      const presenca = (k, C) => (C.presenca ? C.presenca(k, g) : 1), dobra = mistura(A.dobra, B.dobra, total);
      for (let f = 0; f < FIOS; f++) {
        const fio = Array.from({ length: POR_FIO }, (_, q) => P[q * FIOS + f]);
        for (let q = 0; q < POR_FIO - 1; q++) {
          const k = q * FIOS + f, viva = (C) => (C.fio ? C.fio(k, t, g) : 1);
          risco(c, g, .8 * mistura(viva(A), viva(B), K[k]), 1.6); c.beginPath(); c.moveTo(...fio[q]); trecho(c, fio, q, dobra); c.stroke();
        }
      }
      for (let k = 0; k < N; k++) {
        const b = mistura(A.brilho(k, t, g), B.brilho(lugar(k), t, g), K[k]), [x, y] = P[k], idade = k + g.fracao, forca = mistura(presenca(k, A), presenca(k, B), K[k]);
        const r = (mae.cresce ? tamanho(idade) : TAMANHOS[k]) * g.z * (1 + b * .3); if (forca < .01) continue;
        c.fillStyle = c.strokeStyle = cor.eixos[resto(g.nascidos - k, 3)]; const veu = forca * (mae.suaves ? mistura([1, .5, .85, .4, .7][resto(k * 3, 5)], 1, atual === 'inicial' ? 0 : K[k]) : 1); c.globalAlpha = veu; c.beginPath(); c.arc(x, y, r, 0, TAU);
        if (resto(g.nascidos - k, 4) === 0) {
          // O miolo do ponto vazado esconde as linhas que passam por baixo.
          if (cor.fundo) { const f = c.fillStyle; c.fillStyle = cor.fundo; c.fill(); c.fillStyle = f; }
          else { c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = veu; }
          if (b > .02) { c.globalAlpha = forca * b * .8; c.fill(); c.globalAlpha = forca; }
          c.lineWidth = 1.6 * g.z; c.stroke();
        } else c.fill();
        if (!mae.cresce && k >= N - FIOS) { c.globalAlpha = forca * .2; c.lineWidth = g.z; c.beginPath(); c.arc(x, y, r * 1.7, 0, TAU); c.stroke(); }
        if (b > .03) { c.globalAlpha = forca * b * .55; c.lineWidth = g.z; c.beginPath(); c.arc(x, y, r + (3 + b * 5) * g.z, 0, TAU); c.stroke(); }
      }
      c.globalAlpha = 1;
    }
    function passo(ms) {
      quadro = 0; if (!visivel || pausado) return;
      const dt = Math.min(.05, (ms - antesT) / 1000 || 0); antesT = ms; t += dt;
      if (parte > 0 && (parte -= dt) <= 0) { combina(); atual = cena; mudou = t; viaja = true; }
      if (viaja && t - mudou > VIAGEM + ESPERA + 1) { viaja = false; antes = atual; }
      // A mãe cresce: nascem pontos no centro, e os mais antigos se despedem na borda.
      if (cena === 'inicial' && mae.cresce) { g.fracao += dt * .32; if (g.fracao >= 1) { g.fracao -= 1; g.nascidos += 1; } }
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
      try { sessionStorage.setItem('arte-mae', JSON.stringify({ quando: Date.now(), t, nascidos: g.nascidos, fracao: g.fracao, pontos: ultimos.map((p) => [Math.round(p[0] + x), Math.round(p[1] + y)]) })); } catch { /* sem armazenamento */ }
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
          if (m && Date.now() - m.quando < 8000 && m.pontos.length === N) { t = m.t; g.nascidos = m.nascidos; g.fracao = m.fracao; mala = m; parte = .7; }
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

  /* ---------- Seletor, só nesta prévia ---------- */
  const NOMES = [['original', 'Original'], ['deriva', '1. Deriva'], ['brotar', '2. Brotar'], ['correntes', '3. Correntes'], ['atual', 'No ar']];
  const seletor = document.querySelector('.home-shell') && document.createElement('nav');
  if (seletor) {
    seletor.setAttribute('aria-label', 'Opções de arte mãe'); seletor.className = 'opcoes-mae';
    seletor.innerHTML = NOMES.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === guardada}">${n}</button>`).join('');
    seletor.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { sessionStorage.setItem('opcao-mae', b.dataset.k); location.reload(); } });
    document.body.append(seletor);
    if (guardada === 'original') {
      const arte = document.querySelector('.arte--inicial'); arte.innerHTML = '<canvas data-network-canvas aria-hidden="true"></canvas>';
      const s = document.createElement('script'); s.src = '/assets/network-original.js'; document.body.append(s);
    }
  }
})();
