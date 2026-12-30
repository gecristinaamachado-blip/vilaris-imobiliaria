/* Gaivota do cabeçalho (gaivotão, comum no litoral de SC): chega planando, freia com as asas,
   pousa na areia, fecha as asas e fica olhando para o mar. Tudo desenhado aqui, sem imagem externa. */
(() => {
  const { sin, cos, PI, min, max, exp } = Math;
  const lim = (v) => min(1, max(0, v));
  const sv = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const TOQUE = 3.3; // segundo em que as patas tocam a areia

  /* Pose em cada instante. (x, y) é o centro do corpo em relação ao ponto do pouso. */
  function pose(t, larguraVoo) {
    const q = lim(t / TOQUE), d = t - TOQUE, chao = d >= 0;
    const amortece = chao ? sin(min(d, 0.6) / 0.6 * PI) * 3.2 : 0; // dobra as patas no toque
    const x = larguraVoo * (1 - q) ** 2.1;
    let y = -21 + 88 * (1 - sv(0, 0.7, q)) - 27 * sv(0.35, 0.72, q) * (1 - sv(0.76, 1, q));
    if (chao) y = -21 + amortece;
    const freia = sv(0.6, 0.82, q) * (1 - sv(-0.05, 0.5, d));
    // batidas: poucas no começo, plana, e bate forte para frear
    const forca = 0.5 * (1 - sv(0.9, 1.3, t)) + 0.75 * sv(2.0, 2.4, t) * (1 - sv(-0.1, 0.25, d));
    const fase = t * 2 * PI * mix(2.1, 3.1, sv(1.6, 2.4, t));
    const erguida = 0.95 * sv(-0.25, 0.15, d);
    const bate = 0.2 + forca * sin(fase) + erguida;
    const mao = -0.12 + forca * 0.8 * sin(fase - 1.0) + erguida * 0.25;
    const fecha = sv(0.35, 1.25, d);
    const vida = chao ? sv(1.4, 2.4, d) : 0; // depois de quieta: respira, olha, pisca
    const olha = vida * (sv(0, 0.5, (d % 9) - 4) * (1 - sv(0, 0.5, (d % 9) - 6.4))); // vira a cabeça para a água
    return {
      x, y, escala: 1 + 0.65 * (1 - sv(0, 0.8, q)), inclina: 0.05 + 0.62 * freia + 0.13 * sv(0.2, 0.9, d),
      bate, mao, fecha, freia, emPe: sv(0, 1.1, d), patas: sv(0.5, 0.8, q), chao, amortece, olha,
      respira: vida * sin(d * 1.9) * 0.35, ajeita: chao ? sin(d * 26) * exp(-((d - 1.45) ** 2) / 0.02) : 0,
      pisca: vida && (d % 4.3) < 0.13 ? 1 : 0, vento: vida * (sin(d * 3.1) + sin(d * 5.3)) * 0.5,
    };
  }

  /* ── Asa: ossos e penas em 3D, para abrir e fechar como de verdade ── */
  const GIRO = 0.42, CAM = 0.34; // a ave aponta um pouco para o fundo, vista de cima
  function projetar(p, x, y, z) {
    const c = cos(p.inclina), s = sin(p.inclina), fx = x * c - y * s, fy = x * s + y * c;
    const perto = -fx * sin(GIRO) + z * cos(GIRO);
    return [-fx * cos(GIRO) - z * sin(GIRO), -(fy * cos(CAM) - perto * sin(CAM))];
  }
  function asa(ctx, p, lado) {
    const f = p.fecha, g = PI / 180;
    // plano da asa: f = para a frente, u = para fora (gira com a batida; fechada, encosta no corpo)
    const ombro = [9, 4, 4.5 * lado];
    const ponto = (fr, ex, ang) => [fr, sin(ang) * ex, cos(ang) * ex * lado];
    const angA = mix(p.bate, 0.12, f), angM = mix(p.bate + p.mao, 0.12, f);
    const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const osso = (de, comp, graus, ang) => soma(de, ponto(sin(graus * g) * comp, cos(graus * g) * comp, ang));
    const cot = osso(ombro, 15, mix(-8, -86, f), angA), pun = osso(cot, 19, mix(13, 78, f), angA), mao = osso(pun, 12, mix(-12, -86, f), angM);
    const P = (v) => projetar(p, v[0], v[1], v[2]);
    const o = P(ombro), c = P(cot), w = P(pun), m = P(mao);
    // de que lado se vê a asa: por cima (escura) ou por baixo (clara)?
    const t1 = P(osso(cot, 14, -90, angA));
    const cruz = (w[0] - o[0]) * (t1[1] - o[1]) - (w[1] - o[1]) * (t1[0] - o[0]);
    const cima = cruz * lado < 0;
    const cobre = cima ? "#4a4f57" : "#eceae4", sec = cima ? "#3b4048" : "#c9cac8", prim = cima ? "#1f2227" : "#5b6068", ponta = "#f3f1ec";
    const pena = (base, graus, comp, larg, cor, ang, borda) => {
      const a = P(base), b = P(osso(base, comp, graus, ang)), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L * larg, ny = dx / L * larg;
      const forma = (de, corF) => {
        ctx.beginPath();
        const ax = mix(a[0], b[0], de), ay = mix(a[1], b[1], de);
        ctx.moveTo(ax + nx * 0.8, ay + ny * 0.8);
        ctx.quadraticCurveTo(b[0] + nx - dx * 0.12, b[1] + ny - dy * 0.12, b[0], b[1]);
        ctx.quadraticCurveTo(b[0] - nx - dx * 0.12, b[1] - ny - dy * 0.12, ax - nx * 0.8, ay - ny * 0.8);
        ctx.closePath(); ctx.fillStyle = corF; ctx.fill();
      };
      forma(0, cor); if (borda) forma(1 - borda, ponta);
    };
    const entre = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
    const estreita = mix(1, 0.6, f);
    for (let i = 0; i < 5; i++) pena(entre(ombro, cot, i / 4.5), mix(-94 + i, -90, f), mix(16, 13, f), 2.7 * estreita, sec, angA, 0.17);
    for (let i = 0; i < 9; i++) pena(entre(cot, pun, i / 8.5), mix(-93 + i * 1.6, -90, f), 17, 2.5 * estreita, sec, angA, 0.17);
    for (let i = 0; i < 9; i++) { // primárias: leque na ponta da asa
      const k = i / 8;
      pena(entre(pun, mao, k), mix(mix(-80, -14, k ** 0.85), -88, f), mix(18, 34, k ** 0.7), mix(2.5, 1.9, k) * estreita, prim, angM, k > 0.3 ? 0.07 : 0.12);
    }
    // cobertura: a frente lisa da asa
    const faixa = (lista, larg, cor) => {
      ctx.beginPath(); ctx.moveTo(...P(lista[0][0]));
      lista.forEach(([v]) => ctx.lineTo(...P(v)));
      [...lista].reverse().forEach(([v, a, k]) => ctx.lineTo(...P(osso(v, larg * k, -90, a))));
      ctx.closePath(); ctx.fillStyle = cor; ctx.lineJoin = "round"; ctx.strokeStyle = cor; ctx.lineWidth = 1.6; ctx.fill(); ctx.stroke();
    };
    faixa([[ombro, angA, 1.1], [cot, angA, 1], [pun, angA, 0.85], [mao, angM, 0.35]], 10.5, cobre);
    faixa([[ombro, angA, 1], [cot, angA, 0.9], [pun, angA, 0.7], [mao, angM, 0.2]], 5, cima ? "#5d636c" : "#f8f6f1");
    ctx.beginPath(); ctx.moveTo(...o); ctx.quadraticCurveTo(...c, (c[0] + w[0]) / 2, (c[1] + w[1]) / 2); ctx.quadraticCurveTo(...w, ...m);
    ctx.lineCap = "round"; ctx.lineWidth = 1.2; ctx.strokeStyle = cima ? "#dcdad4" : "#ffffff"; ctx.stroke(); // borda de ataque clara
  }

  /* asa já fechada, encostada no corpo */
  function asaFechada(ctx, p, a) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, p.respira * 0.4 + p.ajeita * 0.8);
    // primárias pretas que passam da cauda
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(10, -3 + i * 0.9);
      ctx.quadraticCurveTo(24, -4.5 + i * 1.3, 36 - i * 3.4, 0.6 + i * 0.75 + p.vento * 0.25);
      ctx.quadraticCurveTo(24, 3.4 + i * 0.4, 10, 4); ctx.closePath();
      ctx.fillStyle = i % 2 ? "#24272c" : "#17191d"; ctx.fill();
      ctx.beginPath(); ctx.ellipse(34.6 - i * 3.4, 0.4 + i * 0.75 + p.vento * 0.25, 1.1, 0.55, 0.2, 0, 7); ctx.fillStyle = "#f1efe9"; ctx.fill();
    }
    const g = ctx.createLinearGradient(0, -10, 0, 7);
    g.addColorStop(0, "#6b717a"); g.addColorStop(0.35, "#4b5058"); g.addColorStop(1, "#30343a");
    ctx.beginPath(); ctx.moveTo(-13, -4.5);
    ctx.bezierCurveTo(-10, -10.5, 4, -10.5, 14, -6.5); ctx.bezierCurveTo(20, -4, 23, -2, 25, 0.5);
    ctx.bezierCurveTo(17, 4.6, 6, 6.6, -4, 5); ctx.bezierCurveTo(-11, 3.6, -15, 0, -13, -4.5);
    ctx.fillStyle = g; ctx.fill();
    // fileiras de penas
    ctx.lineWidth = 0.55; ctx.strokeStyle = "rgb(20 22 26 / 0.5)";
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) {
      const x = -7 + i * 4.3 + r * 2.4, y = -5 + r * 3.1 + i * 0.35;
      ctx.beginPath(); ctx.moveTo(x, y - 1.4); ctx.quadraticCurveTo(x + 3.6, y, x, y + 1.6); ctx.stroke();
    }
    // meia-lua branca das terciárias
    ctx.beginPath(); ctx.moveTo(16, -5.4); ctx.quadraticCurveTo(23.5, -3, 24.6, 0.8); ctx.quadraticCurveTo(20, 2.9, 14, 4);
    ctx.quadraticCurveTo(20.5, 1, 21, -0.4); ctx.quadraticCurveTo(20, -3, 16, -5.4); ctx.fillStyle = "#f2f0ea"; ctx.fill();
    ctx.restore();
  }

  function pata(ctx, x0, y0, x1, y1, estende, cor) {
    // recolhida, a pata vai para trás, junto da cauda
    const jx = mix(x0 + 9, (x0 + x1) / 2 + 1.7, estende), jy = mix(y0 + 1, (y0 + y1) / 2 - 1, estende);
    const px = mix(x0 + 20, x1, estende), py = mix(y0 - 1, y1, estende);
    ctx.strokeStyle = cor; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(jx, jy); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(px + 1.4, py - 0.8); ctx.lineTo(px - 6, py + 0.5); ctx.lineTo(px - 4.6, py + 1.7); ctx.lineTo(px + 0.6, py + 1.3); ctx.closePath(); ctx.fill();
  }

  function pintar(ctx, p) {
    ctx.save();
    // sombra na areia
    const alto = max(0, -21 - p.y), forte = (p.chao ? 1 : sv(60, 0, p.x) * sv(-2, 1, -p.y - 15)) * exp(-alto / 26);
    if (forte > 0.02) {
      ctx.save(); ctx.translate(p.x + 7, 0.8); ctx.scale(1, 0.13);
      const s = ctx.createRadialGradient(0, 0, 2, 0, 0, 27 + alto * 0.5);
      s.addColorStop(0, `rgb(40 28 14 / ${0.55 * forte})`); s.addColorStop(0.55, `rgb(40 28 14 / ${0.3 * forte})`); s.addColorStop(1, "rgb(40 28 14 / 0)");
      ctx.fillStyle = s; ctx.fillRect(-60, -60, 120, 120); ctx.restore();
    }
    ctx.translate(p.x, p.y); ctx.scale(p.escala, p.escala);
    const abertas = 1 - sv(0.66, 0.86, p.fecha), fechada = sv(0.5, 0.72, p.fecha);
    if (abertas > 0) { ctx.save(); ctx.globalAlpha = abertas; asa(ctx, p, -1); ctx.restore(); }

    // patas: no ar vão para a frente, prontas para tocar; no chão, presas na areia
    const soloY = (0 - p.y) / p.escala - 1.2, c = cos(p.inclina), s = sin(p.inclina);
    const quadril = (x, y) => [x * c - y * s, x * s + y * c];
    const alvo = p.chao ? soloY : 20;
    const q1 = quadril(4, 7), q2 = quadril(1, 7.5);
    pata(ctx, ...q1, 5 - (p.chao ? 0 : 5 * p.patas), alvo - 1.1, p.patas, "#a88438");
    pata(ctx, ...q2, 0 - (p.chao ? 0 : 5 * p.patas), alvo, p.patas, "#d3aa4c");

    ctx.rotate(p.inclina);
    const luz = ctx.createLinearGradient(-4, -13, 3, 12);
    luz.addColorStop(0, "#ffffff"); luz.addColorStop(0.5, "#f4f2ee"); luz.addColorStop(0.8, "#d3d2d0"); luz.addColorStop(1, "#a9a9ab");
    // cauda (abre em leque ao frear)
    const leque = 2.4 + 6 * p.freia;
    ctx.beginPath(); ctx.moveTo(14, -3); ctx.quadraticCurveTo(24, -2 - leque * 0.5, 31, -0.5 - leque * 0.5); ctx.lineTo(31.6, 1.6 + leque * 0.7);
    ctx.quadraticCurveTo(23, 4 + leque * 0.3, 13, 5); ctx.closePath(); ctx.fillStyle = "#e6e4df"; ctx.fill();
    // corpo
    const r = p.respira;
    ctx.beginPath(); ctx.moveTo(-19, -3); ctx.bezierCurveTo(-15, -10.5 - r * 0.4, 2, -10.5, 13, -5.5); ctx.bezierCurveTo(19, -2.6, 23, -0.4, 24, 1.6);
    ctx.bezierCurveTo(17, 6.5, 8, 10.4 + r, -2, 10.2 + r); ctx.bezierCurveTo(-14, 10 + r, -21.5, 4, -19, -3); ctx.fillStyle = luz; ctx.fill();

    // pescoço e cabeça: esticados no voo, erguidos quando pousa
    const e = p.emPe, hx = mix(-27, -18.4, e) - p.olha * 0.6 + p.ajeita * 0.7, hy = mix(-5.2, -20.5, e) - p.olha * 1 - r * 0.25 + p.freia * 2;
    ctx.beginPath(); ctx.moveTo(mix(-6, -5, e), -8.6);
    ctx.quadraticCurveTo(mix(-17, -11.6, e), mix(-10.6, -11, e), hx + mix(1, 5.4, e), hy + mix(-5, -1.6, e));
    ctx.lineTo(hx + mix(-1, -3.2, e), hy + mix(4.4, 3.6, e));
    ctx.bezierCurveTo(mix(-23, -18.6, e), mix(1, -12, e), mix(-21, -22.6, e), mix(2, -7, e), -19, 2.5); ctx.lineTo(-8, 4); ctx.closePath();
    const pg = ctx.createLinearGradient(-22, 0, -4, -4); pg.addColorStop(0, "#e9e7e3"); pg.addColorStop(0.45, "#fdfcfa"); pg.addColorStop(1, "#f6f4f0");
    ctx.fillStyle = pg; ctx.fill();

    ctx.save(); ctx.translate(hx, hy); ctx.rotate(mix(-p.inclina * 0.85, -p.inclina * 0.9, e) - 0.05 * p.olha);
    const vira = 1 - 0.34 * p.olha; // encurta o bico: ela vira para o fundo, onde está a água
    // bico amarelo, com gancho e a pinta vermelha
    ctx.save(); ctx.translate(-4.6, 0.7); ctx.scale(vira, 1);
    ctx.beginPath(); ctx.moveTo(0.6, -2.3); ctx.quadraticCurveTo(-6.5, -2.3, -9.4, -0.4); ctx.quadraticCurveTo(-10.6, 1, -9.9, 2.4); ctx.quadraticCurveTo(-8.8, 1.7, -7.4, 1.9);
    ctx.quadraticCurveTo(-3, 2.9, 0.6, 2.2); ctx.closePath();
    const bg = ctx.createLinearGradient(0, -2, 0, 3); bg.addColorStop(0, "#f3c545"); bg.addColorStop(1, "#c98d1d"); ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = "rgb(90 55 10 / 0.6)"; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(0.4, 0.5); ctx.quadraticCurveTo(-5, 0.6, -9, 0.9); ctx.stroke();
    ctx.fillStyle = "#c2331f"; ctx.beginPath(); ctx.ellipse(-6.7, 1.7, 1.1, 0.65, 0, 0, 7); ctx.fill();
    ctx.restore();
    const cg = ctx.createRadialGradient(-0.5, -3, 0.5, 0, 0, 8); cg.addColorStop(0, "#ffffff"); cg.addColorStop(0.75, "#faf8f5"); cg.addColorStop(1, "#ebe9e6");
    ctx.beginPath(); ctx.moveTo(-6.4, -1.2); ctx.bezierCurveTo(-5, -4.4, -1.5, -5.4, 1.5, -5); ctx.bezierCurveTo(5.4, -4.4, 6.8, -1.4, 6, 1.6); ctx.bezierCurveTo(5, 4.6, 0, 5, -3, 3.9); ctx.bezierCurveTo(-5.4, 3.1, -6.8, 1.4, -6.4, -1.2); ctx.fillStyle = cg; ctx.fill();
    // olho
    const ox = -2.5 * vira;
    if (p.pisca) { ctx.strokeStyle = "#8d8a84"; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(ox - 1.1, -1); ctx.lineTo(ox + 1.1, -1); ctx.stroke(); }
    else {
      ctx.fillStyle = "#c0612b"; ctx.beginPath(); ctx.arc(ox, -1.1, 1.1, 0, 7); ctx.fill();
      ctx.fillStyle = "#14110d"; ctx.beginPath(); ctx.arc(ox, -1.1, 0.78, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ox - 0.35, -1.5, 0.3, 0, 7); ctx.fill();
    }
    ctx.restore();
    if (fechada > 0) asaFechada(ctx, p, fechada);
    ctx.rotate(-p.inclina);
    if (abertas > 0) { ctx.save(); ctx.globalAlpha = abertas; asa(ctx, p, 1); ctx.restore(); }
    ctx.restore();
  }
  window.GAIVOTA = { pose, pintar, TOQUE };

  /* ── Na página ── */
  const caixa = document.querySelector(".gaivota");
  if (!caixa) return;
  const tela = caixa.querySelector("canvas"), ctx = tela.getContext("2d");
  const CX = 150, CY = 150, L = 300, A = 270; // a tela acompanha a ave; (CX, CY) é o ponto do pouso
  const parada = matchMedia("(prefers-reduced-motion: reduce)"), forcar = /[?&]movimento\b/.test(location.search);
  let t = 0, antes = 0, raf = 0, dpr = 0, ultimo = 0;
  function mostrar() {
    const k = min(3, devicePixelRatio || 1);
    if (k !== dpr) { dpr = k; tela.width = L * k; tela.height = A * k; }
    const tam = parseFloat(getComputedStyle(caixa).getPropertyValue("--tamanho")) || 1;
    const p = pose(t, (innerWidth - caixa.offsetLeft) / tam + 130), x = p.x * tam;
    tela.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, L, A);
    ctx.translate(CX, CY); ctx.scale(tam, tam); p.x = 0;
    if (t > 0) pintar(ctx, p);
  }
  function quadro(agora) {
    raf = requestAnimationFrame(quadro);
    if (scrollY > 130) { antes = agora; return; } // recolhida junto com a onda: descansa
    const dt = min(0.05, (agora - antes) / 1000 || 0); antes = agora; t += dt;
    if (t > TOQUE + 2 && agora - ultimo < 32) return; // parada na areia, metade dos quadros basta
    ultimo = agora; mostrar();
  }
  function comecar() {
    cancelAnimationFrame(raf);
    if (parada.matches && !forcar) { t = TOQUE + 3; mostrar(); return; }
    antes = performance.now(); raf = requestAnimationFrame(quadro);
  }
  parada.addEventListener("change", comecar);
  addEventListener("resize", () => { if (t > TOQUE) mostrar(); });
  // espera a página aparecer, para ninguém perder o pouso
  const pronta = () => setTimeout(comecar, 900);
  document.readyState === "complete" ? pronta() : addEventListener("load", pronta, { once: true });
})();
