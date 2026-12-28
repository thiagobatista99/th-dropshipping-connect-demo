/* TH Dropshipping Connect — página de demonstração. Todos os dados são fictícios e ficam só neste arquivo.
   Nenhuma requisição de rede é feita (a política de segurança da página bloqueia qualquer conexão). */
"use strict";

// Regra de preço de DEMONSTRAÇÃO (valores ilustrativos, não são as tarifas oficiais de nenhum marketplace).
const RULE = { comm: 0.14, tax: 0.06, pack: 2, fixed: 6.5, fixedBelow: 79, min: 0.2 };

const ICONS = {
  drill: '<path d="M14 22h26l6 6v8H14z"/><path d="M46 30h10"/><path d="M24 36v14h10l2-14"/>',
  driver: '<path d="M14 20h24l6 5v7H14z"/><path d="M44 28h10"/><path d="M22 32v10h12V32"/><rect x="20" y="42" width="16" height="9" rx="2"/>',
  bits: '<path d="M16 48 22 16M26 48l4-32M36 48l2-32M46 48V16"/><rect x="12" y="46" width="40" height="6" rx="2"/>',
  saw: '<path d="M14 20h30l6 8v8H14z"/><path d="M22 36v14M26 36v14M30 36v14"/>',
  grinder: '<circle cx="20" cy="40" r="11"/><path d="M28 32 50 16l4 4-22 16"/>',
  laser: '<rect x="14" y="18" width="24" height="30" rx="4"/><path d="M38 30h18" stroke-dasharray="3 3"/><circle cx="26" cy="27" r="4"/>',
};

const PRODUCTS = [
  { id: 1, sku: "DEMO-FUR-650", name: "Furadeira de impacto 650 W", icon: "drill", cost: 149.9, price: 289.9, stock: 12, weight: 1900, status: "pronto" },
  { id: 2, sku: "DEMO-PAR-12V", name: "Parafusadeira a bateria 12 V", icon: "driver", cost: 119.0, price: 239.9, stock: 4, weight: 1200, status: "pronto" },
  { id: 3, sku: "DEMO-BRO-15", name: "Jogo de brocas com 15 peças", icon: "bits", cost: 22.5, price: 59.9, stock: 40, weight: 350, status: "pronto" },
  { id: 4, sku: "DEMO-SER-500", name: "Serra tico-tico 500 W", icon: "saw", cost: 139.0, price: 199.9, stock: 9, weight: 2100, status: "pronto" },
  { id: 5, sku: "DEMO-ESM-412", name: "Esmerilhadeira angular 4 1/2\"", icon: "grinder", cost: 129.9, price: 259.9, stock: 0, weight: 1800, status: "pronto" },
  { id: 6, sku: "DEMO-TRE-40", name: "Trena a laser 40 m", icon: "laser", cost: 89.0, price: 179.9, stock: 3, weight: 0, status: "rascunho" },
];

const ORDERS = [
  { id: "DEMO-0001", pid: 1, qty: 1, status: "Entregue" },
  { id: "DEMO-0002", pid: 3, qty: 2, status: "Enviado" },
  { id: "DEMO-0003", pid: 2, qty: 1, status: "Aguardando compra" },
  { id: "DEMO-0004", pid: 1, qty: 1, status: "Aguardando compra" },
];

