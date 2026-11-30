import * as administracaoService from "../services/administracaoService.js";

export async function listarOrganizacoes(_req, res, next) {
  try {
    const organizacoes = await administracaoService.listarOrganizacoes();
    res.json(organizacoes);
  } catch (erro) {
    next(erro);
  }
}

export async function atualizarStatusOrganizacao(req, res, next) {
  try {
    const organizacao = await administracaoService.atualizarStatusOrganizacao(
      req.params.id,
      req.body?.status
    );
    res.json(organizacao);
  } catch (erro) {
    next(erro);
  }
}
