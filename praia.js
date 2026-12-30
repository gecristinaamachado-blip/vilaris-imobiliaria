/* Filmes das sessões: cada quadro acompanha a rolagem, na ida e na volta.
   A rolagem e o filme nunca param. As frases têm relógio próprio: surgem, ficam para leitura e somem devagar.
   Quem rola muito rápido pula frases do meio, mas sempre chega à última. */
(() => {
  const celular = matchMedia("(max-width: 760px)").matches;
  function filme(id, pasta, total, aCadaQuadro, espera = 0) {
    const secao = document.getElementById(id), tela = secao && secao.querySelector("[data-filme]");
    if (!tela) return;
    const base = `${pasta}/${celular ? "mobile" : "desktop"}/f_`, ctx = tela.getContext("2d"), quadros = [];
    const momentos = [...secao.querySelectorAll(".momento")];
    const animarFrases = momentos.length ? window.frasesDeRolagem(secao, momentos, { SUBIR: 1.3, SAIR: 2.2, PARADA: 2, segura: true }) : () => {};
    let atual = 0, desenhado = -1, raf = 0, antes = 0, carregou = false;

    function carregar() {
      const ordem = [0, total - 1];
      for (const passo of [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!ordem.includes(i)) ordem.push(i);
      let k = 0;
      const proximo = () => {
        if (k >= ordem.length) return;
        const i = ordem[k++], img = new Image();
        img.onload = () => { quadros[i] = img; proximo(); };
        img.onerror = proximo;
        img.src = base + String(i + 1).padStart(4, "0") + ".webp";
      };
      for (let n = 0; n < 6; n++) proximo();
    }
    function desenhar(i) {
      let j = -1;
      for (let d = 0; d < total && j < 0; d++) j = quadros[i - d] ? i - d : quadros[i + d] ? i + d : -1;
      if (j < 0 || j === desenhado) return;
      const img = quadros[j];
      if (tela.width !== img.naturalWidth) { tela.width = img.naturalWidth; tela.height = img.naturalHeight; }
      ctx.drawImage(img, 0, 0);
      desenhado = j;
      tela.classList.add("pronto");
    }
    function quadro(agora) {
      const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000 || 0));
      antes = agora;
      const topo = secao.getBoundingClientRect().top, curso = secao.offsetHeight - innerHeight;
      // Sessão mais baixa que duas telas não fica presa: o filme anda enquanto ela atravessa a janela.
      const alvo = Math.min(1, Math.max(0, curso > innerHeight ? -topo / curso : (innerHeight * 0.6 - topo) / (secao.offsetHeight * 0.8)));
      atual += (alvo - atual) * (1 - Math.exp(-dt / 0.12));
      if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
      secao.style.setProperty("--p", atual.toFixed(4));
      const parte = Math.min(1, Math.max(0, (atual - espera) / (0.9 - espera)));
      desenhar(Math.round(parte * (total - 1)));
      animarFrases(dt, atual);
      if (aCadaQuadro) aCadaQuadro(agora, dt, parte, topo);
      raf = requestAnimationFrame(quadro);
    }
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      if (!carregou) { carregou = true; carregar(); }
      raf = requestAnimationFrame(quadro);
    }, { rootMargin: "150% 0px" }).observe(secao);
  }
  filme("praia", "assets/praia", celular ? 120 : 160);
  /* Imóvel na planta: a casa sobe conforme a rolagem; o cartão de vidro acompanha as fases da obra */
  const obra = document.getElementById("na-planta"), cartao = obra && obra.querySelector(".cartao3d");
  if (cartao) {
    const fases = [...cartao.querySelectorAll(".fases li")], limites = [0.07, 0.58, 0.94, Infinity]; // parte do filme em que cada fase termina
    const emPe = matchMedia("(max-width: 760px), (max-width: 1100px) and (orientation: portrait)");
    // O filme só aparece depois do cenário: um nunca surge sem o outro.
    const cenario = obra.querySelector(".obra-cenario"), fundo = cenario.querySelector("img"), mostrar = () => cenario.classList.add("pronto");
    fundo.decode().then(mostrar, mostrar);
    // No celular, o céu ocupa o espaço que o cartão deixa: o vídeo e as informações cabem juntos na tela.
    new ResizeObserver(() => obra.style.setProperty("--cartao", `${cartao.offsetHeight}px`)).observe(cartao);
    let mx = 0, my = 0, x = 0, y = 0, fase = -1;
    obra.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; } }, { passive: true });
    filme("na-planta", "assets/obra", celular ? 59 : 117, (agora, dt, parte, topo) => {
      const nova = limites.findIndex((l) => parte < l);
      if (nova !== fase) { fase = nova; fases.forEach((f, i) => { f.classList.toggle("agora", i === fase); f.classList.toggle("feita", i < fase); }); }
      const k = 1 - Math.exp(-dt / 0.18);
      x += (mx - x) * k; y += (my - y) * k;
      // Chega de dentro da tela e avança até ficar à frente dela.
      const e = Math.min(1, Math.max(0, (1 - topo / innerHeight) / 0.9)), s = e * e * (3 - 2 * e);
      cartao.style.transform = emPe.matches ? `translateY(${((1 - s) * 60).toFixed(1)}px)`
        : `translate3d(0, ${((1 - s) * 80 + Math.sin(agora / 1900) * 4).toFixed(2)}px, ${(-420 * (1 - s) + 40 * s).toFixed(1)}px) rotateY(${(-24 + 14 * s + x * 7).toFixed(2)}deg) rotateX(${(3 - y * 5).toFixed(2)}deg)`;
    }, 0.1);
  }
  filme("historia", "assets/historia", celular ? 100 : 160);
})();