const LOW_STOCK = 5;
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pct = (v) => (v * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (sel) => document.querySelector(sel);

/** Margem sobre o preço de venda com a regra de demonstração. */
function calc(cost, price, r = RULE) {
  const fixed = price < r.fixedBelow ? r.fixed : 0;
  const total = cost + r.pack + fixed + price * (r.comm + r.tax);
  const profit = price - total;
  return { total, profit, margin: price > 0 ? profit / price : 0 };
}
function minPrice(cost, r = RULE) {
  const variable = 1 - r.comm - r.tax - r.min;
  const high = (cost + r.pack) / variable;            // sem taxa fixa (preço acima do limite)
  return high >= r.fixedBelow ? high : (cost + r.pack + r.fixed) / variable;
}

/** Situação derivada: estoque zerado pausa; margem abaixo da mínima gera alerta. */
function state(p) {
  const m = calc(p.cost, p.price).margin;
  if (p.stock <= 0) return { key: "indisponivel", label: "Pausado: sem estoque", tone: "red" };
  if (m < RULE.min) return { key: "alerta", label: "Margem insuficiente", tone: "amber" };
  if (p.status === "pausado") return { key: "pausado", label: "Pausado", tone: "slate" };
  if (p.status === "rascunho") return { key: "rascunho", label: "Em preparação", tone: "slate" };
  return { key: "pronto", label: "Pronto para publicar", tone: "green" };
}
const badge = (s) => `<span class="badge ${s.tone}">${esc(s.label)}</span>`;
const img = (p) => `<svg viewBox="0 0 64 64" class="pic" role="img" aria-label="Ilustração: ${esc(p.name)}"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${ICONS[p.icon]}</g></svg>`;

/* ---------- Catálogo ---------- */
let filter = "todos";
function renderCards() {
  const list = PRODUCTS.filter((p) => filter === "todos" || state(p).key === filter);
  $("#cards").innerHTML = list.map((p) => {
    const c = calc(p.cost, p.price), s = state(p);
    return `<article class="card prod">
      <div class="prod-img">${img(p)}<span class="tag sm">DEMO</span></div>
      <h3>${esc(p.name)}</h3><p class="sku">${esc(p.sku)}</p>
      <dl class="kv">
        <dt>Custo de aquisição</dt><dd>${brl(p.cost)}</dd>
        <dt>Preço de venda</dt><dd>${brl(p.price)}</dd>
        <dt>Margem estimada</dt><dd class="${c.margin < RULE.min ? "warn" : ""}">${pct(c.margin)}</dd>
        <dt>Estoque</dt><dd>${p.stock} un.</dd>
      </dl>
      ${badge(s)}
    </article>`;
  }).join("") || '<p class="muted">Nenhum produto neste filtro.</p>';
}
document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
  filter = b.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((x) => x.classList.toggle("on", x === b));
  renderCards();
}));

/* ---------- Gestão de anúncios ---------- */
let channel = "mercadolivre";
const LIMITS = { mercadolivre: { title: 60, name: "Mercado Livre", needWeight: false, needCat: false },
                 shopee: { title: 120, name: "Shopee", needWeight: true, needCat: true },
                 tiktok: { title: 255, name: "TikTok Shop", needWeight: true, needCat: false } };
