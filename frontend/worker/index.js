// Worker da Cloudflare — serve o build do Vite (via env.ASSETS) e atua como
// proxy reverso de /api/* para o backend no Render.
//
// O proxy existe pelo mesmo motivo de antes (quando isso rodava na Vercel):
// a sessão é mantida por cookies httpOnly, então chamar o Render direto do
// navegador seria cross-site. Com `run_worker_first: ["/api/*"]` no
// wrangler.jsonc, toda chamada a /api/* cai aqui antes mesmo de tentar achar
// um arquivo estático — o restante das rotas (SPA) é resolvido pelo próprio
// binding de assets (ver `not_found_handling` no wrangler.jsonc).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      const destino = new URL(url.pathname + url.search, env.BACKEND_URL);

      const cabecalhos = new Headers(request.headers);
      cabecalhos.delete("host");

      const respostaBackend = await fetch(destino, {
        method: request.method,
        headers: cabecalhos,
        body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
      });

      // fetch() já descomprime a resposta antes de entregar respostaBackend.body
      // — repassar o "content-encoding"/"content-length" originais faria o
      // navegador tentar descomprimir de novo um corpo que já não está mais
      // comprimido, corrompendo a resposta.
      const cabecalhosResposta = new Headers(respostaBackend.headers);
      cabecalhosResposta.delete("content-encoding");
      cabecalhosResposta.delete("content-length");

      return new Response(respostaBackend.body, {
        status: respostaBackend.status,
        statusText: respostaBackend.statusText,
        headers: cabecalhosResposta,
      });
    }

    return env.ASSETS.fetch(request);
  },
};
