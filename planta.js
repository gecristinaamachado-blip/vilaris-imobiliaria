/* Planta ilustrativa: desenha o imóvel cômodo a cômodo conforme as escolhas. Medidas em metros (1 unidade = 1 m). */
(() => {
  const COR = {
    parede: "#3a0a16", madeira: "#dcbf94", veio: "#cda97a", ladrilho: "#ece3d3", junta: "#d8cab4", banho: "#d3dedb",
    deck: "#c9a273", piso: "#ded3bf", grama: "#bcc59c", quadra: "#c98f6b", mato: "#8fa072", agua: "#7db3bb", brilho: "#b5d8da", areia: "#ead9b4",
    movel: "#fffaf0", traco: "#7b5140", bordo: "#7a1530", metal: "#a99c8c", texto: "#3a0a16", risco: "#fffaf0",
  };
  const CLARO = "#faf7f2"; // linhas direto sobre o azul da prancha
  const n = (x) => +x.toFixed(3);
  const ret = (x, y, w, h, cor, r = 0.06, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${cor}" ${extra}/>`;
  const mov = (x, y, w, h, r = 0.08, cor = COR.movel) => ret(x, y, w, h, cor, r, `stroke="${COR.traco}" stroke-width=".04"`);
  const cir = (x, y, r, cor = COR.movel) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${cor}" stroke="${COR.traco}" stroke-width=".04"/>`;
  const lin = (x1, y1, x2, y2, cor = COR.traco, e = 0.04) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${cor}" stroke-width="${e}" fill="none"/>`;
  const verde = (x, y, r) => cir(x, y, r, COR.mato) + cir(x + r * 0.3, y - r * 0.2, r * 0.45, COR.grama);
  const mesa = (x, y, w, h, lugares) => {
    let s = "";
    for (let i = 0; i < lugares; i++) { const cx = x + (w * (i + 0.5)) / lugares; s += mov(cx - 0.2, y - 0.36, 0.4, 0.34) + mov(cx - 0.2, y + h + 0.02, 0.4, 0.34); }
    return s + mov(x, y, w, h, 0.1);
  };
  const redonda = (x, y) => [0, 1, 2, 3].map((i) => cir(x + 0.68 * Math.cos(i * 1.571 + 0.785), y + 0.68 * Math.sin(i * 1.571 + 0.785), 0.2)).join("") + cir(x, y, 0.46);

  /* Mobília de cada cômodo */
  const MOVEIS = {
    quarto: (x, y, w, h) => {
      const cama = Math.min(1.7, w - 1.3), cx = x + w / 2 - cama / 2;
      const arm = Math.min(2, w - 1.5);
      return mov(cx - 0.5, y + 0.3, 0.42, 0.42) + mov(cx + cama + 0.08, y + 0.3, 0.42, 0.42) + mov(cx, y + 0.24, cama, 2) +
        mov(cx + 0.1, y + 0.34, cama / 2 - 0.15, 0.4) + mov(cx + cama / 2 + 0.05, y + 0.34, cama / 2 - 0.15, 0.4) +
        ret(cx + 0.03, y + 1.45, cama - 0.06, 0.55, COR.bordo, 0.04) + mov(x + w - arm - 0.15, y + h - 0.68, arm, 0.52, 0.03) + lin(x + w - arm / 2 - 0.15, y + h - 0.68, x + w - arm / 2 - 0.15, y + h - 0.16);
    },
    closet: (x, y, w, h) => mov(x + 0.15, y + 0.15, 0.5, h - 1.6, 0.03) + mov(x + w - 0.65, y + 0.15, 0.5, h - 1.6, 0.03) + mov(x + w / 2 - 0.25, y + 0.9, 0.5, 0.9),
    banho: (x, y, w, h) => ret(x + 0.12, y + 0.12, w - 0.24, 1.05, COR.brilho, 0.04, `stroke="${COR.traco}" stroke-width=".04"`) + cir(x + w / 2, y + 0.62, 0.13, COR.metal) +
      (h > 2.5 ? mov(x + 0.14, y + 1.42, 0.2, 0.5) + `<ellipse cx="${n(x + 0.6)}" cy="${n(y + 1.67)}" rx=".3" ry=".22" fill="${COR.movel}" stroke="${COR.traco}" stroke-width=".04"/>` + mov(x + w - 0.62, y + 1.35, 0.5, 0.95, 0.04) + cir(x + w - 0.37, y + 1.82, 0.16, COR.brilho) : ""),
    cozinha: (x, y, w, h) => mov(x + 0.12, y + 0.12, w - 0.24, 0.6, 0.03) + mov(x + 0.12, y + 0.72, 0.6, h - 1.9, 0.03) + mov(x + w - 0.85, y + 0.12, 0.72, 0.7, 0.04, COR.metal) +
      ret(x + 1.05, y + 0.22, 0.65, 0.38, COR.brilho, 0.08, `stroke="${COR.traco}" stroke-width=".04"`) + cir(x + 0.32, y + 1.5, 0.11, COR.metal) + cir(x + 0.32, y + 1.86, 0.11, COR.metal) + cir(x + 0.58, y + 1.68, 0.09, COR.metal) +
      mov(x + 1.35, y + 1.75, w - 1.95, 0.75, 0.06) + cir(x + 1.7, y + 2.8, 0.18) + cir(x + w - 1, y + 2.8, 0.18),
    sala: (x, y, w, h) => {
      const m = x + w - 3;
      return ret(x + 0.55, y + 0.95, 3, 2.3, COR.bordo, 0.05, 'opacity=".22"') + mov(x + 0.35, y + 0.45, 2.7, 0.9, 0.18) + mov(x + 0.35, y + 1.3, 0.9, 1.45, 0.18) + mov(x + 1.75, y + 1.8, 1.05, 0.65) +
        mov(x + 0.7, y + h - 1.05, 2.2, 0.32, 0.03) + mesa(m + 0.35, y + 1.55, 2, 0.95, 3) + verde(x + w - 0.5, y + 0.5, 0.3);
    },
    lavabo: (x, y, w, h) => mov(x + w / 2 - 0.4, y + 0.14, 0.8, 0.45, 0.04) + cir(x + w / 2, y + 0.36, 0.15, COR.brilho) + mov(x + 0.14, y + 1.5, 0.2, 0.5) + `<ellipse cx="${n(x + 0.6)}" cy="${n(y + 1.75)}" rx=".3" ry=".22" fill="${COR.movel}" stroke="${COR.traco}" stroke-width=".04"/>`,
    escada: (x, y, w, h) => { let s = mov(x + 0.3, y + 0.2, w - 0.6, h - 1.7, 0.02); for (let i = 1; i < 10; i++) s += lin(x + 0.3, y + 0.2 + ((h - 1.7) * i) / 10, x + w - 0.3, y + 0.2 + ((h - 1.7) * i) / 10); return s; },
    varanda: (x, y, w, h) => verde(x + 0.6, y + 0.6, 0.34) + cir(x + 2, y + 1.05, 0.36) + mov(x + 1.05, y + 0.75, 0.6, 0.62, 0.16) + mov(x + 2.42, y + 0.75, 0.6, 0.62, 0.16) + verde(x + w - 0.6, y + h - 0.6, 0.34),
    gourmet: (x, y, w, h) => verde(x + 0.6, y + 0.6, 0.34) + mesa(x + 1.5, y + 0.6, 2.7, 0.85, 4) + mov(x + w - 3.1, y + 0.14, 2.9, 0.62, 0.03) + mov(x + w - 1.25, y + 0.1, 0.95, 0.72, 0.04, COR.bordo) + lin(x + w - 1.1, y + 0.35, x + w - 0.45, y + 0.35, COR.risco) + lin(x + w - 1.1, y + 0.55, x + w - 0.45, y + 0.55, COR.risco) + ret(x + w - 2.8, y + 0.26, 0.6, 0.36, COR.brilho, 0.08),
    piscina: (x, y, w, h) => ret(x + 0.5, y + 0.45, w - 1, h - 2.2, COR.agua, 0.35, `stroke="${COR.risco}" stroke-width="0.16"`) + [0.3, 0.55, 0.8].map((k, i) => `<path d="M${n(x + 1 + i * 0.5)} ${n(y + 0.45 + (h - 2.2) * k)}q.35 -.18 .7 0t.7 0t.7 0" stroke="${COR.brilho}" stroke-width=".07" fill="none"/>`).join("") + mov(x + w - 2.6, y + h - 1.5, 1.5, 0.55, 0.1) + mov(x + 0.6, y + h - 1.5, 1.5, 0.55, 0.1),
    academia: (x, y, w, h) => [0, 1].map((i) => mov(x + 0.4 + i * 1.15, y + 0.35, 0.8, 1.8, 0.1, COR.metal) + mov(x + 0.5 + i * 1.15, y + 0.7, 0.6, 1.3, 0.04)).join("") + lin(x + w - 1.5, y + 0.8, x + w - 0.3, y + 0.8, COR.parede, 0.08) + cir(x + w - 1.4, y + 0.8, 0.2, COR.bordo) + cir(x + w - 0.4, y + 0.8, 0.2, COR.bordo) + mov(x + w - 1.15, y + 1.2, 0.5, 1.2, 0.08),
    kids: (x, y, w, h) => ret(x + 0.4, y + 0.4, w - 0.8, h - 1.9, COR.brilho, 0.4) + cir(x + 1.1, y + 1.1, 0.42, COR.areia) + mov(x + 1.9, y + 0.8, 1.2, 0.5, 0.2, COR.bordo) + cir(x + 1.5, y + 2.3, 0.25, COR.mato) + cir(x + 2.4, y + 2.1, 0.32),
    salao: (x, y, w, h) => { let s = ""; for (let c = 1.2; c < w - 0.8; c += 1.95) s += redonda(x + c, y + 1.15) + (h > 4 ? redonda(x + c, y + 2.85) : ""); return s; },
    quadra: (x, y, w, h) => { const c = COR.risco, a = `fill="none" stroke="${c}" stroke-width=".07"`; return `<rect x="${n(x + 0.35)}" y="${n(y + 0.35)}" width="${n(w - 0.7)}" height="${n(h - 1.75)}" ${a}/>` + lin(x + w / 2, y + 0.35, x + w / 2, y + h - 1.4, c, 0.07) + `<circle cx="${n(x + w / 2)}" cy="${n(y + 0.35 + (h - 1.75) / 2)}" r=".6" ${a}/>` + [0, 1].map((i) => `<rect x="${n(i ? x + w - 1.35 : x + 0.35)}" y="${n(y + 0.95)}" width="1" height="${n(h - 2.95)}" ${a}/>`).join(""); },
    pet: (x, y, w, h) => verde(x + 0.7, y + 0.75, 0.38) + mov(x + 1.5, y + 0.45, 1.15, 0.95, 0.05, COR.bordo) + ret(x + 1.88, y + 0.85, 0.4, 0.55, COR.parede, 0.18) + [0, 1, 2].map((i) => lin(x + 0.6 + i * 0.8, y + 2, x + 0.6 + i * 0.8, y + 2.9, COR.traco, 0.09)).join("") + lin(x + 0.4, y + 2.45, x + 2.4, y + 2.45, COR.traco, 0.06) + cir(x + w - 0.75, y + 2.35, 0.26, COR.agua) + verde(x + w - 0.6, y + 0.6, 0.26),
    mercado: (x, y, w, h) => [0, 1].map((i) => mov(x + 0.35 + i * 1.15, y + 0.4, 0.5, 2.5, 0.03) + [1, 2, 3].map((k) => lin(x + 0.35 + i * 1.15, y + 0.4 + k * 0.62, x + 0.85 + i * 1.15, y + 0.4 + k * 0.62)).join("")).join("") + mov(x + w - 1.25, y + 0.4, 0.95, 0.6, 0.04, COR.brilho) + mov(x + w - 1.25, y + 1.9, 0.95, 0.5, 0.05, COR.bordo) + cir(x + w - 0.75, y + 2.75, 0.2),
    garagem: (x, y, w, h, q) => { let s = ""; const l = w / q; for (let i = 0; i < q; i++) { const c = x + l * i + l / 2 - 0.85; s += (i ? lin(x + l * i, y + 0.3, x + l * i, y + h - 1.2, COR.risco, 0.07) : "") + mov(c, y + 0.25, 1.7, 3.5, 0.45, i % 2 ? COR.metal : COR.bordo) + ret(c + 0.2, y + 0.95, 1.3, 0.55, COR.brilho, 0.12) + ret(c + 0.2, y + 2.85, 1.3, 0.4, COR.brilho, 0.12); } return s; },
  };

  /* Distribui os cômodos */
  function distribuir({ tipo, suites, quartos: q, banheiros: b, vagas, lazer, praia, local, garagem }) {
    const c = [], algo = tipo || q || b || vagas || lazer.length || praia, cond = local === "condominio";
    if (!algo) return { comodos: c, W: 12, H: 8 };
    const novo = (chave, nome, x, y, w, h, piso, movel, op = {}) => c.push({ chave, nome, x, y, w, h, piso, movel, ...op });
    const casa = tipo || q || b;
    let W = 0, y = 0;
    if (casa) {
      const priv = [];
      for (let i = 0; i < q; i++) {
        priv.push({ k: `q${i}`, t: i < suites ? "Suíte" : "Quarto", w: i ? 3.3 : 4.1, m: "quarto", p: "madeira", cresce: 1 });
        if (q === 1) priv.push({ k: "cl", t: "Closet", w: 2.1, m: "closet", p: "madeira" });
        if (i < suites) priv.push({ k: `b${i}`, t: "Banho", w: 1.9, m: "banho", p: "banho" });
      }
      const soc = [{ k: "coz", t: "Cozinha", w: 3.5, m: "cozinha", p: "ladrilho" }, { k: "sala", t: "Estar e jantar", w: 6.6, m: "sala", p: "madeira", cresce: 1 }];
      if (tipo === "sobrado") soc.push({ k: "esc", t: "Escada", w: 1.9, m: "escada", p: "madeira" });
      for (let i = suites; i < b; i++) soc.push({ k: `l${i}`, t: q > suites || !q ? "Banho" : "Lavabo", w: 1.8, m: "lavabo", p: "banho" });
      const soma = (l) => l.reduce((s, r) => s + r.w, 0);
      W = Math.max(soma(priv), soma(soc));
      const linha = (l, h, face) => {
        const folga = (W - soma(l)) / l.filter((r) => r.cresce).length;
        let x = 0;
        l.forEach((r) => { const w = r.w + (r.cresce ? folga : 0); novo(r.k, r.t, x, y, w, h, r.p, r.m, { face, dentro: 1 }); x += w; });
        y += h;
      };
      if (priv.length) { linha(priv, 4, "cima"); novo("cir", "", 0, y, W, 1.2, "madeira", null, { dentro: 1 }); y += 1.2; }
      linha(soc, 4.7, priv.length ? "" : "cima");
      const g = lazer.includes("churrasqueira");
      novo(g ? "gou" : "var", g ? "Varanda gourmet" : "Varanda", 0, y, W, g ? 3.1 : 2.7, "deck", g ? "gourmet" : "varanda", { leve: 1 });
      y += g ? 3.1 : 2.7;
    }
    const fora = [];
    if (!casa && lazer.includes("churrasqueira")) fora.push({ k: "gou", t: "Espaço gourmet", w: 8, m: "gourmet", p: "deck" });
    if (lazer.includes("piscina")) fora.push({ k: "pis", t: "Piscina", w: 6.4, m: "piscina", p: "deck" });
    if (vagas) fora.push({ k: `gar${vagas}${garagem}`, t: vagas > 1 ? `Garagem${garagem ? ` ${garagem}` : ""}` : garagem === "coberta" ? "Coberta" : garagem ? "Ao ar livre" : "Vaga", w: 2.5 * vagas, m: "garagem", p: garagem === "ao ar livre" ? "grama" : "piso", q: vagas, coberta: garagem === "coberta" });
    if (lazer.includes("quadra de jogos")) fora.push({ k: "qua", t: "Quadra de jogos", w: 6.4, m: "quadra", p: "quadra" });
    if (lazer.includes("espaço pet")) fora.push({ k: "pet", t: "Espaço pet", w: 4, m: "pet", p: "grama" });
    if (lazer.includes("mercadinho")) fora.push({ k: "mer", t: "Mercadinho", w: 4.2, m: "mercado", p: "ladrilho" });
    if (lazer.includes("academia")) fora.push({ k: "aca", t: "Academia", w: 4.4, m: "academia", p: "madeira" });
    if (lazer.includes("espaço kids")) fora.push({ k: "kid", t: "Espaço kids", w: 3.8, m: "kids", p: "ladrilho" });
    if (lazer.includes("salão de festas")) fora.push({ k: "sal", t: "Salão de festas", w: 5.6, m: "salao", p: "madeira" });
    // Encaixa lazer e garagem ao lado ou abaixo da casa, no arranjo que deixa a planta maior no papel.
    if (fora.length) {
      const encaixar = (limite) => {
        const filas = [];
        [...fora].sort((a, z) => z.w - a.w).forEach((r) => {
          const f = filas.find((l) => l.w + 0.6 + r.w <= limite);
          if (f) { f.itens.push(r); f.w += 0.6 + r.w; } else filas.push({ itens: [r], w: r.w });
        });
        return { filas, w: Math.max(...filas.map((f) => f.w)), h: filas.length * 5.3 - 0.6 };
      };
      let melhor = null;
      [6.4, 8, 10, 12, 14, 17, 20, 26].forEach((l) => [true, false].forEach((lado) => {
        const e = encaixar(l), tw = casa ? (lado ? W + 0.7 + e.w : Math.max(W, e.w)) : e.w, th = casa ? (lado ? Math.max(y, e.h) : y + 0.7 + e.h) : e.h;
        const nota = Math.min(1.45 / (tw + 2.4), 1 / (th + 2.4 + (praia === "de frente para o mar" ? 2.7 : 0)));
        if (!melhor || nota > melhor.nota + 1e-6) melhor = { ...e, nota, lado, tw, th };
      }));
      const x0 = casa && melhor.lado ? W + 0.7 : 0;
      let yy = casa && !melhor.lado ? y + 0.7 : Math.max(0, melhor.th - melhor.h);
      melhor.filas.forEach((f) => {
        let x = x0;
        f.itens.forEach((r) => { novo(r.k, r.t, x, yy, r.w, 4.7, r.p, r.m, { q: r.q, leve: 1, coberta: r.coberta }); x += r.w + 0.6; });
        yy += 5.3;
      });
      W = melhor.tw;
      y = melhor.th;
    }
    const muro = cond ? { w: W, h: y } : null;
    if (praia === "de frente para o mar") { W = Math.max(W, 10); novo("mar", "Mar", -1.2, y + 0.9, W + 2.4, 3, "areia", null, { mar: 1 }); y += 3.9 - 1.2; }
    return { comodos: c, W, H: y, muro };
  }

  const porta = (r) => {
    // Vão na parede de baixo ou de cima, com o arco da folha.
    if (!r.dentro || r.chave === "cir" || r.chave === "sala" || r.chave === "coz") return "";
    const baixo = r.y === 0 && r.face === "cima" && !r.social, px = r.x + 0.25, py = baixo ? r.y + r.h : r.y + r.h;
    return ret(px, py - 0.11, 0.8, 0.22, COR[r.piso], 0) + `<path d="M${n(px)} ${n(py - 0.1)}v-.8a.8 .8 0 0 1 .8 .8" fill="none" stroke="${COR.traco}" stroke-width=".04"/>`;
  };
  const janela = (r) => (r.face === "cima" ? ret(r.x + r.w / 2 - 0.65, r.y - 0.1, 1.3, 0.2, COR.brilho, 0, `stroke="${COR.parede}" stroke-width=".05"`) : "");
  const vao = (r) => (r.chave === "sala" ? ret(r.x + 0.9, r.y + r.h - 0.1, r.w - 1.8, 0.2, COR.brilho, 0, `stroke="${COR.parede}" stroke-width=".05"`) + ret(r.x - 0.11, r.y + r.h - 1.75, 0.22, 1.2, COR.madeira, 0) + (r.y ? ret(r.x + 0.6, r.y - 0.11, 1.3, 0.22, COR.madeira, 0) : "") : "");

  function comodo(r, fonte) {
    // O mar é sempre da cor do mar, mesmo no desenho técnico do imóvel na planta.
    if (r.mar) return `<g class="comodo" data-k="mar" clip-path="url(#c-mar)"><clipPath id="c-mar">${ret(r.x, r.y, r.w, r.h, COR.areia, 0)}</clipPath>${ret(r.x, r.y, r.w, r.h, COR.areia, 0)}<path d="M${n(r.x)} ${n(r.y + 1)}q1.200 -.5 2.400 0${"t2.400 0".repeat(Math.ceil(r.w / 2.4))}V${n(r.y + 3)}H${n(r.x)}z" fill="${COR.agua}"/>${texto(r.x + r.w / 2, r.y + 2.3, r.nome, fonte)}</g>`;
    const borda = r.leve ? `stroke="${COR.parede}" stroke-width=".07"` : `stroke="${COR.parede}" stroke-width=".2"`;
    return `<g class="comodo" data-k="${r.chave}">${ret(r.x, r.y, r.w, r.h, COR[r.piso], 0)}${ret(r.x, r.y, r.w, r.h, `url(#p-${r.piso})`, 0, borda)}` +
      (r.movel ? MOVEIS[r.movel](r.x, r.y, r.w, r.h, r.q) : "") + (r.coberta ? `<rect x="${n(r.x + 0.12)}" y="${n(r.y + 0.12)}" width="${n(r.w - 0.24)}" height="${n(r.h - 1.05)}" fill="${COR.movel}" fill-opacity=".38" stroke="${COR.parede}" stroke-width=".07" stroke-dasharray=".28 .16"/>` : "") + janela(r) + porta(r) + (r.nome ? texto(r.x + r.w / 2, r.y + r.h - (r.movel === "quarto" ? 0.98 : r.movel === "varanda" || r.movel === "gourmet" ? 0.32 : 0.55), r.nome, fonte, r.w) : "") + "</g>";
  }
  function texto(x, y, t, fonte, largura = 99) {
    const f = Math.min(fonte, (largura - 0.2) / (t.length * 0.56));
    return `<text x="${n(x)}" y="${n(y)}" font-size="${n(f)}" text-anchor="middle" fill="${COR.texto}" stroke="${COR.movel}" stroke-width="${n(f * 0.28)}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
  }
  /* Marcadores de localização: um alfinete com o nome de cada cidade escolhida, acima da casa */
  function alfinetes(cidades, W, H) {
    if (!cidades.length) return { alto: 0, svg: "" };
    const f = (Math.max(H + 2.4, (W + 2.4) / 1.5) / 17) * (cidades.length > 3 ? 0.8 : 1), linhas = [[]], larg = (c) => (c.length * 0.58 + 2.5) * f;
    cidades.forEach((c) => {
      const l = linhas[linhas.length - 1];
      if (l.length && l.reduce((s, x) => s + larg(x) + f * 0.5, 0) + larg(c) > W + 2) linhas.push([c]); else l.push(c);
    });
    const passo = f * 2.1, alto = linhas.length * passo + f * 0.3;
    const svg = linhas.map((l, i) => {
      let x = W / 2 - (l.reduce((s, c) => s + larg(c) + f * 0.5, 0) - f * 0.5) / 2;
      const y = -1.2 - alto + f * 0.4 + i * passo;
      return l.map((c) => {
        const w = larg(c), g = `<g class="comodo" data-k="loc-${c}">${ret(x, y, w, f * 1.75, "#fffaf0", n(f * 0.87), `stroke="${COR.bordo}" stroke-width="${n(f * 0.07)}"`)}` +
          `<path transform="translate(${n(x + f)} ${n(y + f * 1.5)}) scale(${n(f)})" d="M0 0C-.18 -.32 -.48 -.52 -.48 -.85A.48 .48 0 0 1 .48 -.85C.48 -.52 .18 -.32 0 0z" fill="${COR.bordo}"/><circle cx="${n(x + f)}" cy="${n(y + f * 0.65)}" r="${n(f * 0.18)}" fill="#fffaf0"/>` +
          `<text x="${n(x + f * 1.75)}" y="${n(y + f * 1.23)}" font-size="${n(f)}" fill="${COR.texto}">${c}</text></g>`;
        x += w + f * 0.5;
        return g;
      }).join("");
    }).join("");
    return { alto, svg };
  }
  const listra = (id, cor, w, h, d) => `<pattern id="p-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><path d="${d}" stroke="${cor}" stroke-width=".025" fill="none"/></pattern>`;
  const defs = () => `<defs>${listra("madeira", COR.veio, 1.6, 0.4, "M0 0H1.6M0 .2H1.6M.5 0V.2M1.300 .2V.4")}${listra("deck", COR.traco, 0.3, 3, "M0 0V3")}${listra("ladrilho", COR.junta, 0.6, 0.6, "M0 0H.6M0 0V.6")}${listra("banho", COR.metal, 0.35, 0.35, "M0 0H.35M0 0V.35")}${listra("piso", COR.junta, 1, 1, "M0 0H1M0 0V1")}</defs>`;

  let antes = new Set(), espera = 0;
  window.desenharPlanta = (svg, pedido, construir) => {
    clearTimeout(espera);
    const { comodos, W, H, muro } = distribuir(pedido), folga = 1.2;
    const onde = comodos.length ? alfinetes(pedido.cidades || [], W, H) : { alto: 0, svg: "" };
    svg.setAttribute("viewBox", `${-folga} ${n(-folga - onde.alto)} ${n(W + folga * 2)} ${n(H + folga * 2 + onde.alto)}`);
    const fonte = Math.max(0.42, Math.max(W, H * 1.25) * 0.026);
    const vazio = !comodos.length;
    const terreno = vazio
      ? `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${CLARO}" stroke-width=".06" stroke-dasharray=".3 .25"/><text x="${W / 2}" y="${H / 2 + 0.15}" font-size=".6" text-anchor="middle" fill="${CLARO}">Seu terreno está pronto</text>`
      : verde(W + 0.55, -0.5, 0.42) + verde(-0.6, H * 0.45, 0.42) + verde(W + 0.6, H * 0.7, 0.36) +
        (muro ? `<rect x="-.95" y="-.95" width="${n(muro.w + 1.9)}" height="${n(muro.h + 1.55)}" rx=".5" fill="none" stroke="${CLARO}" stroke-width=".1" stroke-dasharray=".5 .16"/>` : "");
    svg.innerHTML = defs() + terreno + comodos.map((r) => comodo(r, fonte)).join("") + `<g class="vaos">${comodos.map(vao).join("")}</g>` + onde.svg;
    svg.setAttribute("aria-label", vazio ? "Terreno vazio, à espera das escolhas" : `Planta ilustrativa com ${comodos.map((r) => r.nome).filter(Boolean).join(", ")}${pedido.cidades && pedido.cidades.length ? `. Localização: ${pedido.cidades.join(", ")}` : ""}`);
    const grupos = [...svg.querySelectorAll(".comodo")];
    if (construir) {
      // Conclusão: a obra sobe cômodo a cômodo.
      const vaos = svg.querySelector(".vaos");
      [...grupos, vaos].forEach((g) => { g.style.visibility = "hidden"; });
      let i = 0;
      const erguer = () => {
        const g = grupos[i++];
        if (!g) { vaos.style.visibility = ""; return; }
        g.style.visibility = "";
        g.classList.add("novo");
        espera = setTimeout(erguer, 190);
      };
      erguer();
    } else grupos.forEach((g) => { if (!antes.has(g.dataset.k)) g.classList.add("novo"); });
    antes = new Set(grupos.map((g) => g.dataset.k));
  };
})();