function current() { return PRODUCTS.find((p) => p.id === Number($("#ed-prod").value)); }
function loadEditor() {
  const p = current();
  $("#ed-title").value = p.title ?? p.name;
  $("#ed-price").value = p.price.toFixed(2);
  $("#ed-status").value = ["rascunho", "pronto", "pausado"].includes(p.status) ? p.status : "rascunho";
  renderChecks();
}
function renderChecks() {
  const p = current(), L = LIMITS[channel];
  const title = $("#ed-title").value.trim();
  $("#ed-count").textContent = `(${title.length}/${L.title})`;
  const mp = minPrice(p.cost), c = calc(p.cost, p.price);
  const items = [
    [title.length >= 15 && title.length <= L.title, `Título com 15 a ${L.title} caracteres`],
    [p.price >= mp, `Preço acima do mínimo para ${pct(RULE.min)} de margem (${brl(mp)})`],
    [p.stock > 0, "Estoque confirmado no fornecedor"],
    [true, "Imagem com uso autorizado"],
    [L.needWeight ? p.weight > 0 : true, L.needWeight ? "Peso informado" : "Peso (opcional neste canal)"],
    [true, L.needCat ? "Categoria do canal mapeada" : "Categoria sugerida pela API do canal"],
    [p.status !== "rascunho", "Produto aprovado no catálogo"],
  ];
  const ok = items.every((i) => i[0]);
  $("#ed-checks").innerHTML = `
    <p class="ch-head"><b>${esc(L.name)}</b> · preço ${brl(p.price)} · margem ${pct(c.margin)}</p>
    <ul>${items.map(([v, t]) => `<li class="${v ? "ok" : "no"}"><span aria-hidden="true">${v ? "✓" : "✕"}</span> ${esc(t)}</li>`).join("")}</ul>
    <p class="ch-foot">${ok ? "Atende aos requisitos para publicação." : "Ainda não pode ser publicado: corrija os itens marcados."}<br>
    <span class="badge slate">Não publicado — demonstração</span></p>`;
}
function setupEditor() {
  $("#ed-prod").innerHTML = PRODUCTS.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
  $("#ed-prod").addEventListener("change", loadEditor);
  $("#ed-title").addEventListener("input", () => { current().title = $("#ed-title").value; renderChecks(); });
  $("#ed-price").addEventListener("input", () => {
    const v = parseFloat($("#ed-price").value);
    if (v > 0) { current().price = v; renderAll(false); }
  });
  $("#ed-status").addEventListener("change", () => { current().status = $("#ed-status").value; renderAll(false); });
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
    channel = t.dataset.ch;
    document.querySelectorAll(".tab").forEach((x) => { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t); });
    renderChecks();
  }));
  loadEditor();
}

/* ---------- Precificação ---------- */
function renderCalc() {
  const f = Object.fromEntries([...new FormData($("#calc"))].map(([k, v]) => [k, parseFloat(String(v).replace(",", ".")) || 0]));
  const r = { comm: f.comm / 100, tax: f.tax / 100, min: f.min / 100, pack: f.pack + f.ship, fixed: f.fixed, fixedBelow: Infinity };
  const variable = 1 - r.comm - r.tax - r.min;
  const res = $("#calc-res"), alert = $("#calc-alert");
  if (variable <= 0) {
    res.innerHTML = "";
    alert.innerHTML = '<div class="alert red">Comissão + impostos + margem somam 100% ou mais: não existe preço que atenda.</div>';
    return;
  }
  const c = calc(f.cost, f.price, r), mp = (f.cost + r.pack + r.fixed) / variable;
  const markup = f.cost > 0 ? f.price / f.cost - 1 : 0;
  res.innerHTML = `
    <dt>Custo total da venda</dt><dd>${brl(c.total)}</dd>
    <dt>Lucro por unidade</dt><dd class="${c.profit < 0 ? "warn" : ""}">${brl(c.profit)}</dd>
    <dt>Margem sobre a venda</dt><dd class="${c.margin < r.min ? "warn" : ""}">${pct(c.margin)}</dd>
    <dt>Preço mínimo (margem ${pct(r.min)})</dt><dd>${brl(mp)}</dd>
    <dt class="muted">Markup sobre o custo (só informativo)</dt><dd class="muted">${pct(markup)}</dd>`;
  alert.innerHTML = f.price <= 0 ? "" : c.margin < r.min
    ? `<div class="alert amber"><b>Margem insuficiente.</b> Com ${brl(f.price)} a margem é ${pct(c.margin)}, abaixo do mínimo de ${pct(r.min)}. O sistema bloquearia a publicação; o preço mínimo é ${brl(mp)}.</div>`
    : `<div class="alert green">Margem de ${pct(c.margin)} atende ao mínimo de ${pct(r.min)}.</div>`;
}

