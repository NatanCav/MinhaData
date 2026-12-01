import { Router } from "express";
import * as administracaoController from "../controllers/administracaoController.js";
import { autenticar, exigirAdminPlataforma } from "../middlewares/autenticacao.js";

const router = Router();

router.use(autenticar, exigirAdminPlataforma);

router.get("/organizacoes", administracaoController.listarOrganizacoes);
router.patch("/organizacoes/:id/status", administracaoController.atualizarStatusOrganizacao);
router.get("/organizacoes/:id/pagamentos", administracaoController.listarPagamentos);
router.post("/organizacoes/:id/pagamentos", administracaoController.registrarPagamento);

export default router;
