/**
 * TH Dropshipping Connect — endpoint de notificações do Mercado Livre (Cloudflare Workers, plano gratuito).
 *
 * O Mercado Livre envia um POST para a "URL de notificações" do aplicativo e espera HTTP 200 rápido.
 * O sistema roda no computador do vendedor e consulta pedidos e anúncios pela API (automações),
 * então aqui o aviso só é confirmado e descartado: nada é gravado, registrado ou repassado.
 */
const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
};
const PATHS = new Set(["/", "/notificacoes", "/notificacoes/"]);
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...extra } });

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (!PATHS.has(pathname)) return json({ erro: "não encontrado" }, 404);
    if (request.method === "POST") return json({ recebido: true });
    if (request.method === "GET" || request.method === "HEAD") {
      return json({
        servico: "TH Dropshipping Connect — notificações do Mercado Livre",
        status: "ok",
        aviso: "Este endpoint apenas confirma o recebimento (HTTP 200). Nenhum dado é armazenado.",
      });
    }
    return json({ erro: "método não permitido" }, 405, { allow: "GET, HEAD, POST" });
  },
};
