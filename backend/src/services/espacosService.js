import crypto from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../middlewares/AppError.js";
import { nomeRegistroVerificacao, resolverTxt, tokenConfere } from "../lib/dominioDns.js";

const REGEX_DIACRITICOS = /[̀-ͯ]/g;
const REGEX_DOMINIO = /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/;

// Palavras usadas como segmento literal nas rotas de /api/espacos — um
// espaço com slug igual a uma dessas nunca seria alcançável pela rota
// pública /:slug, porque o Express casa a rota literal primeiro.
const SLUGS_RESERVADOS = new Set(["minhas", "por-dominio"]);

export function gerarSlugBase(nome) {
  return nome
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(REGEX_DIACRITICOS, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function slugEmUso(slug) {
  if (SLUGS_RESERVADOS.has(slug)) return true;
  return Boolean(await prisma.espaco.findUnique({ where: { slug } }));
}

export async function gerarSlugUnico(nome) {
  const slugBase = gerarSlugBase(nome);
  let slug = slugBase;
  let sufixo = 2;

  while (await slugEmUso(slug)) {
    slug = `${slugBase}-${sufixo}`;
    sufixo += 1;
  }

  return slug;
}

function paraApi(espaco) {
  return {
    id: espaco.id,
    slug: espaco.slug,
    nome: espaco.nome,
    tipo: espaco.tipo,
    localizacao: espaco.localizacao,
    descricao: espaco.descricao,
    preco: espaco.preco,
    unidadePreco: espaco.unidadePreco,
    capacidade: espaco.capacidade,
    avaliacao: {
      nota: espaco.avaliacaoNota,
      totalAvaliacoes: espaco.avaliacaoTotalAvaliacoes,
    },
    imagemCapa: espaco.imagemCapa,
    galeria: espaco.galeria,
    comodidades: espaco.comodidades,
    informacoes: espaco.informacoes,
    disponivel: espaco.disponivel,
    // Identifica o negócio por trás do espaço mesmo na página pública (sem
    // login) — importante quando a plataforma passa a ter várias
    // organizações não relacionadas entre si (ver PLANO_SAAS.md, Etapa 4).
    organizacao: espaco.organization ? { nome: espaco.organization.nome } : null,
    dominioPersonalizado: espaco.dominioPersonalizado,
    dominioVerificado: espaco.dominioVerificado,
  };
}

// Uma organização recém-criada via onboarding self-service (Etapa 5) nasce
// com status "pendente" — o proprietário já pode configurar tudo no painel,
// mas o espaço só aparece ao público depois que a organização é aprovada.
export function espacoVisivelPublicamente(espaco) {
  return espaco.organization?.status === "ativa";
}

export async function listarEspacos() {
  const espacos = await prisma.espaco.findMany({
    where: { organization: { status: "ativa" } },
    orderBy: { id: "asc" },
    include: { organization: true },
  });
  return espacos.map(paraApi);
}

// Usada pelo painel de gestão — só os espaços da própria organização, nunca
// de todas as organizações do sistema (ver listarEspacos, que é pública).
export async function listarEspacosDaOrganizacao(organizacaoId) {
  const espacos = await prisma.espaco.findMany({
    where: { organizationId: organizacaoId },
    orderBy: { id: "asc" },
    include: { organization: true },
  });
  return espacos.map(paraApi);
}

// Usada pelo painel ao editar um espaço — ao contrário de buscarEspacoPorSlug
// (pública), funciona mesmo enquanto a organização está "pendente" (Etapa 5),
// e inclui o token de verificação de domínio pendente, quando houver, pra
// o proprietário poder ver as instruções de novo sem precisar gerar outro.
export async function buscarEspacoDaOrganizacaoPorSlug(slug, organizacaoId) {
  const espaco = await buscarEspacoEntidadePorSlug(slug);
  exigirMesmaOrganizacao(espaco, organizacaoId);

  const resultado = paraApi(espaco);
  if (espaco.dominioPersonalizado && !espaco.dominioVerificado) {
    resultado.dominioTokenVerificacao = espaco.dominioToken;
    resultado.dominioNomeRegistroTxt = nomeRegistroVerificacao(espaco.dominioPersonalizado);
  }
  return resultado;
}

export async function buscarEspacoPorSlug(slug) {
  const espaco = await prisma.espaco.findUnique({
    where: { slug },
    include: { organization: true },
  });
  if (!espaco || !espacoVisivelPublicamente(espaco)) {
    throw new AppError("Espaço não encontrado.", 404);
  }
  return paraApi(espaco);
}

export async function buscarEspacoEntidadePorSlug(slug) {
  const espaco = await prisma.espaco.findUnique({
    where: { slug },
    include: { organization: true },
  });
  if (!espaco) {
    throw new AppError("Espaço não encontrado.", 404);
  }
  return espaco;
}

function validarDadosEspaco(dados) {
  if (!dados.nome || !String(dados.nome).trim()) {
    throw new AppError("Informe o nome do espaço.");
  }
  if (!dados.tipo || !String(dados.tipo).trim()) {
    throw new AppError("Informe o tipo do espaço.");
  }
  if (!dados.localizacao || !String(dados.localizacao).trim()) {
    throw new AppError("Informe a localização.");
  }
  if (!dados.descricao || !String(dados.descricao).trim()) {
    throw new AppError("Descreva o espaço para os clientes.");
  }

  const preco = Number(dados.preco);
  if (!dados.preco || Number.isNaN(preco) || preco <= 0) {
    throw new AppError("Informe um preço válido.");
  }

  const capacidade = Number(dados.capacidade);
  if (!dados.capacidade || Number.isNaN(capacidade) || capacidade <= 0) {
    throw new AppError("Informe uma capacidade válida.");
  }

  if (dados.unidadePreco !== "dia" && dados.unidadePreco !== "hora") {
    throw new AppError("Unidade de preço inválida.");
  }
}

export function normalizarComodidades(comodidades) {
  if (!Array.isArray(comodidades)) return [];
  return comodidades
    .filter((item) => item && typeof item.label === "string" && item.label.trim())
    .map((item) => ({ id: String(item.id || item.label), label: item.label.trim() }));
}

export function normalizarInformacoes(informacoes) {
  if (!Array.isArray(informacoes)) return [];
  return informacoes.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim());
}

function exigirMesmaOrganizacao(espaco, organizacaoId) {
  if (espaco.organizationId !== organizacaoId) {
    throw new AppError("Você não tem permissão para gerenciar este espaço.", 403);
  }
}

// Aceita tanto o formato antigo (string = URL de imagem) quanto o novo
// ({url, tipo}), para não quebrar espaços que já tinham galeria cadastrada
// antes do suporte a vídeo.
export function normalizarGaleria(galeria) {
  if (!Array.isArray(galeria)) return [];
  return galeria
    .map((item) => {
      if (typeof item === "string") {
        return item.trim() ? { url: item.trim(), tipo: "imagem" } : null;
      }
      if (item && typeof item.url === "string" && item.url.trim()) {
        return { url: item.url.trim(), tipo: item.tipo === "video" ? "video" : "imagem" };
      }
      return null;
    })
    .filter(Boolean);
}

export async function criarEspaco(dados, organizacaoId) {
  validarDadosEspaco(dados);
  const slug = await gerarSlugUnico(dados.nome);

  const espaco = await prisma.espaco.create({
    data: {
      nome: dados.nome.trim(),
      slug,
      tipo: dados.tipo.trim(),
      localizacao: dados.localizacao.trim(),
      descricao: dados.descricao.trim(),
      preco: Number(dados.preco),
      unidadePreco: dados.unidadePreco,
      capacidade: Number(dados.capacidade),
      imagemCapa: dados.imagemCapa || null,
      galeria: normalizarGaleria(dados.galeria),
      comodidades: normalizarComodidades(dados.comodidades),
      informacoes: normalizarInformacoes(dados.informacoes),
      disponivel: dados.disponivel ?? true,
      organizationId: organizacaoId,
    },
  });

  return paraApi(espaco);
}

export async function atualizarEspaco(slug, dados, organizacaoId) {
  validarDadosEspaco(dados);
  const espacoExistente = await buscarEspacoEntidadePorSlug(slug);
  exigirMesmaOrganizacao(espacoExistente, organizacaoId);

  const espaco = await prisma.espaco.update({
    where: { slug },
    data: {
      nome: dados.nome.trim(),
      tipo: dados.tipo.trim(),
      localizacao: dados.localizacao.trim(),
      descricao: dados.descricao.trim(),
      preco: Number(dados.preco),
      unidadePreco: dados.unidadePreco,
      capacidade: Number(dados.capacidade),
      imagemCapa: dados.imagemCapa || null,
      galeria: normalizarGaleria(dados.galeria),
      comodidades: normalizarComodidades(dados.comodidades),
      informacoes: normalizarInformacoes(dados.informacoes),
      disponivel: dados.disponivel ?? true,
    },
  });

  return paraApi(espaco);
}

export async function excluirEspaco(slug, organizacaoId) {
  const espaco = await buscarEspacoEntidadePorSlug(slug);
  exigirMesmaOrganizacao(espaco, organizacaoId);

  const totalReservas = await prisma.reserva.count({ where: { espacoId: espaco.id } });
  if (totalReservas > 0) {
    throw new AppError(
      "Este espaço possui reservas associadas e não pode ser excluído. Marque-o como indisponível em vez de excluir.",
      409
    );
  }

  await prisma.espaco.delete({ where: { id: espaco.id } });
}

export function normalizarDominio(dominio) {
  return String(dominio ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
}

export function dominioValido(dominio) {
  return REGEX_DOMINIO.test(dominio);
}

// Define (ou troca) o domínio personalizado de um espaço — sempre nasce não
// verificado, com um token novo. O proprietário precisa criar um registro
// DNS TXT com esse token antes de chamar verificarDominioPersonalizado.
// (PLANO_SAAS.md, Etapa 6 — não confunde propriedade de domínio com
// propriedade de espaço: o token prova que quem está configurando controla
// o DNS do domínio, não só a conta do MinhaData.)
export async function definirDominioPersonalizado(slug, organizacaoId, dominioBruto) {
  const espaco = await buscarEspacoEntidadePorSlug(slug);
  exigirMesmaOrganizacao(espaco, organizacaoId);

  const dominio = normalizarDominio(dominioBruto);
  if (!dominioValido(dominio)) {
    throw new AppError("Informe um domínio válido (ex.: meusite.com.br).");
  }

  const token = crypto.randomBytes(16).toString("hex");

  try {
    const espacoAtualizado = await prisma.espaco.update({
      where: { id: espaco.id },
      data: { dominioPersonalizado: dominio, dominioVerificado: false, dominioToken: token },
    });
    return {
      dominio: espacoAtualizado.dominioPersonalizado,
      dominioVerificado: espacoAtualizado.dominioVerificado,
      tokenVerificacao: token,
      nomeRegistroTxt: nomeRegistroVerificacao(dominio),
    };
  } catch (erro) {
    if (erro.code === "P2002") {
      throw new AppError("Esse domínio já está em uso por outro espaço.", 409);
    }
    throw erro;
  }
}

export async function removerDominioPersonalizado(slug, organizacaoId) {
  const espaco = await buscarEspacoEntidadePorSlug(slug);
  exigirMesmaOrganizacao(espaco, organizacaoId);

  await prisma.espaco.update({
    where: { id: espaco.id },
    data: { dominioPersonalizado: null, dominioVerificado: false, dominioToken: null },
  });
}

export async function verificarDominioPersonalizado(slug, organizacaoId) {
  const espaco = await buscarEspacoEntidadePorSlug(slug);
  exigirMesmaOrganizacao(espaco, organizacaoId);

  if (!espaco.dominioPersonalizado || !espaco.dominioToken) {
    throw new AppError("Este espaço não tem um domínio pendente de verificação.");
  }

  const registros = await resolverTxt(nomeRegistroVerificacao(espaco.dominioPersonalizado));
  if (!tokenConfere(espaco.dominioToken, registros)) {
    throw new AppError(
      "Ainda não encontramos o registro TXT de verificação. A propagação do DNS pode levar algumas horas — tente novamente mais tarde.",
      409
    );
  }

  const espacoAtualizado = await prisma.espaco.update({
    where: { id: espaco.id },
    data: { dominioVerificado: true },
  });

  return { dominio: espacoAtualizado.dominioPersonalizado, dominioVerificado: true };
}

// Resolução pública por hostname (bootstrap do frontend lendo
// window.location.hostname) — só resolve domínios verificados de
// organizações já aprovadas, nunca um domínio "reivindicado" mas não
// comprovado.
export async function buscarEspacoPorDominio(dominio) {
  const espaco = await prisma.espaco.findUnique({
    where: { dominioPersonalizado: normalizarDominio(dominio) },
    include: { organization: true },
  });

  if (!espaco || !espaco.dominioVerificado || !espacoVisivelPublicamente(espaco)) {
    throw new AppError("Domínio não encontrado.", 404);
  }

  return paraApi(espaco);
}

const HORARIOS_SLOT_PADRAO = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];
const DURACAO_SLOT_HORAS = 2;

function somarHoras(horario, horas) {
  const [h, m] = horario.split(":").map(Number);
  const novaHora = (h + horas) % 24;
  return `${String(novaHora).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function horariosSeSobrepoe(inicioA, fimA, inicioB, fimB) {
  return inicioA < fimB && fimA > inicioB;
}

// Agenda real do espaço — usada pelo calendário público para bloquear datas
// (ou horários, para espaços cobrados por hora) já reservados.
export async function obterDisponibilidade(slug) {
  const espaco = await buscarEspacoEntidadePorSlug(slug);
  if (!espacoVisivelPublicamente(espaco)) {
    throw new AppError("Espaço não encontrado.", 404);
  }

  // Só reserva confirmada bloqueia a agenda pública — uma reserva pendente
  // ainda não tem o espaço garantido, então outros clientes podem solicitar
  // a mesma data/horário até o proprietário aprovar uma delas.
  const reservas = await prisma.reserva.findMany({
    where: { espacoId: espaco.id, status: "confirmada" },
    select: { data: true, horarioInicio: true, horarioFim: true },
  });

  if (espaco.unidadePreco !== "hora") {
    return {
      datasIndisponiveis: [...new Set(reservas.map((reserva) => reserva.data))],
      horariosIndisponiveisPorData: {},
    };
  }

  const horariosIndisponiveisPorData = {};
  for (const reserva of reservas) {
    const bloqueados = HORARIOS_SLOT_PADRAO.filter((horario) =>
      horariosSeSobrepoe(
        horario,
        somarHoras(horario, DURACAO_SLOT_HORAS),
        reserva.horarioInicio,
        reserva.horarioFim
      )
    );
    if (bloqueados.length === 0) continue;

    const atuais = horariosIndisponiveisPorData[reserva.data] || [];
    horariosIndisponiveisPorData[reserva.data] = [...new Set([...atuais, ...bloqueados])];
  }

  return { datasIndisponiveis: [], horariosIndisponiveisPorData };
}
