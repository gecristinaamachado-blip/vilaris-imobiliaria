/* Telas por cima do site: ficha, corretor, formulário, galeria e simulador.
   Todas têm X. Ao fechar (X, Esc, clique fora ou o "voltar" do aparelho), a pessoa fica exatamente onde estava. */
(() => {
  const PAGINAS = ["imoveis.html", "financiamento.html"]; // links para estas páginas abrem em janela
  const NOME = "vilaris-janela", naJanela = window.name === NOME && window.parent !== window;
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const arquivo = (u) => u.pathname.split("/").pop() || "index.html";
  const pilha = []; // telas abertas nesta página, da primeira à última
  let voltando = 0;

  const repor = ({ x, y }) => { if (scrollX !== x || scrollY !== y) scrollTo({ left: x, top: y, behavior: "instant" }); };

  /* Só a página principal mexe no histórico; a que está dentro de uma janela pede a ela. Assim cada "voltar" fecha uma tela só. */
  const pedir = (vilaris, dados) => parent.postMessage({ vilaris, ...dados }, "*");
  const avancar = (endereco) => (naJanela ? pedir("abriu") : history.pushState({ tela: true }, "", endereco || location.href));
  const recuar = (passos) => { if (naJanela) pedir("fechou", { passos }); else { voltando++; history.go(-passos); } };
  const voltarUma = () => {
    const t = pilha[pilha.length - 1];
    if (!t) return;
    if (t.dentro) { t.dentro--; t.quadro.contentWindow.postMessage({ vilaris: "voltar" }, "*"); }
    else { t.voltou = true; t.tela.close(); }
  };

  /* Chamar logo depois de showModal(). endereco: "#V01", quando a tela tem link próprio. */
  function registrar(tela, endereco) {
    const t = { tela, x: scrollX, y: scrollY, voltou: false, dentro: 0 }; // dentro: telas abertas dentro desta janela
    pilha.push(t);
    avancar(endereco);
    tela.addEventListener("close", () => {
      pilha.splice(pilha.indexOf(t), 1);
      repor(t);
      if (t.voltou) return;
      if (!naJanela) addEventListener("popstate", () => { repor(t); requestAnimationFrame(() => repor(t)); }, { once: true });
      recuar(1 + t.dentro);
    }, { once: true });
    return t;
  }
  addEventListener("popstate", () => {
    if (voltando) { voltando--; return; }
    voltarUma(); // botão "voltar" do navegador ou do celular
  });
  if (naJanela) addEventListener("message", (e) => { if (e.source === parent && e.data && e.data.vilaris === "voltar") voltarUma(); });

  /* Com uma tela aberta, a página de baixo não anda */
  addEventListener("scroll", () => { if (pilha.length) repor(pilha[0]); }, { passive: true });
  addEventListener("wheel", (e) => {
    const tela = e.target.closest && e.target.closest("dialog[open]");
    if (!tela || e.ctrlKey) return;
    const r = tela.getBoundingClientRect(), fora = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (fora || tela.scrollHeight <= tela.clientHeight) e.preventDefault();
  }, { passive: false });

  /* Galeria e simulador: a própria página, dentro de uma janela */
  function abrirPagina(endereco, titulo) {
    const tela = document.createElement("dialog"), quadro = document.createElement("iframe"), fechar = document.createElement("button");
    const inteira = arquivo(new URL(endereco, location.href)) === "imoveis.html"; // a galeria ocupa a tela toda, com menu e rodapé
    tela.className = inteira ? "janela janela--inteira" : "janela";
    tela.setAttribute("aria-label", titulo);
    fechar.type = "button"; fechar.className = "ficha-fechar"; fechar.innerHTML = X; fechar.setAttribute("aria-label", "Fechar");
    fechar.autofocus = true; // enquanto carrega, Esc e Enter já fecham
    quadro.name = NOME; quadro.title = titulo; quadro.src = endereco;
    // Este X vale até a página carregar; depois ela mostra o dela, no mesmo lugar.
    fechar.addEventListener("click", () => tela.close());
    tela.addEventListener("click", (e) => { if (e.target === tela) tela.close(); });
    let t = null, fechouDentro = -1e9;
    const ouvir = (e) => {
      if (e.source !== quadro.contentWindow || !e.data) return;
      if (e.data.vilaris === "pronta") { fechar.hidden = true; quadro.focus(); }
      if (e.data.vilaris === "fechar") tela.close();
      if (e.data.vilaris === "abriu") { t.dentro++; avancar(); }
      if (e.data.vilaris === "fechou") { t.dentro -= e.data.passos; fechouDentro = performance.now(); recuar(e.data.passos); }
      if (e.data.vilaris === "ir") irPara(String(e.data.secao || ""));
    };
    addEventListener("message", ouvir);
    tela.addEventListener("close", () => { removeEventListener("message", ouvir); tela.remove(); }, { once: true });
    tela.append(quadro, fechar);
    document.body.append(tela);
    tela.showModal();
    t = registrar(tela);
    t.quadro = quadro;
    // Esc que chegou aqui com um imóvel aberto lá dentro: fecha o imóvel, não a galeria.
    tela.addEventListener("cancel", (e) => {
      if (t.dentro) { e.preventDefault(); t.dentro--; quadro.contentWindow.postMessage({ vilaris: "voltar" }, "*"); recuar(1); }
      else if (performance.now() - fechouDentro < 400) e.preventDefault();
    });
  }

  /* Link para uma sessão da página inicial, clicado dentro da janela: fecha tudo e vai até ela */
  function irPara(secao) {
    if (naJanela) return parent.postMessage({ vilaris: "ir", secao }, "*");
    if (arquivo(location) !== "index.html") { location.href = `index.html${secao}`; return; }
    const seguir = () => {
      if (voltando) return setTimeout(seguir, 30);
      if (pilha.length) { pilha[pilha.length - 1].tela.close(); return setTimeout(seguir, 30); }
      requestAnimationFrame(() => requestAnimationFrame(() => { location.hash = secao || "#inicio"; }));
    };
    seguir();
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.protocol !== location.protocol || a.host !== location.host) return;
    const destino = arquivo(a);
    if (PAGINAS.includes(destino) && destino !== arquivo(location)) { e.preventDefault(); abrirPagina(a.href, a.textContent.trim()); }
    else if (naJanela && destino === arquivo(location) && !a.hash) { e.preventDefault(); scrollTo({ top: 0 }); }
    else if (naJanela && destino === "index.html") { e.preventDefault(); irPara(a.hash); }
  });

  if (naJanela) {
    const avisar = (vilaris) => parent.postMessage({ vilaris }, "*");
    const b = document.createElement("button");
    b.type = "button"; b.className = "ficha-fechar janela-fechar"; b.innerHTML = X; b.setAttribute("aria-label", "Fechar");
    b.addEventListener("click", () => avisar("fechar"));
    const galeria = document.querySelector(".galeria .contem");
    if (galeria) { // na galeria o botão fica na página, com texto; nas outras janelas, só o X no canto
      b.classList.add("voltar-inicio");
      b.removeAttribute("aria-label");
      b.append(Object.assign(document.createElement("span"), { textContent: "Voltar à página inicial" }));
      galeria.prepend(b);
    } else document.body.prepend(b);
    // Esc fecha primeiro o que estiver aberto aqui dentro (lista do filtro ou ficha).
    let fechou = -1e9;
    addEventListener("close", () => { fechou = performance.now(); }, true);
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && performance.now() - fechou > 400 && !document.querySelector("dialog[open], [aria-expanded=true]")) avisar("fechar");
    }, true);
    avisar("pronta");
  }

  window.TELAS = { registrar, abrirPagina };
})();
