/* Vitrine, filtro, ficha, pedido sob medida, simulador, carrossel e botões da Vilaris. */
(() => {
  const S = window.SITE, LISTA = window.IMOVEIS || [];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { reais, plural, juntar, zap, criar, metros, lerFiltro, passa, abrir, arrastavel } = window.CATALOGO;

  /* ── Vitrine e filtro ── */
  const grade = $("#grade"), contagem = $("#contagem"), verTodos = $("#ver-todos");
  const filtros = $$(".filtro"), INICIAIS = 6;
  let pertoDoMar = false;

  function cartao(i) {
    const a = criar("a", "imovel");
    a.href = `#${i.id}`;
    a.dataset.imovel = i.id;
    const quadro = criar("span", "imovel-foto"), img = criar("img");
    img.src = `assets/img/${i.foto}-p.webp`;
    img.srcset = `assets/img/${i.foto}-p.webp 720w, assets/img/${i.foto}.webp 1400w`;
    img.sizes = "(max-width: 760px) 92vw, 640px";
    img.width = 1536; img.height = 1024; img.loading = "lazy";
    img.alt = `${i.titulo}, ${i.cidade}`;
    const mais = criar("span", "mais-fotos vidro", "Ver mais fotos");
    const selo = metros(i) === 0 ? ["Frente mar", "mar"] : [i.situacao, { Novo: "novo", "Na planta": "planta", Usado: "usado" }[i.situacao]];
    quadro.append(img, criar("span", `selo selo--${selo[1]}`, selo[0]), mais);
    const h = criar("h3", "", i.titulo);
    a.append(quadro,
      criar("span", "imovel-local", `${i.cidade}, ${i.bairro} · ${i.situacao}`), h,
      criar("span", "imovel-preco", reais(i.preco)),
      criar("span", "imovel-dados", `${plural(i.quartos, "quarto", "quartos")} · ${plural(i.banheiros, "banheiro", "banheiros")} · ${plural(i.vagas, "vaga", "vagas")} · ${i.area} m²`));
    return a;
  }

  function mostrar() {
    const f = lerFiltro($("#filtro-vitrine"));
    const filtrando = Object.values(f).some(Boolean) || pertoDoMar;
    let achados = LISTA.filter((i) => passa(i, f) && (!pertoDoMar || metros(i) < 1000));
    if (pertoDoMar) achados.sort((a, b) => metros(a) - metros(b));
    // Sem combinação exata, mostra os que mais atendem ao que a pessoa pediu.
    const exatos = achados.length > 0;
    if (!exatos) {
      const pontos = (i) => Object.entries(f).filter(([k, x]) => x && passa(i, { [k]: x })).length + (f.cidade && i.cidade === f.cidade ? 0.5 : 0);
      achados = [...LISTA].sort((a, b) => pontos(b) - pontos(a)).slice(0, 3);
    }
    const visiveis = (filtrando ? achados : achados.filter((i) => !i.destaque)).slice(0, INICIAIS); // o destaque já aparece no filme
    grade.replaceChildren(...visiveis.map(cartao));
    [...grade.children].forEach((e, k) => { e.classList.add("cena"); e.style.setProperty("--i", k % 3); });
    contagem.textContent = exatos ? plural(achados.length, "imóvel", "imóveis") + (pertoDoMar ? " perto do mar" : "") : "Os mais próximos da sua busca";
    // A galeria abre com os mesmos filtros escolhidos aqui.
    verTodos.href = "imoveis.html" + (exatos && Object.values(f).some(Boolean) ? `?${new URLSearchParams(Object.entries(f).filter(([, x]) => x))}` : "");
    $("#limpar").hidden = !filtrando;
    dispatchEvent(new Event("scroll"));
  }

  const copiar = (de) => {
    const v = lerFiltro(de);
    filtros.filter((f) => f !== de).forEach((f) => Object.keys(v).forEach((k) => { f.elements[k].value = v[k]; }));
    window.atualizarSeletores && window.atualizarSeletores();
  };
  const paginaFiltrada = (f) => { const usados = Object.entries(lerFiltro(f)).filter(([, x]) => x); return "imoveis.html" + (usados.length ? `?${new URLSearchParams(usados)}` : ""); };
  filtros.forEach((f) => {
    f.addEventListener("change", () => { copiar(f); mostrar(); });
    f.addEventListener("submit", (e) => { e.preventDefault(); copiar(f); mostrar(); window.TELAS.abrirPagina(paginaFiltrada(f), "Imóveis encontrados"); });
  });
  $("#limpar").addEventListener("click", () => {
    filtros.forEach((f) => [...f.elements].forEach((c) => { if (c.name) c.value = ""; }));
    window.atualizarSeletores && window.atualizarSeletores();
    pertoDoMar = false;
    mostrar();
  });

  $$("[data-ver-praia]").forEach((b) => b.addEventListener("click", () => {
    const f = $("#filtro-vitrine");
    [...f.elements].forEach((c) => { if (c.name) c.value = c.name === "tipo" ? b.dataset.verPraia : ""; });
    pertoDoMar = true;
    copiar(f); mostrar();
  }));

  /* Imóvel em destaque, no fim do filme da praia */
  const d = LISTA.find((i) => i.destaque), caixa = $("#destaque");
  if (d) {
    const por = (n, v) => { $(`[data-d="${n}"]`, caixa).textContent = v; };
    por("local", `${d.cidade}, ${d.bairro}`);
    por("titulo", d.titulo);
    por("preco", reais(d.preco));
    por("dados", `${plural(d.quartos, "quarto", "quartos")} · ${plural(d.banheiros, "banheiro", "banheiros")} · ${plural(d.vagas, "vaga", "vagas")} · ${d.area} m²`);
    $('[data-d="simular"]', caixa).href = `financiamento.html?valor=${d.preco}`;
    const b = $('[data-d="fotos"]', caixa);
    b.href = `#${d.id}`;
    b.addEventListener("click", (e) => { e.preventDefault(); abrir(d.id); });
  } else caixa.remove();

  grade.addEventListener("click", (e) => {
    const a = e.target.closest("[data-imovel]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    abrir(a.dataset.imovel);
  });

  /* ── Carrossel: o imóvel clicado vem para a frente; os outros ficam atrás, nas laterais ── */
  (() => {
    const roda = $("#roda"), lista = LISTA.filter((i) => i.vitrine), n = lista.length;
    if (!n) return $("#vitrine").remove();
    const cartas = lista.map((i, k) => {
      const li = criar("li", "carta"), foto = criar("button", "carta-foto"), img = criar("img"), info = criar("div", "carta-info");
      foto.type = "button";
      img.src = `assets/img/${i.foto}-p.webp`;
      img.srcset = `assets/img/${i.foto}-p.webp 720w, assets/img/${i.foto}.webp 1400w`;
      img.sizes = "(max-width: 760px) 120vw, 860px";
      img.width = 1536; img.height = 1024; img.loading = "lazy"; img.draggable = false; img.alt = "";
      foto.append(img);
      foto.addEventListener("click", () => (k === frente() ? abrir(i.id) : irPara(k)));
      const acoes = criar("div", "acoes"), mais = criar("button", "botao"), visita = criar("a", "botao botao--suave");
      mais.type = "button";
      mais.append(criar("span", "", "Ver mais fotos"));
      mais.addEventListener("click", () => abrir(i.id));
      visita.append(criar("span", "", "Agendar visita"));
      visita.href = zap(`Olá, quero visitar o imóvel ${i.id}: ${i.titulo}, em ${i.cidade} (${reais(i.preco)}).`);
      visita.target = "_blank"; visita.rel = "noopener";
      acoes.append(mais, visita);
      info.append(criar("p", "carta-local", `${i.cidade}, ${i.bairro} · ${i.situacao}`), criar("h3", "", i.titulo), criar("p", "carta-preco", reais(i.preco)),
        criar("p", "carta-dados", `${plural(i.quartos, "quarto", "quartos")} · ${plural(i.banheiros, "banheiro", "banheiros")} · ${plural(i.vagas, "vaga", "vagas")} · ${i.area} m²`), acoes);
      li.append(foto, info);
      return { li, foto, info, i };
    });
    roda.append(...cartas.map((c) => c.li));

    let pos = 0, meta = 0, raf = 0, antes = 0;
    const volta = (x) => ((x % n) + n) % n, frente = () => volta(Math.round(meta));
    const longe = (k, de) => volta(k - de + n / 2) - n / 2; // distância mais curta, dando a volta
    function pintar() {
      const f = frente();
      cartas.forEach((c, k) => {
        const d = longe(k, pos), a = Math.abs(d), perto = Math.min(1, a), resto = Math.min(2, Math.max(0, a - 1));
        const x = Math.sign(d) * (perto * 58 + resto * 34), some = Math.min(1, Math.max(0, 2.9 - a));
        c.li.style.transform = `translateX(${x.toFixed(2)}%) scale(${(1 - perto * 0.24 - resto * 0.12).toFixed(4)})`;
        c.li.style.zIndex = 100 - Math.round(a * 10);
        c.li.style.opacity = some.toFixed(3);
        c.li.style.visibility = some < 0.02 ? "hidden" : "visible";
        c.li.style.setProperty("--sombra", (perto * 0.42 + resto * 0.12).toFixed(3));
        c.info.style.opacity = Math.max(0, 1 - a * 2.4).toFixed(3);
        c.info.style.visibility = a > 0.4 ? "hidden" : "visible";
        c.li.classList.toggle("na-frente", k === f);
        c.foto.setAttribute("aria-label", k === f ? `Abrir fotos: ${c.i.titulo}` : `Trazer para a frente: ${c.i.titulo}, ${c.i.cidade}`);
      });
    }
    function andar(agora) {
      const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000));
      antes = agora;
      pos += (meta - pos) * (1 - Math.exp(-dt / 0.16));
      if (Math.abs(meta - pos) < 0.001) pos = meta;
      pintar();
      raf = pos === meta ? 0 : requestAnimationFrame(andar);
    }
    const mover = () => { if (!raf) { antes = performance.now(); raf = requestAnimationFrame(andar); } };
    function levarA(m) { meta = m; mover(); const c = cartas[frente()].i; $("#roda-aviso").textContent = `${c.titulo}, ${c.cidade}, ${reais(c.preco)}`; }
    const irPara = (k) => levarA(Math.round(meta) + longe(k, Math.round(meta)));
    $$("[data-gira]").forEach((b) => b.addEventListener("click", () => levarA(Math.round(meta) + +b.dataset.gira)));
    roda.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!d) return;
      e.preventDefault();
      levarA(Math.round(meta) + d);
      cartas[frente()].li.style.visibility = "visible";
      cartas[frente()].foto.focus({ preventScroll: true });
    });
    /* Arrastar com o mouse ou o dedo */
    let toque = null, arrastou = false;
    roda.addEventListener("pointerdown", (e) => { arrastou = false; if (e.button === 0) toque = { x: e.clientX, de: meta, id: e.pointerId }; });
    roda.addEventListener("pointermove", (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const dx = e.clientX - toque.x;
      if (!arrastou && Math.abs(dx) < 8) return;
      if (!arrastou) { arrastou = true; roda.setPointerCapture(e.pointerId); }
      meta = toque.de - dx / (cartas[0].li.offsetWidth * 0.6);
      mover();
    });
    const soltar = (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const de = toque.de;
      toque = null;
      if (arrastou) levarA(Math.abs(meta - de) > 0.15 && Math.round(meta) === de ? de + Math.sign(meta - de) : Math.round(meta));
    };
    roda.addEventListener("pointerup", soltar);
    roda.addEventListener("pointercancel", soltar);
    roda.addEventListener("click", (e) => { if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; } }, true);
    pintar();
    // As fotos começam a carregar antes de a sessão chegar à tela.
    new IntersectionObserver(([e], olho) => {
      if (!e.isIntersecting) return;
      $$("img", roda).forEach((im) => { im.loading = "eager"; });
      olho.disconnect();
    }, { rootMargin: "250% 0px" }).observe(roda);
  })();

  /* ── Monte o imóvel ── */
  const pedido = $("#pedido"), frase = $("#pedido-frase");
  const marcados = (n) => $$(`[name="${n}"]:checked`, pedido).map((c) => c.value);
  const vagasTexto = () => {
    const v = marcados("p-vagas")[0], g = marcados("p-garagem")[0] || "";
    if (!v) return "";
    const s = v === "1" ? "" : "s";
    return `${v === "4" ? "4 ou mais" : v} vaga${s}${g === "coberta" ? ` coberta${s}` : g ? ` ${g}` : ""}`;
  };
  function textoPedido() {
    const um = (n) => marcados(n)[0] || "", conta = (v, s, p) => v && `${v === "4" ? "4 ou mais" : v} ${v === "1" ? s : p}`;
    const local = um("p-local"), tipo = um("p-tipo"), cidades = marcados("p-cidade"), lazer = marcados("p-lazer"), casa = tipo === "casa";
    let t = `Procuro ${tipo ? (casa ? "uma " : "um ") + tipo : "um imóvel"}`;
    const sit = um("p-situacao");
    if (sit) t += ` ${casa ? sit.replace(/^(nov|usad|pront)o/, "$1a") : sit}`;
    if (local) t += local === "condominio" ? " em condomínio" : " fora de condomínio";
    const comodos = [conta(um("p-suites"), "quarto com suíte", "quartos com suíte"), conta(um("p-quartos"), "quarto sem suíte", "quartos sem suíte"), conta(um("p-banheiros"), um("p-suites") ? "outro banheiro" : "banheiro", um("p-suites") ? "outros banheiros" : "banheiros"), vagasTexto()].filter(Boolean);
    if (comodos.length) t += `, com ${juntar(comodos)}`;
    if (cidades.length) t += `, em ${juntar(cidades).replace(/ e ([^,]*)$/, " ou $1")}`;
    if (um("p-praia")) t += `, ${um("p-praia")}`;
    if (pedido.elements["p-valor"].value) t += `, até ${reais(+pedido.elements["p-valor"].value)}`;
    if (lazer.length) t += `. ${local === "condominio" ? "No condomínio" : "Na área externa"}: ${juntar(lazer)}`;
    return t + ".";
  }
  const convite = frase.textContent, aviso = $("#pedido-aviso"), svg = $("#planta");
  const escolhas = $("#escolhas"), final = $("#final");
  const um = (n) => marcados(n)[0] || "";
  const ficha3 = () => ({ local: um("p-local"), cidades: marcados("p-cidade"), garagem: um("p-garagem"), tipo: um("p-tipo"), suites: +um("p-suites"), quartos: +um("p-suites") + +um("p-quartos"), banheiros: +um("p-suites") + +um("p-banheiros"), vagas: +um("p-vagas"), lazer: marcados("p-lazer"), praia: um("p-praia"), tecnica: um("p-situacao") === "na planta" });
  const atualizarPedido = (construir) => {
    const t = textoPedido();
    frase.textContent = t === "Procuro um imóvel." ? convite : t;
    window.desenharPlanta(svg, ficha3(), construir === true);
  };
  const mostrarFinal = (sim) => { final.hidden = !sim; escolhas.hidden = sim; pedido.classList.toggle("concluido", sim); };
  /* Um passo por vez; cada lugar (em condomínio ou fora) mostra só as opções que combinam com ele */
  const etapas = $$(".etapa", pedido), abas = $$("[data-ir]", pedido);
  let etapa = 0;
  const mostrarLugar = () => {
    const local = um("p-local");
    $$("[data-local]", pedido).forEach((b) => {
      b.hidden = b.dataset.local !== local;
      if (b.hidden) $$("input", b).forEach((c) => { c.checked = false; });
    });
  };
  const irPara = (i, foco, junto = foco) => {
    if (i > 0 && !um("p-local")) { aviso.textContent = "Escolha primeiro: em condomínio ou fora de condomínio"; i = 0; }
    else if (i > 0 && !um("p-tipo")) { aviso.textContent = "Escolha o tipo de imóvel, a planta parte dele"; i = 0; }
    else aviso.textContent = "";
    etapa = i;
    etapas.forEach((p, k) => { p.hidden = k !== i; });
    abas.forEach((a, k) => { k === i ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current"); a.classList.toggle("feito", k < i); });
    $("#voltar").hidden = i === 0;
    $("#recomecar").hidden = !um("p-local");
    $("#avancar").hidden = i === etapas.length - 1;
    $("#concluir").hidden = i !== etapas.length - 1;
    // No celular, cada passo começa com o desenho e as opções juntos na tela.
    if (junto && matchMedia("(max-width: 900px)").matches) pedido.scrollIntoView();
    if (foco) { const c = $$("input", etapas[i]).find((x) => x.offsetParent); if (c) c.focus({ preventScroll: true }); }
  };
  abas.forEach((a, k) => a.addEventListener("click", () => irPara(k, false, true)));
  $("#avancar").addEventListener("click", () => irPara(etapa + 1, true));
  $("#voltar").addEventListener("click", () => irPara(etapa - 1, true));
  escolhas.addEventListener("change", (e) => {
    aviso.textContent = "";
    if (e.target.name === "p-local") mostrarLugar();
    if (e.target.name === "p-garagem" && !um("p-vagas")) $('[name="p-vagas"][value="1"]', pedido).checked = true;
    $("#recomecar").hidden = !um("p-local");
    atualizarPedido();
  });
  pedido.addEventListener("reset", () => setTimeout(() => { mostrarFinal(false); mostrarLugar(); irPara(0); atualizarPedido(); }));
  $("#concluir").addEventListener("click", () => {
    if (!um("p-tipo")) return irPara(1);
    const maiuscula = (t) => t && t[0].toUpperCase() + t.slice(1), n = (x) => (x === "4" ? "4 ou mais" : x);
    const valor = +pedido.elements["p-valor"].value;
    const linhas = [["Imóvel", `${maiuscula(um("p-tipo"))} ${um("p-local") === "condominio" ? "em condomínio" : "fora de condomínio"}`], ["Momento", maiuscula(um("p-situacao"))], ["Cidade", juntar(marcados("p-cidade")).replace(/ e ([^,]*)$/, " ou $1")], ["Quartos com suíte", n(um("p-suites"))], ["Quartos sem suíte", n(um("p-quartos"))], [um("p-suites") ? "Outros banheiros" : "Banheiros", n(um("p-banheiros"))], ["Garagem", vagasTexto()],
      ["Lazer", maiuscula(juntar(marcados("p-lazer")))], ["Praia", maiuscula(um("p-praia"))], ["Investimento", valor ? `Até ${reais(valor)}` : ""]].filter(([, x]) => x);
    $("#resumo").replaceChildren(...linhas.flatMap(([r, x]) => [criar("dt", "", r), criar("dd", "", x)]));
    mostrarFinal(true);
    pedido.scrollIntoView();
    $("#final-titulo").focus({ preventScroll: true });
    atualizarPedido(true);
  });
  $("#ajustar").addEventListener("click", () => { mostrarFinal(false); irPara(0); atualizarPedido(); pedido.scrollIntoView(); });
  pedido.addEventListener("submit", (e) => {
    e.preventDefault();
    if (final.hidden) return $("#concluir").click();
    const obs = pedido.elements["p-obs"].value.trim();
    pedidoFinal = textoPedido() + (obs ? ` Também quero: ${obs}${/[.!?]$/.test(obs) ? "" : "."}` : "");
    $(".contato-pedido", contato).textContent = pedidoFinal;
    contatoForm.hidden = false; contatoOk.hidden = true; avisar("");
    contato.showModal();
    window.TELAS.registrar(contato);
    contatoForm.elements.nome.focus();
  });

  /* ── Praias de cada cidade: a foto do meio fica em destaque; setas, dedo ou botões das cidades ── */
  (() => {
    const orla = $("#orla"), fotosReais = [...orla.children], total = fotosReais.length, SOBRA = 2;
    // Cópias nas pontas: o carrossel dá a volta sem fim nem espaço vazio.
    const copia = (li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.inert = true; return c; };
    orla.prepend(...fotosReais.slice(-SOBRA).map(copia)); orla.append(...fotosReais.slice(0, SOBRA).map(copia));
    const fotosP = [...orla.children], abas = $$("[data-ir-praia]"), setasP = $$("[data-praia]");
    let raf = 0, espera = 0;
    const centro = (li) => Math.min(orla.scrollWidth - orla.clientWidth, Math.max(0, li.offsetLeft - (orla.clientWidth - li.offsetWidth) / 2));
    const noMeio = () => fotosP.reduce((m, li, k) => (Math.abs(centro(li) - orla.scrollLeft) < Math.abs(centro(fotosP[m]) - orla.scrollLeft) ? k : m), 0);
    let alvoP = SOBRA, abaAtual = "";
    // Parou numa cópia? Troca pela foto verdadeira, igual, sem ninguém perceber.
    const acertar = () => {
      const k = noMeio(), certo = SOBRA + ((k - SOBRA + total) % total);
      if (certo === k || raf || orla.classList.contains("arrastando")) return;
      orla.classList.add("sem-transicao");
      orla.style.scrollSnapType = "none";
      orla.scrollLeft += centro(fotosP[certo]) - centro(fotosP[k]);
      situar();
      orla.offsetWidth;
      orla.style.scrollSnapType = "";
      requestAnimationFrame(() => requestAnimationFrame(() => orla.classList.remove("sem-transicao")));
    };
    const situar = () => {
      espera = 0;
      const k = noMeio(), cidade = fotosP[k].dataset.cidade;
      if (!raf) alvoP = k;
      fotosP.forEach((li, n) => li.classList.toggle("no-meio", n === k));
      abas.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.irPraia === cidade)));
      if (cidade !== abaAtual) {
        abaAtual = cidade;
        const b = abas.find((x) => x.dataset.irPraia === cidade), faixa = b.parentElement;
        faixa.scrollLeft = b.offsetLeft - faixa.offsetLeft - (faixa.clientWidth - b.offsetWidth) / 2;
      }
    };
    const irP = (k) => {
      alvoP = Math.min(fotosP.length - 1, Math.max(0, k));
      cancelAnimationFrame(raf);
      const de = orla.scrollLeft, ate = centro(fotosP[alvoP]);
      let inicio = 0;
      orla.style.scrollSnapType = "none";
      const passo = (t) => {
        inicio = inicio || t;
        const p = Math.min(1, (t - inicio) / 700), s = 1 - (1 - p) ** 3;
        orla.scrollLeft = de + (ate - de) * s;
        if (p < 1) raf = requestAnimationFrame(passo); else { raf = 0; situar(); acertar(); orla.style.scrollSnapType = ""; }
      };
      raf = requestAnimationFrame(passo);
    };
    setasP.forEach((b) => b.addEventListener("click", () => irP(alvoP + +b.dataset.praia)));
    abas.forEach((b) => b.addEventListener("click", () => irP(SOBRA + fotosReais.findIndex((li) => li.dataset.cidade === b.dataset.irPraia))));
    fotosP.forEach((li, k) => $("img", li).addEventListener("click", () => { if (!li.classList.contains("no-meio")) irP(k); }));
    orla.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && e.target === orla) { e.preventDefault(); irP(alvoP + d); } });
    orla.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { cancelAnimationFrame(raf); raf = 0; orla.style.scrollSnapType = ""; } });
    arrastavel(orla, { centro: true, ir: irP, comecar: () => { cancelAnimationFrame(raf); raf = 0; } });
    orla.addEventListener("scroll", () => { espera = espera || requestAnimationFrame(situar); }, { passive: true });
    orla.addEventListener("scrollend", acertar);
    const alinhar = () => { if (!raf) { orla.scrollLeft = centro(fotosP[alvoP]); situar(); } };
    let larguraP = 0;
    new ResizeObserver(() => { if (orla.clientWidth !== larguraP) { larguraP = orla.clientWidth; alinhar(); } }).observe(orla);
    alinhar();
  })();

  /* Conheça o corretor: a foto abre a tela com a história dele */
  $$("[data-perfil]").forEach((b) => {
    const tela = $("#" + b.dataset.perfil);
    b.addEventListener("click", () => { tela.showModal(); window.TELAS.registrar(tela); tela.scrollTop = 0; });
    tela.addEventListener("click", (e) => { if (e.target === tela || e.target.closest(".ficha-fechar")) tela.close(); });
  });

  /* Formulário de contato: envia o pedido por e-mail, sem abrir o WhatsApp */
  const contato = $("#contato"), contatoForm = $("#contato-form"), contatoOk = $(".contato-ok", contato);
  let pedidoFinal = "";
  const avisar = (texto, campos = []) => {
    $(".contato-aviso", contato).textContent = texto;
    ["nome", "telefone", "email"].forEach((n) => contatoForm.elements[n].setAttribute("aria-invalid", String(campos.includes(n))));
    if (campos.length) contatoForm.elements[campos[0]].focus();
  };
  contato.addEventListener("click", (e) => { if (e.target === contato || e.target.closest(".ficha-fechar, [data-fechar]")) contato.close(); });
  contatoForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const c = contatoForm.elements, nome = c.nome.value.trim(), telefone = c.telefone.value.trim(), email = c.email.value.trim();
    if (c._honey.value) return; // robô
    const digitos = telefone.replace(/\D/g, "").length, emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    if (nome.length < 2) return avisar("Escreva seu nome", ["nome"]);
    if (!telefone && !email) return avisar("Informe um telefone ou um e-mail", ["telefone", "email"]);
    if (telefone && (digitos < 10 || digitos > 13)) return avisar("Confira o telefone, com DDD", ["telefone"]);
    if (email && !emailOk) return avisar("Confira o e-mail", ["email"]);
    const destino = S.contato || {}, chave = destino.web3formsChave;
    if (!chave && (!destino.email || /\.example$/.test(destino.email))) return avisar("Site em demonstração: o pedido não foi enviado. Falta cadastrar o e-mail da imobiliária.");
    const botao = $("button[type=submit]", contatoForm), assunto = `Imóvel dos sonhos: pedido de ${nome}`;
    const dados = { nome, telefone: telefone || "não informado", ...(email && { email }), pedido: pedidoFinal };
    botao.disabled = true;
    avisar("Enviando");
    try {
      const r = await fetch(chave ? "https://api.web3forms.com/submit" : `https://formsubmit.co/ajax/${encodeURIComponent(destino.email)}`, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(chave ? { access_key: chave, subject: assunto, from_name: S.nome, ...dados } : { _subject: assunto, _template: "table", _captcha: "false", ...dados }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === "false") throw new Error(j.message || r.status);
      contatoForm.reset(); avisar("");
      contatoForm.hidden = true; contatoOk.hidden = false; contatoOk.focus();
    } catch (erro) {
      console.warn("Falha no envio do pedido:", erro);
      avisar("Não foi possível enviar agora. Tente de novo em instantes.");
    } finally { botao.disabled = false; }
  });

  /* ── Chaves: no computador, a rolagem da página leva de um cliente ao outro; no celular, o dedo ── */
  const chaves = $("#chaves"), trilho = $("#trilho"), [antes, depois] = $$("[data-passo]");
  const preso = matchMedia("(min-width: 901px)");
  const sobra = () => trilho.scrollWidth - trilho.clientWidth;
  const passo = () => trilho.children[1].offsetLeft - trilho.children[0].offsetLeft;
  const limites = () => { antes.disabled = trilho.scrollLeft < 8; depois.disabled = trilho.scrollLeft > sobra() - 8; };
  const medir = () => {
    chaves.classList.toggle("preso", preso.matches);
    chaves.style.setProperty("--curso", preso.matches ? `${sobra()}px` : "0px");
    limites();
  };
  const levar = () => { if (preso.matches) trilho.scrollLeft = Math.min(sobra(), Math.max(0, -chaves.getBoundingClientRect().top)); };
  const suave = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  [antes, depois].forEach((b) => b.addEventListener("click", () => (preso.matches
    ? window.scrollBy({ top: passo() * +b.dataset.passo, behavior: suave() })
    : trilho.scrollBy({ left: passo() * +b.dataset.passo, behavior: suave() }))));
  const topoChaves = () => scrollY + chaves.getBoundingClientRect().top;
  arrastavel(trilho, {
    ler: () => (preso.matches ? Math.min(sobra(), Math.max(0, scrollY - topoChaves())) : trilho.scrollLeft),
    por: (x) => { if (preso.matches) scrollTo({ top: topoChaves() + x, behavior: "instant" }); else trilho.scrollLeft = x; },
  });
  trilho.addEventListener("scroll", limites, { passive: true });
  addEventListener("resize", medir);

  /* ── Rolagem nas seções: cada bloco guarda seu progresso em --p (0 entrando, 1 no lugar), na ida e na volta ── */
  const cenas = $$(".secao:not(#vender) h2, .equipe h2, .corretor, .vitrine-cabeca p, .montar-cabeca p, .vender-topo > *, .passos li, .pergunta, .prancha");
  cenas.forEach((e) => { e.classList.add("cena"); e.style.setProperty("--i", [...e.parentElement.children].indexOf(e) % 4); });
  const passos = $(".passos");
  const suaviza = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  const andamento = (e) => Math.min(1, Math.max(0, -e.getBoundingClientRect().top / Math.max(1, e.offsetHeight - innerHeight)));

  const rolar = () => {
    const h = innerHeight;
    cenas.concat($$(".imovel", grade)).forEach((e) => {
      const topoE = e.getBoundingClientRect().top - (e.desvio || 0);
      if (topoE > h * 1.3 || topoE < -h * 2) return;
      const atraso = (+e.style.getPropertyValue("--i") || 0) * 0.05;
      const p = Math.min(1, Math.max(0, (h * (1.02 - atraso) - topoE) / (h * 0.36)));
      const s = p * p * (3 - 2 * p);
      e.desvio = (1 - s) * 44;
      e.style.setProperty("--p", s.toFixed(3));
    });
    const rp = passos.getBoundingClientRect();
    passos.style.setProperty("--linha-p", Math.min(1, Math.max(0, (h * 0.85 - rp.top) / (h * 0.45))).toFixed(3));
    levar();
  };
  addEventListener("scroll", rolar, { passive: true });
  addEventListener("resize", rolar);

  mostrar(); atualizarPedido(); medir(); rolar();
  document.fonts && document.fonts.ready.then(() => { medir(); rolar(); });
  if (location.hash) abrir(location.hash.slice(1));
})();
