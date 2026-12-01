import { Link } from "react-router-dom";
import {
  IconeCalendario,
  IconeGaleria,
  IconePainel,
  IconeWhatsapp,
} from "../ui/Icones";

const BENEFICIOS = [
  {
    id: "catalogo",
    icone: IconeGaleria,
    texto: "Catálogo profissional com fotos e vídeos do seu espaço",
  },
  {
    id: "painel",
    icone: IconePainel,
    texto: "Painel único pra ver, aprovar ou recusar todas as reservas",
  },
  {
    id: "calendario",
    icone: IconeCalendario,
    texto: "Calendário visual — nunca mais marque duas reservas na mesma data",
  },
  {
    id: "whatsapp",
    icone: IconeWhatsapp,
    texto: "Confirmação automática pro cliente, direto pelo WhatsApp",
  },
];

export default function ParaProprietarios() {
  return (
    <section className="bg-emerald-900">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 py-16 text-center">
        <div className="flex flex-col items-center gap-3">
          <span className="rounded-full bg-emerald-800 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-200">
            Para donos de espaços
          </span>
          <h2 className="max-w-2xl text-2xl font-bold text-white md:text-3xl">
            Tem uma chácara, salão ou quiosque? Pare de perder reserva em
            conversa de WhatsApp.
          </h2>
          <p className="max-w-xl text-sm text-emerald-100 md:text-base">
            Anuncie seu espaço na MinhaData e organize tudo em um só lugar —
            a partir de <strong>R$ 59,90/mês</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 text-left sm:grid-cols-2">
          {BENEFICIOS.map(({ id, icone: Icone, texto }) => (
            <div key={id} className="flex items-start gap-3">
              <span className="mt-0.5 rounded-lg bg-emerald-800 p-2 text-emerald-200">
                <Icone className="h-5 w-5" />
              </span>
              <p className="text-sm text-emerald-50">{texto}</p>
            </div>
          ))}
        </div>

        <Link
          to="/anunciar"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-900"
        >
          Anunciar meu espaço
        </Link>
      </div>
    </section>
  );
}
