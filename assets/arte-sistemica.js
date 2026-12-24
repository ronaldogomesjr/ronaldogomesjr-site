/*
  Artes do site: um sistema, quatro relações.
  Os mesmos 42 pontos aparecem nas quatro cenas. Cada cena define onde os pontos
  ficam (pos), como se ligam (linhas) e a quem o movimento chega (brilho).
  Uso: <canvas data-arte="inicial | design | tecnologia-digital | educacao-linguistica">
*/
(() => {
  const N = 42, TAU = Math.PI * 2;
  const acaso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
  const mistura = (a, b, k) => a + (b - a) * k;

  const VOZES = [5, 11, 22, 28, 39]; // os cinco pontos maiores, dos três eixos
  const pontos = Array.from({ length: N }, (_, i) => ({
    eixo: i % 3, // 0 design, 1 tecnologia digital, 2 educação linguística
    raio: VOZES.includes(i) ? 9 + acaso(i) * 4 : 2.6 + acaso(i + 50) * 3.6,
    vazado: i % 4 === 0,
    fase: acaso(i + 90) * TAU
  }));

  const CLARO = { linha: '71,83,79', fundo: '#faf9f6', eixos: ['#687d64', '#255a60', '#a47744'] };
  const NOTURNO = { linha: '196,206,198', fundo: '#141a19', eixos: ['#9db398', '#8fc0c5', '#d3a878'] }; // página inicial na versão escura
  const ESCURO = { linha: '247,244,236', fundo: null, eixos: ['#cfddc6', '#b5d3da', '#efd2a6'], proprio: '#fbf8f0' };

  /* ---------- Página inicial: conectar ---------- */
  const polos = [[-.42, -.34], [.44, -.12], [-.06, .5]];
  const base = [];
  for (let i = 0; i < N; i++) {
    let melhor = null, nota = -9;
    for (let c = 0; c < 60; c++) {
      const a = acaso(i * 61 + c) * TAU, r = Math.sqrt(acaso(i * 97 + c + 7));
      const p = [Math.cos(a) * r, Math.sin(a) * r];
      let perto = 9;
      for (const q of base) perto = Math.min(perto, Math.hypot(p[0] - q[0], p[1] - q[1]));
      const polo = polos[i % 3];
      const n = Math.min(perto, .34) - .16 * Math.hypot(p[0] - polo[0], p[1] - polo[1]);
      if (n > nota) { nota = n; melhor = p; }
    }
    base.push(melhor);
  }
  // Esta cena tem memória (inicia/avanca): o que já se ligou altera o que vem depois.
  // Posições em unidades de -1 a 1.
  const sorteio = (n) => () => acaso(n++ * 1.37 + 5);
  const naTela = (p, g) => [p[0] * g.w * .465, p[1] * g.h * .465];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function degrade(c, g, A, B, i, j) {
    const d = c.createLinearGradient(A[0], A[1], B[0], B[1]);
    d.addColorStop(0, g.cor.eixos[pontos[i].eixo]); d.addColorStop(1, g.cor.eixos[pontos[j].eixo]); return d;
  }
  // Desenha só o pedaço da curva entre k e h, para a ligação crescer e se recolher.
  function pedaco(c, A, M, B, k, h) {
    const q = (t) => [0, 1].map((n) => (1 - t) ** 2 * A[n] + 2 * t * (1 - t) * M[n] + t * t * B[n]);
    const m = [0, 1].map((n) => (1 - k) * (1 - h) * A[n] + (k * (1 - h) + h * (1 - k)) * M[n] + k * h * B[n]);
    const p = q(k), u = q(h); c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1], u[0], u[1]); c.stroke(); return u;
  }

  // Brotar: cada ligação que chega a um ponto faz nascer outras.
  const brotar = {
    inicia: () => ({ r: sorteio(11), base, p: base.map((b) => [...b]), v: base.map(() => [0, 0]), e: Array(N).fill(0), peso: Array(N).fill(0), fila: [{ i: 5, em: .2 }, { i: 22, em: .8 }, { i: 28, em: 1.4 }], l: [], t: 0 }),
    avanca(S, dt, g) {
      S.t += dt; const giro = S.t * .022, cg = Math.cos(giro), sg = Math.sin(giro);
      const F = S.p.map((p, i) => {
        const b = S.base[i], f = pontos[i].fase, x = b[0] * cg - b[1] * sg, y = b[0] * sg + b[1] * cg;
        return [(x - p[0]) * .3 + Math.sin(S.t * .4 + f) * .035, (y - p[1]) * .3 + Math.cos(S.t * .33 + f * 2) * .035];
      });
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const d = dist(S.p[i], S.p[j]); if (d > .2 || !d) continue;
        const f = (.2 - d) * 1.6 / d; for (const n of [0, 1]) { const u = (S.p[i][n] - S.p[j][n]) * f; F[i][n] += u; F[j][n] -= u; }
      }
      const alvo = Array(N).fill(0);
      for (const l of S.l) {
        l.s += dt; const vivo = suave(l.s / l.cresce) * (1 - suave((l.s - l.vida) / 3));
        alvo[l.a] += vivo * .5; alvo[l.b] += vivo;
        for (const n of [0, 1]) { const u = (S.p[l.b][n] - S.p[l.a][n]) * .03 * vivo; F[l.a][n] += u; F[l.b][n] -= u; }
        if (!l.chegou && l.s >= l.cresce) { l.chegou = true; S.e[l.b] = 1; S.fila.push({ i: l.b, em: .15 + S.r() * .5 }); }
      }
      S.l = S.l.filter((l) => l.s < l.vida + 3);
      const k = Math.exp(-1.3 * dt);
      for (let i = 0; i < N; i++) {
        S.e[i] *= Math.exp(-dt * .9); S.peso[i] += (alvo[i] - S.peso[i]) * Math.min(1, dt * 1.6);
        if (g.mouse) { const m = [g.mouse[0] / g.w / .465, g.mouse[1] / g.h / .465], d = dist(m, S.p[i]); if (d < .4) for (const n of [0, 1]) F[i][n] += (m[n] - S.p[i][n]) * .5; }
        for (const n of [0, 1]) { S.v[i][n] = (S.v[i][n] + F[i][n] * dt) * k; S.p[i][n] += S.v[i][n] * dt; }
      }
      S.fila.forEach((f) => { f.em -= dt; });
      const prontos = S.fila.filter((f) => f.em <= 0); S.fila = S.fila.filter((f) => f.em > 0);
      for (const { i } of prontos) {
        const crescendo = S.l.filter((l) => !l.chegou).length;
        const n = S.l.length > 62 || crescendo > 12 ? (crescendo < 3 ? 1 : 0) : crescendo < 7 ? 3 : 2;
        const ja = new Set(S.l.flatMap((l) => (l.a === i ? [l.b] : l.b === i ? [l.a] : [])));
        S.p.map((p, j) => ({ j, d: dist(p, S.p[i]) })).filter((o) => o.j !== i && !ja.has(o.j) && o.d < .75)
          .map((o) => ({ ...o, n: o.d + (pontos[o.j].eixo === pontos[i].eixo ? .24 : 0) + S.peso[o.j] * .07 + S.r() * .2 }))
          .sort((x, y) => x.n - y.n).slice(0, n)
          .forEach((o) => S.l.push({ a: i, b: o.j, s: -S.r() * .5, cresce: 1.1 + o.d * 1.8, vida: 11 + S.r() * 9, arco: (S.r() - .5) * .55, chegou: false }));
        S.e[i] = Math.max(S.e[i], n ? .8 : 0);
      }
      if (!S.fila.length && !S.l.some((l) => !l.chegou)) S.fila.push({ i: Math.floor(S.r() * N), em: .1 });
    },
    // Ao voltar de outra cena, os pontos partem de onde estão e as ligações renascem das cinco vozes.
    renasce(P, g, demora) {
      const S = brotar.inicia(), giro = Math.random() * TAU; S.r = sorteio(Math.floor(giro * 999));
      S.p = P.map((p) => [p[0] / g.w / .465, p[1] / g.h / .465]);
      const lugar = aproxima(S.p, base, (i, j) => (pontos[i].eixo === pontos[j].eixo ? 0 : .12));
      S.base = lugar.map((j) => base[j]); S.fila = VOZES.map((i) => ({ i, em: demora[i] + .3 })); g.S.inicial = S;
    },
    pos: (i, t, g) => naTela(g.S.inicial.p[i], g),
    linhas(c, P, t, g, a) {
      for (const l of g.S.inicial.l) {
        if (l.s <= 0) continue;
        const A = P[l.a], B = P[l.b], M = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * l.arco, (A[1] + B[1]) / 2 + (B[0] - A[0]) * l.arco];
        const h = suave(l.s / l.cresce), k = suave((l.s - l.vida) / 3), novo = 1 - suave((l.s - l.cresce) / 3);
        if (h - k < .01) continue;
        c.strokeStyle = degrade(c, g, A, B, l.a, l.b); c.globalAlpha = a * mistura(.42, .95, novo); c.lineWidth = mistura(1, 2.3, novo) * g.z;
        const u = pedaco(c, A, M, B, k, h);
        if (h < 1) { c.globalAlpha = a; c.fillStyle = g.cor.eixos[pontos[l.a].eixo]; c.beginPath(); c.arc(u[0], u[1], 3 * g.z, 0, TAU); c.fill(); }
      }
      c.globalAlpha = 1;
    },
    brilho: (i, t, P, g) => limita(g.S.inicial.e[i]),
    raio: (i, g) => .62 + Math.min(1.3, g.S.inicial.peso[i] * .15)
  };

  /* ---------- Design: reorganizar ---------- */
  const COL = 7, LIN = 6, PASSO = 4.6;
  const malha = {
    pos(i, t, g) {
      const col = i % COL, lin = Math.floor(i / COL);
      const u = col / (COL - 1) * 2 - 1, v = lin / (LIN - 1) * 2 - 1;
      let x = u * g.w * .43 + Math.sin(v * 2.1 + t * .13) * g.w * .025;
      let y = v * g.h * .3 + Math.sin(u * 2.5 + v * .9 + t * .16) * g.h * .06 - u * g.h * .07;
      const k = Math.floor(t / PASSO);
      for (let e = k; e > k - 3; e--) {
        const o = mudanca(e), d = Math.hypot(col - o.col, lin - o.lin);
        const s = t - e * PASSO - d * .32; // a mudança chega depois a quem está mais longe
        const forca = suave(s / 2) * (1 - suave((s - 5.6) / 5)) * Math.exp(-d * d / 2.6);
        x += o.x * g.m * forca; y += o.y * g.m * forca;
      }
      if (g.puxa) {
        const d = Math.hypot(x - g.puxa[0], y - g.puxa[1]), f = Math.exp(-((d / (g.m * .2)) ** 2)) * .45 * g.puxa[2];
        x += (g.puxa[0] - x) * f; y += (g.puxa[1] - y) * f;
      }
      // Perto da borda, o deslocamento perde força para nada sair da tela.
      const b = g.w * .42, f = g.w * .055;
      if (Math.abs(x) > b) x = Math.sign(x) * (b + f * Math.tanh((Math.abs(x) - b) / f));
      return [x, y];
    },
    linhas(c, P, t, g, a) {
      const em = (col, lin) => P[lin * COL + col];
      for (let l = 0; l < LIN; l++) {
        const fio = Array.from({ length: COL }, (_, k) => em(k, l));
        risco(c, g, a * .74, 1.25); curva(c, fio);
        if (l < LIN - 1) for (const q of [.2, .4, .6, .8]) {
          risco(c, g, a * (l % 2 ? .1 : .27), .8);
          curva(c, fio.map((p, k) => { const b = em(k, l + 1); return [mistura(p[0], b[0], q), mistura(p[1], b[1], q)]; }));
        }
      }
      c.setLineDash([1.5, 5]);
      for (let k = 0; k < COL; k++) { risco(c, g, a * .6, 1.1); curva(c, Array.from({ length: LIN }, (_, l) => em(k, l))); }
      c.setLineDash([]);
    },
    brilho(i, t) {
      let b = 0; const k = Math.floor(t / PASSO);
      for (let e = k; e > k - 2; e--) {
        const o = mudanca(e), s = t - e * PASSO;
        const d = Math.hypot(i % COL - o.col, Math.floor(i / COL) - o.lin);
        b = Math.max(b, Math.exp(-(((s - .7 - d * .5) / .7) ** 2)) * Math.exp(-d * d / 5));
      }
      return b;
    }
  };
  function mudanca(e) {
    const ang = acaso(e + 400) * TAU, f = .13 + acaso(e + 500) * .04;
    return { col: 1 + Math.floor(acaso(e + 200) * 5), lin: 1 + Math.floor(acaso(e + 300) * 4), x: Math.cos(ang) * f, y: Math.sin(ang) * f };
  }

  /* ---------- Tecnologia digital: circular ---------- */
  const ROTAS = [
    [[0, 6], [2, 6], [4, 4], [6, 4], [8, 2], [10, 2], [12, 0]],
    [[0, 2], [2, 2], [4, 4], [6, 6], [8, 6], [10, 4], [12, 4]],
    [[2, 8], [4, 8], [6, 6], [8, 4], [10, 2], [12, 0]],
    [[2, 0], [4, 0], [6, 2], [8, 2], [10, 2], [12, 0]],
    [[12, 8], [10, 8], [8, 6], [6, 6], [4, 4], [2, 6], [0, 6]],
    [[0, 2], [2, 2], [4, 4], [4, 2], [6, 0], [8, 0], [10, 2]]
  ];
  const TRECHOS = new Map(); // cada trecho e quantas rotas passam por ele
  const chave = (a, b) => [a, b].map(String).sort().join('|');
  const soma = (a, b, n) => { const k = chave(a, b), e = TRECHOS.get(k) || { a, b, uso: 0 }; e.uso += n; TRECHOS.set(k, e); };
  ROTAS.forEach((r) => r.slice(1).forEach((p, i) => soma(r[i], p, 1)));
  [[[6, 2], [6, 4]], [[6, 4], [8, 4]], [[8, 4], [10, 4]]].forEach(([a, b]) => soma(a, b, 0)); // ligações que abrem e fecham
  const lugares = Array(N).fill(null);
  {
    const centrais = [[4, 4], [10, 2], [6, 6], [8, 4], [6, 2]], vistos = new Set(centrais.map(String)), resto = [];
    VOZES.forEach((v, k) => { lugares[v] = centrais[k]; });
    const poe = (p) => { if (!vistos.has(String(p))) { vistos.add(String(p)); resto.push(p); } };
    ROTAS.flat().forEach(poe); TRECHOS.forEach((e) => { poe(e.a); poe(e.b); });
    [...TRECHOS.values()].sort((x, y) => y.uso - x.uso).forEach((e) => poe([(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]));
    for (let i = 0; i < N; i++) if (!lugares[i]) lugares[i] = resto.shift();
  }
  const SINAIS = ROTAS.flatMap((rota, r) => [0, 1].map((k) => ({ rota, inicio: (r * .37 + k * .5) % 1 })));
  const sinal = (s, t) => {
    const n = s.rota.length - 1, vida = n + 2; // pequena pausa entre uma passagem e outra
    return ((t * .62 / vida + s.inicio) % 1) * vida;
  };
  const naRota = (rota, s) => {
    const n = rota.length - 1; s = limita(s, 0, n);
    const k = Math.min(n - 1, Math.floor(s)), f = s - k, e = mistura(f, suave(f), .7);
    return [mistura(rota[k][0], rota[k + 1][0], e), mistura(rota[k][1], rota[k + 1][1], e)];
  };
  const escala = (g) => Math.min(g.w * .9 / 12, g.h * .84 / 8);
  const grade = (p, g) => { const e = escala(g); return [(p[0] - 6) * e, (p[1] - 4) * e]; };
  const circuito = {
    pos: (i, t, g) => grade(lugares[i], g),
    linhas(c, P, t, g, a) {
      TRECHOS.forEach((e) => {
        const A = grade(e.a, g), B = grade(e.b, g);
        if (e.uso) risco(c, g, a * (.24 + e.uso * .13), .8 + e.uso * .55);
        else { c.setLineDash([1.5, 5]); risco(c, g, a * (.35 + .35 * Math.sin(t * .5 + e.a[0])), 1.1); }
        traco(c, [A, B]); c.setLineDash([]);
      });
      for (const s of SINAIS) {
        const p = sinal(s, t), n = s.rota.length - 1;
        if (p > n + .9) continue;
        const forca = suave(p / .4) * (1 - suave((p - n) / .9));
        for (let k = 0; k < 9; k++) {
          risco(c, g, a * forca * (1 - k / 9), 2.6 - k * .15);
          traco(c, [grade(naRota(s.rota, p - k * .09), g), grade(naRota(s.rota, p - (k + 1) * .09), g)]);
        }
        const h = grade(naRota(s.rota, p), g);
        c.fillStyle = `rgba(${g.cor.linha},${a * forca})`; c.beginPath(); c.arc(h[0], h[1], 3.1 * g.z, 0, TAU); c.fill();
      }
    },
    brilho(i, t, P, g) {
      let b = 0;
      for (const s of SINAIS) {
        const p = sinal(s, t); if (p > s.rota.length - 1) continue;
        const q = naRota(s.rota, p);
        b = Math.max(b, 1 - Math.hypot(q[0] - lugares[i][0], q[1] - lugares[i][1]) / .7);
      }
      if (g.mouse) b = Math.max(b, 1 - Math.hypot(P[i][0] - g.mouse[0], P[i][1] - g.mouse[1]) / (g.m * .12));
      return limita(b);
    }
  };

  /* ---------- Educação linguística: responder ---------- */
  const falas = [[-.56, -.36], [.2, -.52], [.62, .1], [.16, .5], [-.4, .42]];
  const ORDEM = [0, 3, 1, 4, 2];
  const lugarDaVoz = (k, t, g) => [falas[k][0] / .62 * (g.w * .5 - g.m * .25) + Math.sin(t * .17 + k * 2) * g.m * .012,
                                    falas[k][1] / .52 * (g.h * .5 - g.m * .25) + Math.cos(t * .15 + k) * g.m * .012];
  const orbita = (i) => (i % 2 ? .13 : .205) + (Math.floor(i / 5) % 3) * .012;
  // A onda de uma voz viaja até a próxima; a resposta começa quando ela chega.
  function conversa(t, g) {
    const v = g.m * .19, tempos = []; let soma = 0;
    ORDEM.forEach((k, n) => {
      const A = lugarDaVoz(k, 0, g), B = lugarDaVoz(ORDEM[(n + 1) % 5], 0, g);
      tempos.push(soma); soma += Math.hypot(A[0] - B[0], A[1] - B[1]) / v;
    });
    const ondas = [];
    ORDEM.forEach((k, n) => {
      const s = ((t - tempos[n]) % soma + soma) % soma;
      for (let q = 0; q < 3; q++) {
        const r = (s - q * .34) * v, fim = g.m * .62;
        if (r > 0 && r < fim) ondas.push({ k, n, r, f: (1 - r / fim) * [1, .6, .35][q], centro: lugarDaVoz(k, t, g) });
      }
    });
    return ondas;
  }
  const dialogo = {
    pos(i, t, g) {
      const v = VOZES.indexOf(i);
      if (v >= 0) return lugarDaVoz(v, t, g);
      const k = i % 5, c = lugarDaVoz(k, t, g), r = orbita(i) * g.m;
      const a = acaso(i + 700) * .5 + Math.floor(i / 5) * TAU / 9 + t * (k % 2 ? .035 : -.03);
      return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    },
    linhas(c, P, t, g, a) {
      for (let k = 0; k < 5; k++) {
        const o = P[VOZES[k]];
        c.setLineDash([1.5, 5]);
        for (const r of [.13, .205]) { risco(c, g, a * .42, 1); c.beginPath(); c.arc(o[0], o[1], r * g.m, 0, TAU); c.stroke(); }
        c.setLineDash([]);
      }
      ORDEM.forEach((k, n) => {
        const A = P[VOZES[k]], B = P[VOZES[ORDEM[(n + 1) % 5]]], dx = B[0] - A[0], dy = B[1] - A[1];
        risco(c, g, a * .34, 1); c.beginPath(); c.moveTo(...A);
        c.quadraticCurveTo((A[0] + B[0]) / 2 - dy * .16, (A[1] + B[1]) / 2 + dx * .16, ...B); c.stroke();
      });
      for (const o of g.ondas) {
        // A onda se apaga antes de tocar a borda da tela.
        for (let q = 0; q < 60; q++) {
          const b = q / 60 * TAU, x = o.centro[0] + Math.cos(b) * o.r, y = o.centro[1] + Math.sin(b) * o.r;
          const borda = suave(Math.min(g.w / 2 - Math.abs(x), g.h / 2 - Math.abs(y)) / (g.m * .14));
          if (borda < .02) continue;
          risco(c, g, a * o.f * .85 * borda, 1.5); c.lineCap = 'butt';
          c.beginPath(); c.arc(o.centro[0], o.centro[1], o.r, b, b + TAU / 60 + .004); c.stroke();
        }
        c.lineCap = 'round';
      }
    },
    brilho(i, t, P, g) {
      let b = 0; const v = VOZES.indexOf(i);
      for (const o of g.ondas) {
        if (v >= 0 && o.k === v) b = Math.max(b, 1 - o.r / (g.m * .2));
        const d = Math.hypot(P[i][0] - o.centro[0], P[i][1] - o.centro[1]);
        if (v < 0 || o.k !== v) b = Math.max(b, Math.exp(-(((d - o.r) / (g.m * .03)) ** 2)) * Math.sqrt(o.f));
      }
      return limita(b);
    }
  };

  const CENAS = { inicial: brotar, design: malha, 'tecnologia-digital': circuito, 'educacao-linguistica': dialogo };
  const EIXO = { design: 0, 'tecnologia-digital': 1, 'educacao-linguistica': 2 };

  // Dá a cada ponto o lugar mais próximo na cena seguinte: ninguém atravessa a tela sem motivo.
  // Devolve, para cada ponto, o número do lugar que ele ocupa.
  function aproxima(de, para, extra = () => 0) {
    const lugar = de.map((_, i) => i), custo = (i, j) => (de[i][0] - para[j][0]) ** 2 + (de[i][1] - para[j][1]) ** 2 + extra(i, j);
    for (let volta = 0, trocou = true; trocou && volta < 40; volta++) {
      trocou = false;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const a = lugar[i], b = lugar[j];
        if (custo(i, b) + custo(j, a) < custo(i, a) + custo(j, b) - 1e-6) { lugar[i] = b; lugar[j] = a; trocou = true; }
      }
    }
    return lugar;
  }

  /* ---------- Traço comum ---------- */
  function risco(c, g, a, l) { c.strokeStyle = `rgba(${g.cor.linha},${limita(a)})`; c.lineWidth = l * g.z; }
  function traco(c, ps) { c.beginPath(); c.moveTo(...ps[0]); for (let i = 1; i < ps.length; i++) c.lineTo(...ps[i]); c.stroke(); }
  function curva(c, p) {
    c.beginPath(); c.moveTo(...p[0]);
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d;
      c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, ...d);
    }
    c.stroke();
  }

  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

  function Sistema (tela, { cena = 'inicial', tom = 'escuro' } = {}) {
    const c = tela.getContext('2d'), paleta = () => (tom !== 'claro' ? ESCURO : document.documentElement.dataset.tema === 'escuro' ? NOTURNO : CLARO);
    let cor = paleta();
    const g = { w: 0, h: 0, m: 0, z: 1, cor, mouse: null, puxa: null, ondas: [], S: {} };
    // Cenas com memória começam já em andamento.
    const prepara = (n) => { if (CENAS[n].inicia && !g.S[n]) { g.S[n] = CENAS[n].inicia(); for (let k = 0; k < 700; k++) CENAS[n].avanca(g.S[n], .05, { w: 1, h: 1 }); } };
    let atual = cena, antes = cena, t = 7.4, mudou = -99, antesT = 0, onda = null, quadro = 0, visivel = false, pausado = menosMovimento.matches, espera = 0;

    // Na página inicial, a passagem de uma cena a outra é uma frente que parte da palavra do eixo.
    // Cada ponto só se move quando ela chega; as linhas antigas se desfazem ali e as novas se formam logo atrás.
    const FRENTE = 2.6, ATRASO = .45, ANDAR = 1.6, MESMO = pontos.map((_, i) => i);
    let lugarA = MESMO, lugarB = MESMO, ultimos = null;
    const porLugar = (P, lugar) => { const q = []; lugar.forEach((l, i) => { q[l] = P[i]; }); return q; };
    const raioDaFrente = (s) => onda.perto + (onda.longe - onda.perto) * s / FRENTE;
    function comeca(de, para, origem) {
      const O = origem || [-g.w / 2, 0], cantos = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => dist(O, [x * g.w / 2, y * g.h / 2]));
      const fora = [Math.max(0, Math.abs(O[0]) - g.w / 2), Math.max(0, Math.abs(O[1]) - g.h / 2)];
      onda = { O, perto: Math.hypot(...fora), longe: Math.max(...cantos) };
      onda.demora = ultimos.map((p) => limita((dist(p, O) - onda.perto) / (onda.longe - onda.perto)) * FRENTE);
      lugarA = lugarB;
      onda.resto = ultimos.map((p, i) => { const q = CENAS[de].pos(lugarA[i], t, g); return [p[0] - q[0], p[1] - q[1]]; });
      if (para === 'inicial') { brotar.renasce(ultimos, g, onda.demora); lugarB = MESMO; return; }
      const alvo = pontos.map((_, i) => CENAS[para].pos(i, t + 2, g)), livre = para === 'design';
      lugarB = aproxima(ultimos, alvo, (i, j) => (livre || VOZES.includes(i) === VOZES.includes(j) ? 0 : 1e9));
    }
    function recorta(raio, dentro) {
      c.beginPath(); if (!dentro) c.rect(-g.w / 2, -g.h / 2, g.w, g.h);
      c.arc(onda.O[0], onda.O[1], Math.max(0, raio), 0, TAU); c.clip('evenodd');
    }
    const corDa = (nome) => (EIXO[nome] === undefined ? cor : { ...cor, linha: [1, 3, 5].map((k) => parseInt(cor.eixos[EIXO[nome]].slice(k, k + 2), 16)).join() });
    function desenhaInicio() {
      prepara('inicial');
      const A = CENAS[antes], B = CENAS[atual], s = t - mudou, passa = antes !== atual;
      g.ondas = atual === 'educacao-linguistica' || antes === 'educacao-linguistica' ? conversa(t, g) : [];
      const K = pontos.map((_, i) => (passa ? suave((s - onda.demora[i]) / ANDAR) : 1));
      const P = pontos.map((_, i) => {
        const b = B.pos(lugarB[i], t, g), k = K[i]; if (k >= 1) return b;
        const a = A.pos(lugarA[i], t, g); return [mistura(a[0] + onda.resto[i][0], b[0], k), mistura(a[1] + onda.resto[i][1], b[1], k)];
      });
      ultimos = P; const PA = porLugar(P, lugarA), PB = porLugar(P, lugarB);
      if (passa && s < FRENTE) { c.save(); recorta(raioDaFrente(s), false); g.cor = corDa(antes); A.linhas(c, PA, t, g, 1); c.restore(); }
      c.save(); if (passa && atual !== 'inicial' && s < FRENTE + ATRASO) recorta(raioDaFrente(s - ATRASO), true);
      g.cor = corDa(atual); B.linhas(c, PB, t, g, 1); c.restore(); g.cor = cor;
      const apaga = (nome, p) => (EIXO[nome] !== undefined && p.eixo !== EIXO[nome] ? .42 : 1);
      pontos.forEach((p, i) => {
        const k = K[i], de = (f, x) => (k < 1 ? mistura(f(A, lugarA[i], PA), f(B, lugarB[i], PB), k) : f(B, lugarB[i], PB)) * x;
        ponto(p, P[i], de((C, l, Q) => C.brilho(l, t, Q, g), 1), de((C, l) => (C.raio ? C.raio(l, g) : 1), 1), 1, cor.eixos[p.eixo], mistura(apaga(antes, p), apaga(atual, p), k));
      });
    }

    function desenha() {
      if (!g.w) return;
      if (cena === 'inicial') { limpa(); desenhaInicio(); return; }
      prepara(antes); prepara(atual);
      const A = CENAS[antes], B = CENAS[atual], s = t - mudou, total = suave(s / 2.1);
      g.ondas = atual === 'educacao-linguistica' || antes === 'educacao-linguistica' ? conversa(t, g) : [];
      const P = pontos.map((_, i) => {
        const b = B.pos(i, t, g), k = suave((s - (i % 7) * .06) / 1.7);
        if (k >= 1) return b;
        const a = A.pos(i, t, g); return [mistura(a[0], b[0], k), mistura(a[1], b[1], k)];
      });
      limpa();
      if (total < 1 && antes !== atual) A.linhas(c, P, t, g, suave(1 - s / .9));
      B.linhas(c, P, t, g, antes === atual ? 1 : suave((s - .7) / 1.2));
      const foco = EIXO[atual];
      pontos.forEach((p, i) => {
        const b = B.brilho(i, t, P, g) * total, fd = mistura(A.fundura ? A.fundura(i, t, g) : 1, B.fundura ? B.fundura(i, t, g) : 1, total);
        const tam = mistura(A.raio ? A.raio(i, g) : 1, B.raio ? B.raio(i, g) : 1, total);
        ponto(p, P[i], b, tam, fd, p.eixo === foco ? cor.proprio : cor.eixos[p.eixo], 1);
      });
    }
    function limpa() {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height);
      c.setTransform(g.d, 0, 0, g.d, tela.width / 2, tela.height / 2);
      c.lineCap = 'round'; c.lineJoin = 'round';
    }
    function ponto(p, [x, y], b, tam, fd, tinta, forca) {
      const r = p.raio * tam * g.z * (1 + b * .28) * mistura(.55, 1, fd);
      c.fillStyle = c.strokeStyle = tinta; c.globalAlpha = forca * mistura(.5, 1, fd);
      c.beginPath(); c.arc(x, y, r, 0, TAU);
      if (p.vazado) {
        // O miolo do anel esconde as linhas que passam por baixo.
        if (cor.fundo) { const f = c.fillStyle; c.fillStyle = cor.fundo; c.fill(); c.fillStyle = f; }
        else { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; c.fill(); c.restore(); }
        if (b > .02) { const q = c.globalAlpha; c.globalAlpha = q * b * .8; c.fill(); c.globalAlpha = q; }
        c.lineWidth = 1.5 * g.z; c.stroke();
      } else c.fill();
      if (b > .03 || p.raio * tam > 8) {
        c.globalAlpha *= p.raio * tam > 8 ? .28 + b * .4 : b * .6;
        c.lineWidth = g.z; c.beginPath(); c.arc(x, y, r + (3 + b * 6) * g.z, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;
    }
    function passo(ms) {
      quadro = 0; if (!visivel || pausado) return;
      const dt = Math.min(.05, (ms - antesT) / 1000 || 0); antesT = ms; t += dt;
      for (const n of new Set([antes, atual])) if (g.S[n]) CENAS[n].avanca(g.S[n], dt, g);
      if (t - mudou > (cena === 'inicial' ? FRENTE + ANDAR : 3)) antes = atual;
      if (g.mouse && atual === 'design') {
        const p = g.puxa || (g.puxa = [...g.mouse, 0]);
        p[0] += (g.mouse[0] - p[0]) * .08; p[1] += (g.mouse[1] - p[1]) * .08; p[2] += (1 - p[2]) * .06;
      } else if (g.puxa) { g.puxa[2] *= .94; if (g.puxa[2] < .01) g.puxa = null; }
      desenha(); quadro = requestAnimationFrame(passo);
    }
    function anda() { if (!quadro && visivel && !pausado) { antesT = performance.now(); quadro = requestAnimationFrame(passo); } }
    function mede() {
      const r = tela.getBoundingClientRect(); if (!r.width || !r.height) return;
      g.d = Math.min(devicePixelRatio || 1, 2); g.w = r.width; g.h = r.height; g.m = Math.min(r.width, r.height * 1.15);
      g.z = limita(g.m / 520, .62, 1.12);
      tela.width = Math.round(r.width * g.d); tela.height = Math.round(r.height * g.d); desenha();
    }
    const obsTamanho = new ResizeObserver(mede); obsTamanho.observe(tela);
    const obsVista = new IntersectionObserver((e) => { visivel = e[e.length - 1].isIntersecting; anda(); }); obsVista.observe(tela);
    tela.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = tela.getBoundingClientRect(); g.mouse = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
    });
    tela.addEventListener('pointerleave', () => { g.mouse = null; });

    document.addEventListener('tema', () => { cor = g.cor = paleta(); desenha(); });

    const api = {
      cena(nome, origem) {
        if (nome === atual) return;
        if (cena === 'inicial' && ultimos) comeca(atual, nome, origem);
        antes = atual; atual = nome; mudou = pausado ? -99 : t; g.puxa = null; if (pausado) { antes = atual; desenha(); }
      },
      // Ao abrir a página de um eixo, os pontos saem da rede da página inicial e assumem a relação do eixo.
      chega() {
        clearTimeout(espera); if (pausado) return;
        antes = atual = 'inicial'; espera = setTimeout(() => api.cena(cena), 650);
      },
      pausa(v) { pausado = v; if (v) { clearTimeout(espera); if (cena !== 'inicial') atual = cena; antes = atual; mudou = -99; desenha(); } else anda(); }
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
  const ROTAS_DOS_EIXOS = {
    design: 'design', 'tecnologia-digital': 'tecnologia-digital', 'digital-technology': 'tecnologia-digital',
    'educacao-linguistica': 'educacao-linguistica', 'language-education': 'educacao-linguistica'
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

    if (cena !== 'inicial') { arte.chega(); return; }

    // Na página inicial, a rede vira onda, a onda vira circuito, o circuito vira conversa
    // e da conversa nascem as ligações de uma nova rede. A mudança parte sempre da palavra do eixo.
    // Os links chegam depois, por home-content.js; por isso a escuta fica na lista.
    const lista = document.querySelector('[data-home-keywords]'); if (!lista) return;
    const CICLO = [['inicial', 9], ['design', 11], ['tecnologia-digital', 11], ['educacao-linguistica', 13]];
    let etapa = 0, segundos = 0, escolhido = false, volta = 0, palavra = null;
    const eixoDe = (a) => (a ? ROTAS_DOS_EIXOS[a.pathname.split('/').filter(Boolean).pop()] || null : null);
    const vai = (nome) => {
      const nova = [...lista.querySelectorAll('a')].find((a) => eixoDe(a) === nome) || null, sinal = nova || palavra;
      let origem = null;
      if (sinal) {
        const p = (sinal.querySelector('i') || sinal).getBoundingClientRect(), r = tela.getBoundingClientRect();
        origem = [p.left + p.width / 2 - r.left - r.width / 2, p.top + p.height / 2 - r.top - r.height / 2];
      }
      if (palavra) palavra.classList.remove('esta-em-cena');
      if (nova) nova.classList.add('esta-em-cena');
      palavra = nova; arte.cena(nome, origem);
    };
    setInterval(() => {
      if (escolhido || pausado || document.hidden) return;
      segundos += 1; if (segundos < CICLO[etapa][1]) return;
      segundos = 0; etapa = (etapa + 1) % CICLO.length; vai(CICLO[etapa][0]);
    }, 1000);

    // Sob o mouse ou o foco, a palavra chama a sua forma; depois o ciclo segue dali.
    const entra = (alvo) => {
      const e = eixoDe(alvo.closest && alvo.closest('a')); if (!e) return;
      clearTimeout(volta); escolhido = true; etapa = CICLO.findIndex(([n]) => n === e); segundos = 0; vai(e);
    };
    const sai = () => { clearTimeout(volta); volta = setTimeout(() => { escolhido = false; }, 500); };
    lista.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') entra(e.target); });
    lista.addEventListener('pointerout', sai);
    lista.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) entra(e.target); });
    lista.addEventListener('focusout', sai);
  });
})();
