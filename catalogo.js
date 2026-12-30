/* Ficha do imóvel e regras do filtro: usados na página inicial e na galeria (imoveis.html). */
(() => {
  const S = window.SITE, LISTA = window.IMOVEIS || [];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reais = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const juntar = (l) => l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} e ${l[l.length - 1]}`;
  const zap = (msg) => `https://wa.me/${S.whatsapp.numero.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
  const criar = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  };
  const metros = (i) => (/frente/i.test(i.mar) ? 0 : parseFloat((i.mar.match(/[\d.,]+/) || ["99"])[0].replace(",", ".")) * (/km/.test(i.mar) ? 1000 : 1));
  const lerFiltro = (f) => Object.fromEntries(new FormData(f));
  const passa = (i, f) =>
    (!f.cidade || i.cidade === f.cidade) && (!f.tipo || i.tipo === f.tipo) &&
    (!f.situacao || i.situacao === f.situacao) && (!f.valor || i.preco <= +f.valor) &&
    (!f.quartos || i.quartos >= +f.quartos) && (!f.banheiros || i.banheiros >= +f.banheiros) &&
    (!f.vagas || i.vagas >= +f.vagas) && (!f.lazer || i.lazer.includes(f.lazer));

  /* ── Ficha do imóvel (cada uma tem link próprio: #V01) ── */
  const ficha = $("#ficha");
  let atual = null, fotos = [], naFoto = 0;
  const caminho = (f, leve) => (f.includes("/") ? `${f}.webp` : `assets/img/${f}${leve ? "-p" : ""}.webp`);
  function verFoto(k) {
    naFoto = (k + fotos.length) % fotos.length;
    const img = $(".ficha-foto img", ficha);
    img.src = caminho(fotos[naFoto]);
    img.alt = `${atual.titulo}, foto ${naFoto + 1} de ${fotos.length}`;
    $(".ficha-conta", ficha).textContent = `${naFoto + 1} / ${fotos.length}`;
    $$(".miniaturas button", ficha).forEach((b, n) => (n === naFoto ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
  }
  $$("[data-foto]", ficha).forEach((b) => b.addEventListener("click", () => verFoto(naFoto + +b.dataset.foto)));
  ficha.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && fotos.length > 1) verFoto(naFoto + d); });
  function abrir(id) {
    const i = LISTA.find((x) => x.id === id);
    if (!i) return;
    atual = i;
    fotos = [i.foto, ...(i.fotos || [])];
    $(".miniaturas", ficha).replaceChildren(...fotos.map((f, k) => {
      const b = criar("button"), m = criar("img");
      b.type = "button"; b.setAttribute("aria-label", `Ver foto ${k + 1}`);
      m.src = caminho(f, true); m.alt = "";
      b.append(m);
      b.addEventListener("click", () => verFoto(k));
      return b;
    }));
    ficha.classList.toggle("uma-foto", fotos.length < 2);
    verFoto(0);
    $("h2", ficha).textContent = i.titulo;
    $(".ficha-preco", ficha).textContent = reais(i.preco);
    $(".ficha-texto", ficha).textContent = i.texto;
    const dados = [["Onde", `${i.bairro}, ${i.cidade}`], ["Praia", i.mar], ["Situação", i.situacao], ["Quartos", i.quartos], ["Banheiros", i.banheiros],
      ["Vagas", i.vagas], ["Área", `${i.area} m²`], ["Lazer", juntar(i.lazer)], ["Código", i.id]];
    $(".fatos", ficha).replaceChildren(...dados.flatMap(([r, v]) => [criar("dt", "", r), criar("dd", "", v)]));
    $("#ficha-visita").href = zap(`Olá, quero visitar o imóvel ${i.id}: ${i.titulo}, em ${i.cidade} (${reais(i.preco)}).`);
    $("#ficha-simular").href = `financiamento.html?valor=${i.preco}`;
    if (!ficha.open) {
      ficha.showModal();
      if (location.hash !== `#${i.id}`) window.TELAS.registrar(ficha, `#${i.id}`); // quem chegou pelo link direto não tem lugar anterior
    }
    ficha.scrollTop = 0;
  }
  ficha.addEventListener("close", () => { if (atual && location.hash === `#${atual.id}` && !history.state) history.replaceState(null, "", location.pathname + location.search); });
  ficha.addEventListener("click", (e) => { if (e.target === ficha || e.target.closest(".ficha-fechar")) ficha.close(); });
  addEventListener("hashchange", () => abrir(location.hash.slice(1)));

  window.CATALOGO = { reais, plural, juntar, zap, criar, metros, lerFiltro, passa, abrir };
})();
