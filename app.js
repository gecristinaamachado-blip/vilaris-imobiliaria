(() => {
  const S = window.SITE || {};
  const mqReduzir = matchMedia("(prefers-reduced-motion: reduce)");
  const reduzir = mqReduzir.matches;
  // O filme segue a rolagem mesmo com "reduzir movimento": quem move é a pessoa. Nesse caso, sem suavização.
  const celular = matchMedia("(max-width: 760px)").matches;

  const suavizar = (valor) => { const x = Math.max(0, Math.min(1, valor)); return x * x * (3 - 2 * x); };

  window.frasesDeRolagem = (raiz, momentos, { SUBIR = 1.3, SAIR = 1.3, PARADA = 2.2, segura = false } = {}) => {
    /* Frases: a rolagem decide QUAL aparece; o relógio cuida do movimento. Cada uma surge subindo,
       para na tela (no mínimo PARADA segundos) e depois continua subindo até sumir. Sem recorte.
       s: 0 = embaixo, invisível; 1 = parada na tela; 2 = já subiu. */
    const CURSO = 64; // pixels
    // segura: a frase cumpre o tempo de leitura e some devagar mesmo que a rolagem já esteja adiante.
    const faixas = momentos.map((m) => ({
      m, de: Number(m.dataset.de || 0), ate: Number(m.dataset.ate || 1), linhas: [...m.children],
      s: Number(m.dataset.de || 0) === 0 ? 1 : 0, parada: 0
    }));
    const animar = (dt, p) => {
      const outra = (f) => faixas.some((g) => g !== f && p >= g.de && (p < g.ate || g.ate === 1));
      const sombra = { esquerda: 0, direita: 0 };
      for (const f of faixas) {
        let meta = p < f.de ? 0 : p < f.ate || f.ate === 1 ? 1 : 2;
        f.parada = f.s === 1 ? f.parada + dt : 0;
        // Rolou rápido demais: a frase termina de aparecer e fica o tempo de leitura, se nenhuma outra pedir a vez.
        if (f.s > 0 && f.s <= 1 && f.parada < PARADA && (segura ? meta !== 1 : meta === 2 && f.de > 0 && !outra(f))) meta = 1;
        // Longe da tela não há o que animar.
        if (f.s <= 0 && meta === 2) f.s = 2;
        if (f.s >= 2 && meta === 0) f.s = 0;
        // Uma frase por vez: a próxima espera a anterior sair, e quem sai abre caminho mais depressa.
        if (meta === 1 && (f.s <= 0 || f.s >= 2) && faixas.some((g) => g !== f && (segura ? g.s > 0.3 && g.s < 1.7 : g.s > 0 && g.s < 2))) meta = f.s;
        const passo = meta === 1 ? dt / SUBIR : dt / SAIR * (!segura && outra(f) ? 1.8 : 1);
        f.s = f.s < meta ? Math.min(meta, f.s + passo) : Math.max(meta, f.s - passo);
        const visivel = f.s > 0 && f.s < 2;
        f.m.classList.toggle("ativo", visivel);
        if (!visivel) continue;
        const n = Math.max(1, f.linhas.length - 1);
        f.linhas.forEach((linha, i) => {
          const a = 0.28 * i / n;
          const entrada = suavizar((Math.min(f.s, 1) - a) / (1 - a));
          const saida = suavizar((Math.max(f.s, 1) - 1 - a) / (1 - a));
          linha.style.setProperty("--leitura", (entrada * (1 - saida)).toFixed(3));
          linha.style.setProperty("--subida", ((1 - entrada - saida) * CURSO).toFixed(2) + "px");
        });
        const lado = f.m.dataset.lado;
        if (lado in sombra) sombra[lado] = Math.max(sombra[lado], suavizar(1 - Math.abs(1 - f.s)));
      }
      raiz.style.setProperty("--le", sombra.esquerda.toFixed(3));
      raiz.style.setProperty("--ld", sombra.direita.toFixed(3));
    };
    animar.faixas = faixas;
    return animar;
  };

  /* ── Rolagem que toca o filme ─────────────────────────────────────────── */
  const cine = document.querySelector(".cine");
  const canvas = cine && cine.querySelector(".cine-canvas");
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const total = S.frames.total;
    const padrao = celular ? S.frames.mobile : S.frames.desktop;
    const src = (i) => padrao.replace("{n}", String(i + 1).padStart(4, "0"));
    const quadros = new Array(total);
    const barra = cine.querySelector(".cine-progresso");
    const momentos = [...cine.querySelectorAll(".momento")];
    let pertoAntes = -1, alvo = 0, atual = 0, desenhado = -1;

    const caixaFiltro = cine.querySelector(".filtro");
    const filtroAltura = () => caixaFiltro ? caixaFiltro.offsetHeight - 56 : 0;

    const carregar = (i) => {
      if (quadros[i]) return quadros[i];
      const img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = () => { if (indice(atual) === i || desenhado === -1) desenhar(i, true); };
      return (quadros[i] = img);
    };

    // Carrega em passadas (1 a cada 8, depois 1 a cada 4…) para cobrir o filme inteiro cedo
    carregar(0);
    function preCarregar() {
      const fila = [], vistos = new Set([0]);
      for (const passo of [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!vistos.has(i)) { vistos.add(i); fila.push(i); }
      let k = 0;
      const lote = () => { for (let n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]); if (k < fila.length) setTimeout(lote, 40); };
      lote();
    }

    const pronto = (i) => quadros[i] && quadros[i].complete && quadros[i].naturalWidth;
    const maisProximo = (i) => {
      for (let d = 0; d < total; d++) {
        if (pronto(i - d)) return i - d;
        if (pronto(i + d)) return i + d;
      }
      return -1;
    };

    // No celular a placa termina antes do título, em qualquer tamanho de tela.
    const titulo = cine.querySelector(".momento--primeiro h1");
    let abaixo = 0;
    const medirTitulo = () => {
      if (!titulo) return;
      const m = titulo.closest(".momento"), topoTitulo = titulo.offsetTop + (titulo.offsetParent === m ? m.offsetTop : 0);
      abaixo = canvas.clientHeight - topoTitulo;
      cine.style.setProperty("--titulo", `${abaixo}px`);
    };
    if (document.fonts) document.fonts.ready.then(() => { medirTitulo(); desenhado = -1; });

    const ajustar = () => {
      medirTitulo();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      desenhado = -1;
      desenhar(indice(atual), true);
    };

    function desenhar(i, forcar) {
      const j = maisProximo(i);
      const perto = Math.min(1, Math.max(0, (atual / (total - 1) - 0.045) / (PARADO - 0.045)));
      if (j < 0 || (j === desenhado && perto === pertoAntes && !forcar)) return;
      pertoAntes = perto;
      const img = quadros[j];
      const cw = canvas.width, ch = canvas.height;
      // Medidas em pixels do quadro original (1248 x 640).
      const cheio = Math.max(cw / 1248, ch / 640);
      const cortado = ch - 640 * cheio; // negativo: o que não cabe na altura
      // Enquanto a porta abre, o quadro fica preso em cima (fechadura à vista); depois centraliza.
      const f = j / (total - 1), solta = suavizar((f - 0.24) / 0.16);
      const fim = { e: cheio, x: (cw - 1248 * cheio) / 2, y: cortado * 0.5 * solta };
      let r = fim;
      if (perto < 1 && porta.naturalWidth) {
        const dpr = cw / canvas.clientWidth, barraTopo = (celular ? 64 : 70) * dpr, base = celular ? (abaixo ? (abaixo + 14) * dpr : ch * 0.52) : filtroAltura() * dpr;
        const alto = 735, livre = ch - base - barraTopo; // da folga acima da chapa até o fim da placa
        const e = Math.min(livre / alto, celular ? 1e9 : cw * 0.15 / 269);
        const ini = { e, x: cw * (celular ? 0.5 : 0.29) - 624 * e, y: barraTopo + (livre - alto * e) / 2 + 113 * e };
        const v = suavizar(perto);
        const en = ini.e * Math.pow(fim.e / ini.e, v), k = fim.e === ini.e ? v : (en - ini.e) / (fim.e - ini.e);
        r = { e: en, x: ini.x + (fim.x - ini.x) * k, y: ini.y + (fim.y - ini.y) * k };
        const p = porta.naturalWidth / 3148;
        ctx.drawImage(porta, r.x - 500 * r.e, r.y - 700 * r.e, porta.naturalWidth / p * r.e, porta.naturalHeight / p * r.e);
        ctx.globalAlpha = suavizar((perto - 0.75) / 0.25); // o filme assume quando já cobre a tela
      }
      ctx.drawImage(img, r.x, r.y, 1248 * r.e, 640 * r.e);
      ctx.globalAlpha = 1;
      desenhado = j;
      canvas.classList.add("pronto");
      atualizarMomentos();
    }

    // Início: a porta inteira, com a fechadura completa. A câmera chega perto antes de o filme começar.
    const PARADO = 0.1; // parte da rolagem usada nessa aproximação
    const porta = new Image();
    porta.src = S.frames.porta;
    porta.onload = () => { desenhado = -1; };
    const indice = (a) => Math.round(Math.max(0, (a / (total - 1) - PARADO) / (1 - PARADO)) * (total - 1));

    const progresso = () => {
      const r = cine.getBoundingClientRect();
      const curso = cine.offsetHeight - canvas.parentElement.clientHeight;
      return Math.min(1, Math.max(0, -r.top / (curso || 1)));
    };

    const posicao = () => atual / Math.max(1, total - 1);
    function atualizarMomentos() {
      const p = posicao();
      cine.style.setProperty("--inicio", 1 - suavizar((p - 0.03) / 0.045)); // sombra atrás do título
      if (barra) barra.style.setProperty("--andamento", p);
    }
    const animarFrases = window.frasesDeRolagem(cine, momentos);

    let raf = 0, antes = 0;
    const quadro = (agora) => {
      const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000 || 0));
      antes = agora;
      alvo = progresso() * (total - 1);
      atual += (alvo - atual) * (1 - Math.exp(-dt / 0.12)); // suaviza os degraus da roda do mouse
      if (Math.abs(alvo - atual) < 0.05) atual = alvo;
      desenhar(indice(atual));
      atualizarMomentos();
      animarFrases(dt, posicao());
      raf = requestAnimationFrame(quadro);
    };

    addEventListener("resize", ajustar);
    function iniciar() {
      cancelAnimationFrame(raf);
      ajustar();
      preCarregar();
      raf = requestAnimationFrame(quadro);
    }
    iniciar();
  }

  /* ── Topo, menu do celular, WhatsApp flutuante ────────────────────────── */
  const topo = document.querySelector(".topo");
  const onda = document.querySelector(".onda"), ondaFilme = onda && onda.querySelector("video"), gaivota = document.querySelector(".gaivota");
  const whats = document.querySelector(".whats");
  const formEl = document.querySelector(".form");
  const areas = document.querySelectorAll("[data-esconde-whats]"), naTela = new Set();
  let formNaTela = false; // o botão flutuante some para não cobrir o "Enviar"
  const aoRolar = () => {
    topo && topo.classList.toggle("rolou", scrollY > 40);
    if (topo && cine) {
      // O cabeçalho se recolhe junto com o começo da rolagem e volta quando o filme da abertura termina.
      const h = topo.offsetHeight, fim = cine.offsetTop + cine.offsetHeight - innerHeight;
      const some = Math.min(1, Math.max(0, scrollY / 120)), volta = Math.min(1, Math.max(0, (scrollY - fim) / 160));
      topo.style.transform = `translateY(${(-(h + 2) * some * (1 - volta)).toFixed(1)}px)`;
      if (onda) {
        // No alto da página o menu fica sobre a onda, que recua junto com ele. Fora da tela, o vídeo descansa.
        topo.classList.toggle("sobre-onda", some < 1);
        onda.style.transform = `translateY(${(-100 * some).toFixed(1)}%)`;
        if (gaivota) { gaivota.style.transform = `translateY(${(-onda.offsetHeight * some).toFixed(1)}px)`; gaivota.style.opacity = 1 - some; }
        if (some < 1 && ondaFilme.paused) ondaFilme.play().catch(() => {});
        else if (some === 1 && !ondaFilme.paused) ondaFilme.pause();
      }
    }
    whats && whats.classList.toggle("visivel", scrollY > (cine ? cine.offsetHeight - innerHeight * 0.6 : 400) && !formNaTela);
  };
  const olho = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target)));
    formNaTela = naTela.size > 0;
    aoRolar();
  });
  areas.forEach((a) => olho.observe(a));
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  const menu = document.querySelector(".menu");
  const menuBotao = document.querySelector(".menu-botao");
  if (menu && menuBotao) {
    const fechar = () => { menu.classList.remove("aberto"); menuBotao.setAttribute("aria-expanded", "false"); menuBotao.textContent = "Menu"; };
    menuBotao.addEventListener("click", () => {
      const abrir = !menu.classList.contains("aberto");
      menu.classList.toggle("aberto", abrir);
      menuBotao.setAttribute("aria-expanded", String(abrir));
      menuBotao.textContent = abrir ? "Fechar" : "Menu";
      if (abrir) topo.classList.add("rolou");
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", fechar));
    addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });
  }

  /* ── Entrada discreta das seções (uma vez) ────────────────────────────── */
  const alvos = document.querySelectorAll("[data-revelar]");
  if (reduzir || !("IntersectionObserver" in window)) alvos.forEach((el) => el.classList.add("visto"));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -12% 0px" });
    alvos.forEach((el) => io.observe(el));
  }
  document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ── Links de WhatsApp (botão flutuante e qualquer [data-whats]) ──────── */
  if (S.whatsapp) {
    const num = String(S.whatsapp.numero || "").replace(/\D/g, "");
    const url = `https://wa.me/${num}?text=${encodeURIComponent(S.whatsapp.mensagem || "")}`;
    document.querySelectorAll("[data-whats]").forEach((a) => { a.href = url; a.target = "_blank"; a.rel = "noopener"; });
  }

  /* ── Formulário → e-mail ──────────────────────────────────────────────── */
  if (formEl && S.contato) {
    const status = formEl.querySelector(".form-status");
    const botao = formEl.querySelector("button[type=submit]");
    const avisar = (txt, tipo) => { status.textContent = txt; status.className = `form-status campo--inteiro ${tipo || ""}`; };

    formEl.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (formEl.elements._honey.value) return; // robô
      let valido = true;
      formEl.querySelectorAll("[required]").forEach((c) => {
        if (c.matches(":disabled")) return;
        const ok = c.tagName === "SELECT" ? c.validity.valid : c.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value) : c.value.trim().length > 1;
        c.closest(".campo").classList.toggle("erro", !ok);
        c.setAttribute("aria-invalid", String(!ok));
        if (c.nextElementSibling?.matches(".seletor-cine")) c.nextElementSibling.setAttribute("aria-invalid", String(!ok));
        if (!ok) valido = false;
      });
      if (!valido) return avisar("Confira os campos destacados", "falha");

      const dados = Object.fromEntries(new FormData(formEl));
      delete dados._honey;
      const assunto = S.contato.assunto || `Novo contato pelo site ${S.nome || ""}`;
      let url, corpo;
      if (S.contato.web3formsChave) {
        url = "https://api.web3forms.com/submit";
        corpo = { access_key: S.contato.web3formsChave, subject: assunto, from_name: S.nome, ...dados };
      } else {
        url = `https://formsubmit.co/ajax/${encodeURIComponent(S.contato.email)}`;
        corpo = { _subject: assunto, _template: "table", _captcha: "false", ...dados };
      }

      botao.disabled = true;
      avisar("Enviando");
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(corpo),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        formEl.reset();
        avisar(S.contato.sucesso || "Recebemos seu contato", "ok");
      } catch (e) {
        console.warn("Falha no envio do formulário:", e);
        avisar(S.contato.falha || "Não foi possível enviar agora", "falha");
      } finally {
        botao.disabled = false;
      }
    });
  }
})();
