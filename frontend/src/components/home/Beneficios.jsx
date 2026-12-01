import { IconeCalendario, IconeGaleria, IconeWhatsapp } from "../ui/Icones";
import SectionTitle from "../ui/SectionTitle";
import Card from "../ui/Card";

const BENEFICIOS = [
  {
    id: "catalogo",
    icone: IconeGaleria,
    titulo: "Catálogo digital",
    descricao:
      "Veja fotos, preços e detalhes de cada espaço antes de decidir, sempre atualizados.",
  },
  {
    id: "agendamento",
    icone: IconeCalendario,
    titulo: "Agendamento simples",
    descricao:
      "Escolha a data e o horário e envie o pedido de reserva em poucos cliques.",
  },
  {
    id: "whatsapp",
    icone: IconeWhatsapp,
    titulo: "Fechamento pelo WhatsApp",
    descricao:
      "Combine o valor do sinal, tire dúvidas e finalize os detalhes direto com o proprietário.",
  },
];

export default function Beneficios() {
  return (
    <section id="como-funciona" className="bg-gray-50">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <SectionTitle
          nivel="destaque"
          centralizado
          subtitulo="Menos mensagens perdidas, mais reservas confirmadas."
          className="mb-8"
        >
          Como funciona pra reservar
        </SectionTitle>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {BENEFICIOS.map(({ id, icone: Icone, titulo, descricao }) => (
            <Card key={id} className="flex flex-col items-start gap-3">
              <span className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <Icone className="h-6 w-6" />
              </span>
              <h3 className="text-lg font-bold text-gray-800">{titulo}</h3>
              <p className="text-sm text-gray-500">{descricao}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
