import { verificarTokenAcesso } from "../lib/jwt.js";
import { AppError } from "./AppError.js";
import { prisma } from "../lib/prisma.js";

export function autenticar(req, _res, next) {
  const token = req.cookies?.accessToken;

  if (!token) {
    return next(new AppError("Não autenticado.", 401));
  }

  try {
    const payload = verificarTokenAcesso(token);
    req.usuarioId = payload.sub;
    next();
  } catch {
    next(new AppError("Sessão expirada ou inválida.", 401));
  }
}

// Preenche req.usuarioId quando há uma sessão válida, mas nunca bloqueia a
// requisição — usado em rotas que funcionam tanto para visitantes quanto
// para usuários logados (ex.: criar reserva sem precisar de conta).
export function autenticarOpcional(req, _res, next) {
  const token = req.cookies?.accessToken;

  if (!token) {
    req.usuarioId = null;
    return next();
  }

  try {
    const payload = verificarTokenAcesso(token);
    req.usuarioId = payload.sub;
  } catch {
    req.usuarioId = null;
  }

  next();
}

// Suspensa/cancelada bloqueiam o próprio painel (ex.: inadimplência,
// encerramento) — diferente de "pendente", que é só onboarding e não deve
// travar quem está configurando o primeiro espaço (ver Etapa 5).
const STATUS_SEM_ACESSO_AO_PAINEL = ["suspensa", "cancelada"];

// Além de exigir o papel de proprietário, carrega req.organizacaoId — toda
// rota administrativa usa esse id pra filtrar os dados da própria
// organização, nunca do sistema inteiro.
export async function exigirProprietario(req, _res, next) {
  try {
    const usuario = await prisma.user.findUnique({
      where: { id: req.usuarioId },
      select: { role: true, organizacoes: { select: { id: true, status: true }, take: 1 } },
    });

    if (!usuario || usuario.role !== "PROPRIETARIO") {
      return next(new AppError("Apenas o proprietário pode realizar esta ação.", 403));
    }

    const organizacao = usuario.organizacoes[0];
    if (!organizacao) {
      return next(new AppError("Nenhuma organização associada a este usuário.", 403));
    }

    if (STATUS_SEM_ACESSO_AO_PAINEL.includes(organizacao.status)) {
      return next(
        new AppError(
          "Sua organização está suspensa. Fale com o suporte do MinhaData para reativar o acesso.",
          403
        )
      );
    }

    req.organizacaoId = organizacao.id;
    next();
  } catch (erro) {
    next(erro);
  }
}

// Protege rotas acionadas por tarefa agendada externa (ex.: GitHub Actions
// disparando o lembrete de reserva via cron) — não é sessão de usuário, só
// um segredo compartilhado. Sem TASKS_SECRET configurado, a rota fica
// inacessível por padrão (nunca libera "sem segredo").
export function autenticarTarefa(req, _res, next) {
  const segredo = req.headers["x-tarefas-secret"];

  if (!process.env.TASKS_SECRET || segredo !== process.env.TASKS_SECRET) {
    return next(new AppError("Não autorizado.", 401));
  }

  next();
}

// Administração da plataforma (PLANO_SAAS.md, Etapa 7) — não tem relação
// com role/organização: é quem opera o MinhaData, não quem usa.
export async function exigirAdminPlataforma(req, _res, next) {
  try {
    const usuario = await prisma.user.findUnique({
      where: { id: req.usuarioId },
      select: { isAdminPlataforma: true },
    });

    if (!usuario || !usuario.isAdminPlataforma) {
      return next(new AppError("Apenas a administração da plataforma pode realizar esta ação.", 403));
    }

    next();
  } catch (erro) {
    next(erro);
  }
}
