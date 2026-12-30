/* Gaivota do cabeçalho: imagens reais (filmagem de Marc Plomp / Stichting Natuurbeelden, CC BY-SA 3.0 NL), sem o fundo.
   Entra voando pela esquerda, freia, pousa na areia ao lado da logo, fecha as asas e fica olhando para o mar.
   Os quadros foram feitos com fonte/gaivota. Nos arquivos ela olha para a esquerda; aqui é espelhada. */
(() => {
  const caixa = document.querySelector(".gaivota"), logo = document.querySelector(".marca-logo");
  if (!caixa) return;
  const { sin, PI, min, max, exp } = Math;
  const lim = (v) => min(1, max(0, v)), sv = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const VOO = { w: 220, h: 240, x: 110, y: 125, colunas: 8, total: 52, escala: 0.57 }; // (x, y): centro do corpo no quadro
  const CHAO = { w: 186, h: 155, x: 69.5, y: 150, escala: 0.25 / 0.62 };    // (x, y): ponto das patas
  const CABECA = { w: 87, h: 48, colunas: 8, total: 56, ritmo: 25 / 3 };
  const TOQUE = 2.6, CENTRO = [-4, -33]; // instante do pouso; centro do corpo em relação às patas
  const tela = caixa.querySelector("canvas"), ctx = tela.getContext("2d"), L = 380, A = 420, CX = 190, CY = 200;
  const parada = matchMedia("(prefers-reduced-motion: reduce)"), forcar = /[?&]movimento\b/.test(location.search);
  const juntos = Object.assign(document.createElement("canvas"), { width: CHAO.w, height: CHAO.h }).getContext("2d");
  let cabecaAtual = -1;
  const imagem = (n) => { const i = new Image(); i.src = `assets/gaivota/${n}.webp`; return i.decode().then(() => i); };
  let voo, pousada, cabeca, t = 0, antes = 0, raf = 0, dpr = 0, ultimo = 0, tam = 1, entrada = 300;

  function medir() {
    const e = getComputedStyle(caixa);
    tam = parseFloat(e.getPropertyValue("--tamanho")) || 1;
    if (logo) caixa.style.left = `${logo.offsetLeft + logo.offsetWidth + (parseFloat(e.getPropertyValue("--depois")) || 80)}px`;
    entrada = caixa.offsetLeft / tam + 110;
  }
  const quadroVoo = (n, sx, sy, w, h, dx, dy) => ctx.drawImage(voo, n % VOO.colunas * VOO.w + sx, (n / VOO.colunas | 0) * VOO.h + sy, w, h, dx, dy, w, h);

  function emPe(d, alfa) {
    const dobra = 1 - 0.07 * sin(lim(d / 0.45) * PI); // as patas amortecem o toque
    ctx.save(); ctx.globalAlpha = alfa; ctx.scale(CHAO.escala, CHAO.escala * dobra); ctx.translate(-CHAO.x, -CHAO.y);
    const ida = CABECA.total - 1, k = Math.floor(max(0, d - 0.6) * CABECA.ritmo) % (ida * 2), n = k > ida ? ida * 2 - k : k; // vai e volta, sem salto
    if (n !== cabecaAtual) { // corpo e cabeça são unidos antes, na medida exata, para não aparecer emenda
      cabecaAtual = n; juntos.clearRect(0, 0, CHAO.w, CHAO.h); juntos.drawImage(pousada, 0, 0); juntos.clearRect(0, 0, CABECA.w, CABECA.h);
      juntos.drawImage(cabeca, n % CABECA.colunas * CABECA.w, (n / CABECA.colunas | 0) * CABECA.h, CABECA.w, CABECA.h, 0, 0, CABECA.w, CABECA.h);
    }
    ctx.drawImage(juntos.canvas, 0, 0);
    ctx.restore();
  }
  function sombra(x, alto, forte) {
    ctx.save(); ctx.translate(x + 5, 0); ctx.scale(1, 0.12);
    const r = 30 + alto * 0.5, s = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    s.addColorStop(0, `rgb(45 32 18 / ${0.6 * forte})`); s.addColorStop(0.5, `rgb(45 32 18 / ${0.3 * forte})`); s.addColorStop(1, "rgb(45 32 18 / 0)");
    ctx.fillStyle = s; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
  }
  function mostrar() {
    const k = min(3, devicePixelRatio || 1);
    if (k !== dpr) { dpr = k; tela.width = L * k; tela.height = A * k; }
    const q = lim(t / TOQUE), d = t - TOQUE;
    const x = entrada * (1 - q) ** 1.8, y = CENTRO[1] + 92 * (1 - sv(0, 0.72, q)) - 20 * sv(0.4, 0.74, q) * (1 - sv(0.78, 1, q));
    // no voo a tela acompanha a ave
    tela.style.transform = `translate3d(${(-x * tam).toFixed(2)}px, 0, 0)`;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height);
    ctx.setTransform(-dpr * tam, 0, 0, dpr * tam, CX * dpr, CY * dpr); ctx.imageSmoothingQuality = "high";
    const alto = max(0, CENTRO[1] - y);
    sombra(0, alto, d >= 0 ? 1 : sv(0.72, 0.98, q) * exp(-alto / 30));
    if (d >= 0) emPe(d, sv(0, 0.16, d));
    if (d < 0.5) {
      const n = min(VOO.total - 1, Math.floor(q * VOO.total)), cresce = VOO.escala * (1 + 0.35 * (1 - sv(0, 0.8, q)));
      if (d < 0.17) { // patas descem pouco antes do toque
        ctx.save(); ctx.globalAlpha = sv(0.8, 0.9, q); ctx.translate(0, min(0, y - CENTRO[1]) * (d < 0 ? 1 : 0)); ctx.scale(CHAO.escala, CHAO.escala); ctx.translate(-CHAO.x, -CHAO.y);
        ctx.drawImage(pousada, 0, 104, CHAO.w, CHAO.h - 104, 0, 104, CHAO.w, CHAO.h - 104); ctx.restore();
      }
      ctx.save(); ctx.translate(CENTRO[0], y); ctx.scale(cresce, cresce); ctx.rotate(0.24 * sv(0.62, 0.85, q) * (1 - sv(0, 0.3, d)));
      if (d < 0) quadroVoo(n, 0, 0, VOO.w, VOO.h, -VOO.x, -VOO.y);
      else {
        const corte = VOO.y - 8;
        ctx.globalAlpha = 1 - sv(0.04, 0.2, d); quadroVoo(n, 0, corte, VOO.w, VOO.h - corte, -VOO.x, corte - VOO.y);
        // as asas giram para trás e encolhem até sumir sobre o dorso
        const f = sv(0, 0.46, d); ctx.globalAlpha = 1 - sv(0.26, 0.46, d);
        ctx.translate(6, -8); ctx.rotate(1.25 * f); ctx.scale(1 - 0.5 * f, 1 - 0.42 * f); quadroVoo(n, 0, 0, VOO.w, corte, -VOO.x - 6, -corte);
      }
      ctx.restore();
    }
  }
  function quadro(agora) {
    raf = requestAnimationFrame(quadro);
    if (scrollY > 130) { antes = agora; return; } // recolhida junto com a onda: descansa
    t += min(0.05, (agora - antes) / 1000 || 0); antes = agora;
    if (t > TOQUE + 1 && agora - ultimo < 90) return; // parada na areia, poucos quadros bastam
    ultimo = agora; mostrar();
  }
  function comecar() {
    cancelAnimationFrame(raf); medir();
    if (parada.matches && !forcar) { t = TOQUE + 3; mostrar(); return; }
    antes = performance.now(); raf = requestAnimationFrame(quadro);
  }
  addEventListener("resize", () => { if (voo) { medir(); if (t > TOQUE) mostrar(); } });
  // espera a página aparecer, para ninguém perder o pouso
  const pronta = () => Promise.all([imagem("voo"), imagem("pousada"), imagem("cabeca"), new Promise((r) => setTimeout(r, 900))])
    .then(([a, b, c]) => { voo = a; pousada = b; cabeca = c; parada.addEventListener("change", comecar); comecar(); }).catch(() => {});
  document.readyState === "complete" ? pronta() : addEventListener("load", pronta, { once: true });
})();
