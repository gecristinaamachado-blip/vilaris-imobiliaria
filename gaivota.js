/* Gaivota do cabeçalho: imagens reais (filmagem de Marc Plomp / Stichting Natuurbeelden, CC BY-SA 3.0 NL), sem o fundo.
   Vem de longe, por cima do mar, planando de asas abertas, desce devagar, vira de lado, toca a areia ao lado da logo, fecha as asas e olha o mar.
   Os quadros foram feitos com fonte/gaivota. Nos arquivos ela olha para a esquerda; aqui é espelhada. */
(() => {
  const caixa = document.querySelector(".gaivota"), logo = document.querySelector(".marca-logo");
  if (!caixa) return;
  const { sin, PI, min, max, exp } = Math;
  const lim = (v) => min(1, max(0, v)), sv = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const VOO = { w: 300, h: 280, x: 150, y: 125, colunas: 6, total: 59, planando: 50, escala: 0.57 }; // (x, y): centro do corpo no quadro
  const CHAO = { w: 186, h: 155, x: 69.5, y: 150, escala: 0.25 / 0.62 };    // (x, y): ponto das patas
  const CABECA = { w: 87, h: 48, colunas: 8, total: 56, ritmo: 25 / 3 };
  const TOQUE = 5, FECHAR = 1, CENTRO = [-4, -25]; // instante do pouso; centro do corpo em relação às patas
  const tela = caixa.querySelector("canvas"), ctx = tela.getContext("2d"), L = 380, A = 420, CX = 190, CY = 200;
  const parada = matchMedia("(prefers-reduced-motion: reduce)"), forcar = /[?&]movimento\b/.test(location.search);
  const juntos = Object.assign(document.createElement("canvas"), { width: CHAO.w, height: CHAO.h }).getContext("2d");
  let cabecaAtual = -1;
  const imagem = (n) => { const i = new Image(); i.src = `assets/gaivota/${n}.webp`; return i.decode().then(() => i); };
  let voo, pousada, cabeca, t = 0, antes = 0, raf = 0, dpr = 0, ultimo = 0, tam = 1, horizonte = 80;

  function medir() {
    const e = getComputedStyle(caixa);
    tam = parseFloat(e.getPropertyValue("--tamanho")) || 1;
    horizonte = (caixa.offsetTop - 12) / tam;
    if (logo) caixa.style.left = `${logo.offsetLeft + logo.offsetWidth + (parseFloat(e.getPropertyValue("--depois")) || 80)}px`;
  }
  const quadroVoo = (n, sx, sy, w, h, dx, dy) => ctx.drawImage(voo, n % VOO.colunas * VOO.w + sx, (n / VOO.colunas | 0) * VOO.h + sy, w, h, dx, dy, w, h);

  function emPe(d, alfa) {
    const dobra = 1 - 0.07 * sin(lim(d / 0.45) * PI); // as patas amortecem o toque
    ctx.save(); ctx.globalAlpha = alfa; ctx.scale(CHAO.escala, CHAO.escala * dobra); ctx.translate(-CHAO.x, -CHAO.y);
    const ida = CABECA.total - 1, k = Math.floor(max(0, d - FECHAR) * CABECA.ritmo) % (ida * 2), n = k > ida ? ida * 2 - k : k; // vai e volta, sem salto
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
// Perspectiva: longe ela é pequena e fica perto do horizonte; chegando, cresce e desce até a areia.
    const perto = 1 / (1 + 4.6 * (1 - q) ** 1.6), altura = 34 * (1 - q) ** 0.9 + 16 * (1 - sv(0.86, 1, q));
    const x = 52 * (1 - perto), y = -horizonte * (1 - perto) + (CENTRO[1] - altura) * perto;
    // no voo a tela acompanha a ave
    tela.style.transform = `translate3d(${(-x * tam).toFixed(2)}px, 0, 0)`;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height);
    ctx.setTransform(-dpr * tam, 0, 0, dpr * tam, CX * dpr, CY * dpr); ctx.imageSmoothingQuality = "high";
    sombra(0, altura, sv(0.7, 1, q) * exp(-altura / 22));
    if (d >= 0) emPe(d, sv(0, 0.16, d));
    if (d < FECHAR) {
      // plana quase o tempo todo; só no fim ergue as asas uma vez, para tocar de leve
      const ultimoQuadro = VOO.total - 1, n = min(ultimoQuadro, q < 0.84 ? q / 0.84 * VOO.planando : VOO.planando + (q - 0.84) / 0.13 * (ultimoQuadro - VOO.planando));
      const n0 = Math.floor(n), mistura = n0 < VOO.planando ? n - n0 : 0, cresce = VOO.escala * perto;
      if (d < 0.2) { // patas descem pouco antes do toque
        ctx.save(); ctx.globalAlpha = sv(0.86, 0.94, q); ctx.translate(0, d < 0 ? y - CENTRO[1] : 0); ctx.scale(CHAO.escala, CHAO.escala); ctx.translate(-CHAO.x, -CHAO.y);
        ctx.drawImage(pousada, 0, 113, CHAO.w, CHAO.h - 113, 0, 113, CHAO.w, CHAO.h - 113); ctx.restore();
      }
      ctx.save(); ctx.translate(CENTRO[0], y); ctx.scale(cresce, cresce); ctx.rotate(0.14 * sv(0.84, 0.97, q) * (1 - sv(0, 0.35, d)));
      if (d < 0) {
        const surge = sv(0, 0.5, t); ctx.globalAlpha = surge;
        quadroVoo(n0, 0, 0, VOO.w, VOO.h, -VOO.x, -VOO.y);
        if (mistura > 0.02) { ctx.globalAlpha = mistura * surge; quadroVoo(n0 + 1, 0, 0, VOO.w, VOO.h, -VOO.x, -VOO.y); } // passa de um quadro ao outro sem tranco
      } else {
        const corte = VOO.y - 8;
        ctx.globalAlpha = 1 - sv(0.04, 0.24, d); quadroVoo(n0, 0, corte, VOO.w, VOO.h - corte, -VOO.x, corte - VOO.y);
        // as asas baixam para trás com calma e somem sobre o dorso
        const f = sv(0.05, FECHAR, d); ctx.globalAlpha = 1 - sv(0.62, FECHAR, d);
        ctx.translate(6, -8); ctx.rotate(1.25 * f); ctx.scale(1 - 0.5 * f, 1 - 0.42 * f); quadroVoo(n0, 0, 0, VOO.w, corte, -VOO.x - 6, -corte);
      }
      ctx.restore();
    }
  }
  function quadro(agora) {
    raf = requestAnimationFrame(quadro);
    if (scrollY > 130) { antes = agora; return; } // recolhida junto com a onda: descansa
    t += min(0.05, (agora - antes) / 1000 || 0); antes = agora;
    if (t > TOQUE + FECHAR + 0.2 && agora - ultimo < 90) return; // parada na areia, poucos quadros bastam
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
