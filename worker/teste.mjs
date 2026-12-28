// Teste local do worker (Node 18+): node teste.mjs
import worker from "./worker.js";
const base = "https://exemplo.workers.dev";
const cases = [
  ["POST", "/notificacoes", 200, JSON.stringify({ resource: "/orders/1", user_id: 1, topic: "orders_v2", application_id: 1, attempts: 1 })],
  ["POST", "/", 200, "{}"],
  ["GET", "/notificacoes", 200],
  ["HEAD", "/notificacoes", 200],
  ["PUT", "/notificacoes", 405, "{}"],
  ["GET", "/.env", 404],
  ["POST", "/admin", 404, "{}"],
];
let fail = 0;
for (const [method, path, want, body] of cases) {
  const r = await worker.fetch(new Request(base + path, { method, body, headers: body ? { "content-type": "application/json" } : {} }));
  const ok = r.status === want && r.headers.get("cache-control") === "no-store";
  if (!ok) fail++;
  console.log(`${ok ? "ok  " : "FALHA"} ${method.padEnd(4)} ${path.padEnd(14)} -> ${r.status}`);
}
process.exit(fail ? 1 : 0);
