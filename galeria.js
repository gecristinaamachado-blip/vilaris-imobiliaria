/* Galeria (imoveis.html): linhas em carrossel, com até 10 imóveis cada e 5 à vista, mais os filtros. Clicar abre as fotos e os detalhes. */
(() => {
  const LISTA = window.IMOVEIS || [], { reais, plural, criar, metros, lerFiltro, passa, abrir, arrastavel } = window.CATALOGO;
  const grade = document.getElementById("galeria"), form = document.getElementById("filtro-galeria");
  const contagem = document.getElementById("contagem"), limpar = document.getElementById("limpar");

  function quadro(i) {
    const a = criar("a", "quadro"), img = criar("img"), info = criar("span", "quadro-info"), valor = criar("span", "quadro-valor");
    a.href = `#${i.id}`;
    a.dataset.imovel = i.id;
    img.src = `assets/img/${i.foto}-p.webp`;
    img.srcset = `assets/img/${i.foto}-p.webp 720w, assets/img/${i.foto}.webp 1400w`;
    img.sizes = "(max-width: 760px) 120vw, 520px"; // o quadro é em pé e a foto é deitada: aparece só o meio dela
    img.width = 1536; img.height = 1024; img.loading = "lazy"; img.alt = "";
    const selo = metros(i) === 0 ? ["Frente mar", "mar"] : [i.situacao, { Novo: "novo", "Na planta": "planta", Usado: "usado" }[i.situacao]];
    valor.append(criar("span", "quadro-area", `${i.area} m²`), criar("strong", "", reais(i.preco)));
    info.append(criar("h2", "", i.titulo), criar("span", "quadro-local", `${i.cidade}, ${i.bairro}`), valor,
      criar("span", "quadro-dados", [plural(i.quartos, "quarto", "quartos"), plural(i.banheiros, "banheiro", "banheiros"), plural(i.vagas, "vaga", "vagas")].map((x) => x.replace(" ", "\u00a0")).join("\u00a0· ")),
      criar("span", "quadro-botao vidro", "Ver detalhes"));
    a.append(img, criar("span", `selo selo--${selo[1]}`, selo[0]), info);
    const li = criar("li");
    li.append(a);
    return li;
  }

  /* Uma linha: trilho que desliza com as setas, com o dedo ou com o touchpad */
  const POR_LINHA = matchMedia("(max-width: 760px)").matches ? 6 : 10; // no celular, mais linhas e mais curtas
  const seta = (d, rotulo, passo) => {
    const b = criar("button", "fila-seta");
    b.type = "button"; b.setAttribute("aria-label", rotulo); b.dataset.passo = passo;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    return b;
  };
  function fila(imoveis, n, total) {
    const caixa = criar("section", "fila"), trilho = criar("ul", "fila-trilho"), barra = criar("span", "fila-barra");
    const antes = seta("M15 5l-7 7 7 7", "Ver imóveis anteriores", -1), depois = seta("M9 5l7 7-7 7", "Ver próximos imóveis", 1);
    caixa.setAttribute("aria-label", total > 1 ? `Imóveis, linha ${n + 1} de ${total}` : "Imóveis");
    trilho.append(...imoveis.map(quadro));
    barra.append(criar("i"));
    caixa.append(antes, trilho, depois, barra);
    let raf = 0;
    const curso = () => trilho.scrollWidth - trilho.clientWidth;
    const situar = () => {
      const c = curso(), x = trilho.scrollLeft;
      caixa.classList.toggle("cabe", c < 4);
      antes.disabled = x < 4; depois.disabled = x > c - 4;
      barra.firstChild.style.width = `${(trilho.clientWidth / trilho.scrollWidth) * 100}%`;
      barra.firstChild.style.left = `${(x / trilho.scrollWidth) * 100}%`;
    };
    // Deslize próprio: funciona igual mesmo com as animações do sistema desligadas.
    const deslizar = (passo) => {
      cancelAnimationFrame(raf);
      const largura = trilho.children[0].offsetWidth + parseFloat(getComputedStyle(trilho).columnGap);
      const aVista = Math.max(1, Math.round(trilho.clientWidth / largura));
      const de = trilho.scrollLeft, ate = Math.min(curso(), Math.max(0, (Math.round(de / largura) + passo * aVista) * largura));
      let inicio = 0;
      trilho.style.scrollSnapType = "none";
      const quadroAnim = (t) => {
        inicio = inicio || t;
        const p = Math.min(1, (t - inicio) / 650), s = 1 - (1 - p) ** 3;
        trilho.scrollLeft = de + (ate - de) * s;
        if (p < 1) raf = requestAnimationFrame(quadroAnim); else trilho.style.scrollSnapType = "";
      };
      raf = requestAnimationFrame(quadroAnim);
    };
    [antes, depois].forEach((b) => b.addEventListener("click", () => deslizar(+b.dataset.passo)));
    trilho.addEventListener("pointerdown", () => { cancelAnimationFrame(raf); trilho.style.scrollSnapType = ""; });
    arrastavel(trilho, { comecar: () => cancelAnimationFrame(raf) });
    trilho.addEventListener("scroll", situar, { passive: true });
    new ResizeObserver(situar).observe(trilho);
    return caixa;
  }

  function mostrar() {
    const f = lerFiltro(form), usados = Object.entries(f).filter(([, x]) => x);
    let achados = LISTA.filter((i) => passa(i, f));
    const exatos = achados.length > 0;
    if (!exatos) { // sem combinação exata, mostra os que mais atendem ao pedido
      const pontos = (i) => usados.filter(([k, x]) => passa(i, { [k]: x })).length + (f.cidade && i.cidade === f.cidade ? 0.5 : 0);
      achados = [...LISTA].sort((a, b) => pontos(b) - pontos(a)).slice(0, 5);
    }
    const linhas = [];
    for (let k = 0; k < achados.length; k += POR_LINHA) linhas.push(achados.slice(k, k + POR_LINHA));
    grade.replaceChildren(...linhas.map((l, n) => fila(l, n, linhas.length)));
    contagem.textContent = exatos ? plural(achados.length, "imóvel", "imóveis") : "Nenhum exato. Estes são os mais próximos da sua busca";
    limpar.hidden = !usados.length;
    // Os filtros ficam no endereço: dá para voltar ou mandar o link já filtrado.
    history.replaceState(null, "", location.pathname + (usados.length ? `?${new URLSearchParams(usados)}` : "") + location.hash);
  }

  for (const [k, v] of new URLSearchParams(location.search)) {
    const campo = form.elements[k];
    if (campo && [...campo.options].some((o) => o.value === v)) campo.value = v;
  }
  const abrirFiltros = document.getElementById("abrir-filtros"); // só aparece no celular
  abrirFiltros.addEventListener("click", () => abrirFiltros.setAttribute("aria-pressed", String(form.classList.toggle("aberto"))));
  form.addEventListener("change", mostrar);
  form.addEventListener("submit", (e) => { e.preventDefault(); mostrar(); });
  limpar.addEventListener("click", () => {
    [...form.elements].forEach((c) => { if (c.name) c.value = ""; });
    window.atualizarSeletores && window.atualizarSeletores();
    mostrar();
  });
  grade.addEventListener("click", (e) => {
    const a = e.target.closest("[data-imovel]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    abrir(a.dataset.imovel);
  });
  window.atualizarSeletores && window.atualizarSeletores();
  mostrar();
  if (location.hash) abrir(location.hash.slice(1));
})();
