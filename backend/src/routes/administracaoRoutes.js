import { Router } from "express";
import * as administracaoController from "../controllers/administracaoController.js";
import { autenticar, exigirAdminPlataforma } from "../middlewares/autenticacao.js";

const router = Router();

router.use(autenticar, exigirAdminPlataforma);

router.get("/organizacoes", administracaoController.listarOrganizacoes);
router.patch("/organizacoes/:id/status", administracaoController.atualizarStatusOrganizacao);

export default router;
