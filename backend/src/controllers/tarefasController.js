import * as reservasService from "../services/reservasService.js";

export async function dispararLembretesReserva(req, res, next) {
  try {
    const resultado = await reservasService.enviarLembretes24h();
    res.json(resultado);
  } catch (erro) {
    next(erro);
  }
}
