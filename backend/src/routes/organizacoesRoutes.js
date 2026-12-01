import { Router } from "express";
import * as organizacoesController from "../controllers/organizacoesController.js";
import { autenticar } from "../middlewares/autenticacao.js";

const router = Router();

router.post("/", autenticar, organizacoesController.criar);

export default router;
