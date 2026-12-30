/* Usado em todas as páginas: links de WhatsApp com mensagem pronta e parallax dos botões. */
(() => {
  const numero = window.SITE.whatsapp.numero.replace(/\D/g, "");
  document.querySelectorAll("[data-zap]").forEach((a) => {
    a.href = `https://wa.me/${numero}?text=${encodeURIComponent(a.dataset.zap)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });
  // Nota do Google no rodapé: só aparece como real quando config.js tiver a nota e a quantidade
  const g = window.SITE.google || {}, nota = parseFloat(String(g.nota || "").replace(",", ".")), total = parseInt(g.avaliacoes, 10);
  if (nota >= 1 && nota <= 5 && total > 0) document.querySelectorAll(".nota-google").forEach((n) => {
    n.querySelector("[data-nota]").textContent = nota.toFixed(1).replace(".", ",");
    n.querySelector("[data-nota-total]").textContent = total === 1 ? "1 avaliação" : `${total.toLocaleString("pt-BR")} avaliações`;
    n.querySelector(".estrelas").style.setProperty("--nota", nota);
  });
  document.querySelectorAll("[data-google]").forEach((a) => {
    const link = (window.SITE.google || {})[a.dataset.google];
    if (link) { a.href = link; a.hidden = false; }
  });
  // Botões em 3D: o mouse inclina o botão; o clique o traz para a frente (vale também para o toque)
  const BOTOES = ".botao, .seletor-cine, .opcao, .setas button, .mais-fotos, .menu-botao, .ficha-fechar, .whats";
  document.addEventListener("pointermove", (e) => {
    const b = e.pointerType === "mouse" && e.target.closest && e.target.closest(BOTOES);
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    b.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  }, { passive: true });
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest && e.target.closest(BOTOES);
    if (!b) return;
    b.classList.add("avanca");
    setTimeout(() => b.classList.remove("avanca"), 320);
  }, { passive: true });
  // "?movimento" no endereço liga o efeito em computadores com as animações do sistema desligadas.
  const pode = matchMedia("(prefers-reduced-motion: no-preference)").matches || /[?&]movimento\b/.test(location.search);
  if (!pode || !matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll(".botao").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      b.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    b.addEventListener("pointerleave", () => { b.style.setProperty("--px", 0); b.style.setProperty("--py", 0); });
  });

})();
