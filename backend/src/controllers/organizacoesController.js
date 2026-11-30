import * as organizacoesService from "../services/organizacoesService.js";

export async function criar(req, res, next) {
  try {
    const organizacao = await organizacoesService.criarOrganizacao(req.usuarioId, req.body ?? {});
    res.status(201).json(organizacao);
  } catch (erro) {
    next(erro);
  }
}
