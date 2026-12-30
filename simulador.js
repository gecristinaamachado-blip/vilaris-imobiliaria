/* Página financiamento.html. Aceita ?valor=900000 para abrir já com o preço do imóvel. */
(() => {
  const S = window.SITE, $ = (s) => document.querySelector(s), sim = $("#simulador"), campo = (n) => sim.elements[n];
  const reais = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  campo("s-taxa").value = S.simulador.taxaAnual;
  const pedido = Number(new URLSearchParams(location.search).get("valor"));
  if (pedido > 0) campo("s-valor").value = pedido;
  function simular() {
    const valor = +campo("s-valor").value, pct = +campo("s-entrada").value, anos = +campo("s-prazo").value;
    const taxa = Math.min(30, Math.max(0, +String(campo("s-taxa").value).replace(",", ".") || 0));
    const entrada = valor * pct / 100, saldo = valor - entrada, n = anos * 12, i = Math.pow(1 + taxa / 100, 1 / 12) - 1;
    const sac = $("[name=s-tabela]:checked").value === "sac";
    const primeira = sac ? saldo / n + saldo * i : i ? saldo * i / (1 - Math.pow(1 + i, -n)) : saldo / n;
    $("#o-valor").textContent = reais(valor);
    $("#o-entrada").textContent = `${reais(entrada)} (${pct}%)`;
    $("#o-prazo").textContent = `${anos} anos`;
    $("#r-parcela").textContent = reais(primeira);
    $("#r-ultima").textContent = sac ? `Diminui todo mês até ${reais(saldo / n * (1 + i))}` : "Fixa, sem contar a correção do contrato";
    $("#r-saldo").textContent = reais(saldo);
    $("#r-renda").textContent = reais(primeira / 0.3);
    $("#simular-zap").href = `https://wa.me/${S.whatsapp.numero.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá, simulei no site um imóvel de ${reais(valor)}, com entrada de ${reais(entrada)} e prazo de ${anos} anos. A primeira parcela deu ${reais(primeira)}. Podem conferir comigo?`)}`;
    sim.querySelectorAll("input[type=range]").forEach((r) => r.style.setProperty("--cheio", `${(r.value - r.min) / (r.max - r.min) * 100}%`));
  }
  sim.addEventListener("input", simular);
  sim.addEventListener("submit", (e) => e.preventDefault());
  simular();
})();