/* ---------- Estoque ---------- */
function renderStock() {
  $("#stock").innerHTML = PRODUCTS.map((p) => {
    const [label, tone, action] = p.stock <= 0 ? ["Indisponível", "red", "Anúncios pausados automaticamente"]
      : p.stock <= LOW_STOCK ? ["Estoque baixo", "amber", "Alerta de reposição"] : ["Disponível", "green", "—"];
    return `<tr><td>${esc(p.name)}</td><td class="num">${p.stock}</td><td><span class="badge ${tone}">${label}</span></td><td>${action}</td>
      <td class="num"><button class="btn small" data-sell="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>Simular venda</button></td></tr>`;
  }).join("");
  const out = PRODUCTS.filter((p) => p.stock <= 0), low = PRODUCTS.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK);
  $("#stock-alerts").innerHTML =
    out.map((p) => `<div class="alert red"><b>Risco de venda sem estoque evitado:</b> ${esc(p.name)} está sem estoque; os anúncios seriam pausados até o estoque voltar.</div>`).join("") +
    low.map((p) => `<div class="alert amber"><b>Estoque baixo:</b> ${esc(p.name)} tem ${p.stock} un.</div>`).join("");
}
$("#stock").addEventListener("click", (e) => {
  const b = e.target.closest("[data-sell]");
  if (!b) return;
  const p = PRODUCTS.find((x) => x.id === Number(b.dataset.sell));
  if (p.stock > 0) p.stock -= 1;
  renderAll(true);
});

/* ---------- Painel ---------- */
function renderDash() {
  const states = PRODUCTS.map(state);
  const margins = PRODUCTS.map((p) => calc(p.cost, p.price).margin);
  const avg = margins.reduce((a, b) => a + b, 0) / margins.length;
  const revenue = ORDERS.reduce((s, o) => s + PRODUCTS.find((p) => p.id === o.pid).price * o.qty, 0);
  const kpis = [
    ["Produtos cadastrados", PRODUCTS.length],
    ["Prontos para publicar", states.filter((s) => s.key === "pronto").length],
    ["Produtos com alertas", states.filter((s) => s.key === "alerta" || s.key === "indisponivel").length + PRODUCTS.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK).length],
    ["Margem média simulada", pct(avg)],
    ["Pedidos demonstrativos", ORDERS.length],
    ["Receita dos pedidos demo", brl(revenue)],
  ];
  $("#kpis").innerHTML = kpis.map(([l, v]) => `<div class="card kpi"><span class="tag sm">DEMO</span><p class="kpi-l">${esc(l)}</p><p class="kpi-v">${v}</p></div>`).join("");
  const max = Math.max(0.35, ...margins);
  $("#bars").innerHTML = PRODUCTS.map((p, i) => {
    const m = margins[i], w = Math.max(0, m) / max * 100;
    return `<div class="bar-row" title="${esc(p.name)}: ${pct(m)}"><span class="bar-l">${esc(p.name)}</span>
      <span class="bar-t"><span class="bar ${m < RULE.min ? "low" : ""}" data-w="${w.toFixed(1)}"></span></span><span class="bar-v">${pct(m)}</span></div>`;
  }).join("") + `<p class="muted small">Barras em âmbar: abaixo da margem mínima de ${pct(RULE.min)}.</p>`;
  // A CSP não aceita atributos style no HTML; a largura é aplicada pelo DOM.
  document.querySelectorAll(".bar[data-w]").forEach((b) => { b.style.width = b.dataset.w + "%"; });
  $("#orders").innerHTML = ORDERS.map((o) => {
    const p = PRODUCTS.find((x) => x.id === o.pid);
    return `<tr><td class="mono">${o.id}</td><td>${esc(p.name)}${o.qty > 1 ? ` ×${o.qty}` : ""}</td><td class="num">${brl(p.price * o.qty)}</td><td>${esc(o.status)}</td></tr>`;
  }).join("");
}

function renderAll(editorToo) {
  renderCards(); renderStock(); renderDash();
  if (editorToo) loadEditor(); else renderChecks();
}

$("#calc").addEventListener("input", renderCalc);
$("#calc").addEventListener("submit", (e) => e.preventDefault());
$("#return-url").textContent = new URL("retorno/", location.href.split("#")[0]).href;
setupEditor();
renderAll(false);
renderCalc();
