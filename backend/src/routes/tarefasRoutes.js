import { Router } from "express";
import * as tarefasController from "../controllers/tarefasController.js";
import { autenticarTarefa } from "../middlewares/autenticacao.js";

const router = Router();

router.post("/lembretes-reserva", autenticarTarefa, tarefasController.dispararLembretesReserva);

export default router;
