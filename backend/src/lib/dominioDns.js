import dns from "node:dns";

const PREFIXO_REGISTRO = "_minhadata-verificacao";

export function nomeRegistroVerificacao(dominio) {
  return `${PREFIXO_REGISTRO}.${dominio}`;
}

// dns.resolveTxt retorna um array de registros, cada um já fragmentado em
// partes (string[][]) — um provedor de DNS pode quebrar o valor em vários
// pedaços de até 255 bytes. Precisa juntar as partes antes de comparar.
export function tokenConfere(token, registrosTxt) {
  if (!token) return false;
  return registrosTxt.some((partes) => partes.join("").trim() === token);
}

// Função real de rede — não é testada diretamente (mesmo padrão já usado
// para enviarEmail/enviarWhatsapp neste projeto); a lógica de comparação
// (tokenConfere) é testada isoladamente.
export function resolverTxt(hostname) {
  return new Promise((resolve) => {
    dns.resolveTxt(hostname, (erro, registros) => {
      if (erro) return resolve([]);
      resolve(registros);
    });
  });
}
