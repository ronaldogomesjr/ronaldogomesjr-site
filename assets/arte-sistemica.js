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
  const mae = {
    dobra: 1,
    pos(k, t, g) {
      const idade = k + g.fracao, a = (g.nascidos - k) * GIRO + t * .035, r = ((idade + .5) / N) ** .7;
      return [Math.cos(a) * r * Math.min(g.w * .465, g.h * .56), Math.sin(a) * r * Math.min(g.h * .465, g.w * .5)];
    },
    presenca: (k, g) => suave((k + g.fracao) / 1.4) * suave((N - k - g.fracao) / 2.2),
    // Quando o impulso chega a um ponto, ele se liga aos vizinhos dos outros fios.
    linhas(c, P, t, g, a) {
      for (const [salto, forte] of [[4, .8], [9, 1]]) for (let k = 0; k + salto < N; k++) {
        const s = resto(chegada(k + g.fracao, t), PULSO), h = suave(s / .9), z = suave((s - 4.6) / 2.4), vivo = mae.presenca(k, g) * mae.presenca(k + salto, g);
        if (h - z < .01) continue;
        const A = P[k], B = P[k + salto], em = (q) => [mistura(A[0], B[0], q), mistura(A[1], B[1], q)];
        c.strokeStyle = g.cor.eixos[g.eixo[k]]; c.globalAlpha = a * vivo * forte * mistura(.85, .4, suave(s / 2.6)); c.lineWidth = mistura(1.7, .9, suave(s / 2.6)) * g.z;
        traco(c, [em(z), em(h)]);
      }
      c.globalAlpha = 1;
    },
    fio: (k, t, g) => mae.presenca(k, g) * mae.presenca(k + FIOS, g),
    brilho: (k, t, g) => sino((chegada(k + g.fracao, t) - .15) / .45)
  };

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
        const r = tamanho(idade) * g.z * (1 + b * .3); if (forca < .01) continue;
        c.fillStyle = c.strokeStyle = cor.eixos[resto(g.nascidos - k, 3)]; c.globalAlpha = forca; c.beginPath(); c.arc(x, y, r, 0, TAU);
        if (resto(g.nascidos - k, 4) === 0) {
          // O miolo do ponto vazado esconde as linhas que passam por baixo.
          if (cor.fundo) { const f = c.fillStyle; c.fillStyle = cor.fundo; c.fill(); c.fillStyle = f; }
          else { c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over'; }
          if (b > .02) { c.globalAlpha = forca * b * .8; c.fill(); c.globalAlpha = forca; }
          c.lineWidth = 1.6 * g.z; c.stroke();
        } else c.fill();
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
      if (cena === 'inicial') { g.fracao += dt * .32; if (g.fracao >= 1) { g.fracao -= 1; g.nascidos += 1; } }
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
})();
