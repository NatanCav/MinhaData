// Cloudflare Pages Function — substitui o rewrite do vercel.json.
//
// Diferente da Vercel, o Cloudflare Pages não deixa redirecionar/reescrever
// pra um domínio EXTERNO só com configuração (_redirects só funciona pra
// caminhos do mesmo domínio). Por isso qualquer chamada a /api/* cai aqui,
// que repassa a requisição pro backend no Render e devolve a resposta —
// inclusive os cookies httpOnly de sessão — mantendo tudo same-origin do
// ponto de vista do navegador, sem precisar de CORS.
const BACKEND_URL = "https://minhadata-backend.onrender.com";

export async function onRequest(context) {
  const { request, params } = context;
  const url = new URL(request.url);

  const caminho = Array.isArray(params.path) ? params.path.join("/") : params.path ?? "";
  const destino = new URL(`/api/${caminho}${url.search}`, BACKEND_URL);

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
