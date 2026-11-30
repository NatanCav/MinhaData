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

export async function listarPagamentos(req, res, next) {
  try {
    const pagamentos = await administracaoService.listarPagamentos(req.params.id);
    res.json(pagamentos);
  } catch (erro) {
    next(erro);
  }
}

export async function registrarPagamento(req, res, next) {
  try {
    const pagamento = await administracaoService.registrarPagamento(req.params.id, req.body ?? {});
    res.status(201).json(pagamento);
  } catch (erro) {
    next(erro);
  }
}
