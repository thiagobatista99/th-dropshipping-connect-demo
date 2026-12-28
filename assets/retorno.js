/* Retorno do OAuth do Mercado Livre. Lê o parâmetro "code" da própria URL e só o exibe na tela.
   Não há nenhuma requisição de rede (a CSP da página bloqueia todas). */
"use strict";
(function () {
  const params = new URLSearchParams(location.search);
  const code = (params.get("code") || "").slice(0, 2000);
  const error = params.get("error");
  const show = (id) => { document.getElementById(id).hidden = false; document.getElementById("ret-empty").hidden = true; };

  // Tira o código da barra de endereços e do histórico, para não ficar exposto se a URL for copiada.
  if (location.search) history.replaceState(null, "", location.pathname);

  if (code) {
    show("ret-code");
    document.getElementById("ret-title").textContent = "Código de autorização recebido";
    const input = document.getElementById("code");
    input.value = code;
    const btn = document.getElementById("copy");
    btn.addEventListener("click", async () => {
      input.select();
      try { await navigator.clipboard.writeText(code); } catch (_) { document.execCommand("copy"); }
      btn.textContent = "Copiado";
      setTimeout(() => { btn.textContent = "Copiar"; }, 2000);
    });
  } else if (error) {
    show("ret-error");
    const desc = (params.get("error_description") || error).slice(0, 300);
    document.getElementById("err-msg").textContent = desc;
  }
})();
