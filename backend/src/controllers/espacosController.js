import * as espacosService from "../services/espacosService.js";

export async function listar(_req, res, next) {
  try {
    const espacos = await espacosService.listarEspacos();
    res.json(espacos);
  } catch (erro) {
    next(erro);
  }
}

export async function listarMinhas(req, res, next) {
  try {
    const espacos = await espacosService.listarEspacosDaOrganizacao(req.organizacaoId);
    res.json(espacos);
  } catch (erro) {
    next(erro);
  }
}

export async function obterMinhaPorSlug(req, res, next) {
  try {
    const espaco = await espacosService.buscarEspacoDaOrganizacaoPorSlug(
      req.params.slug,
      req.organizacaoId
    );
    res.json(espaco);
  } catch (erro) {
    next(erro);
  }
}

export async function obterPorSlug(req, res, next) {
  try {
    const espaco = await espacosService.buscarEspacoPorSlug(req.params.slug);
    res.json(espaco);
  } catch (erro) {
    next(erro);
  }
}

export async function criar(req, res, next) {
  try {
    const espaco = await espacosService.criarEspaco(req.body ?? {}, req.organizacaoId);
    res.status(201).json(espaco);
  } catch (erro) {
    next(erro);
  }
}

export async function atualizar(req, res, next) {
  try {
    const espaco = await espacosService.atualizarEspaco(
      req.params.slug,
      req.body ?? {},
      req.organizacaoId
    );
    res.json(espaco);
  } catch (erro) {
    next(erro);
  }
}

export async function excluir(req, res, next) {
  try {
    await espacosService.excluirEspaco(req.params.slug, req.organizacaoId);
    res.status(204).end();
  } catch (erro) {
    next(erro);
  }
}

export async function obterDisponibilidade(req, res, next) {
  try {
    const disponibilidade = await espacosService.obterDisponibilidade(req.params.slug);
    res.json(disponibilidade);
  } catch (erro) {
    next(erro);
  }
}

export async function obterPorDominio(req, res, next) {
  try {
    const espaco = await espacosService.buscarEspacoPorDominio(req.params.dominio);
    res.json(espaco);
  } catch (erro) {
    next(erro);
  }
}

export async function definirDominio(req, res, next) {
  try {
    const resultado = await espacosService.definirDominioPersonalizado(
      req.params.slug,
      req.organizacaoId,
      req.body?.dominio
    );
    res.json(resultado);
  } catch (erro) {
    next(erro);
  }
}

export async function verificarDominio(req, res, next) {
  try {
    const resultado = await espacosService.verificarDominioPersonalizado(
      req.params.slug,
      req.organizacaoId
    );
    res.json(resultado);
  } catch (erro) {
    next(erro);
  }
}

export async function removerDominio(req, res, next) {
  try {
    await espacosService.removerDominioPersonalizado(req.params.slug, req.organizacaoId);
    res.status(204).end();
  } catch (erro) {
    next(erro);
  }
}
