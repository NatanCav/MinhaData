import { IconeCheck, IconeEstrela, IconeWhatsapp } from "../ui/Icones";
import SectionTitle from "../ui/SectionTitle";
import Card from "../ui/Card";

const VALORES = [
  {
    id: "origem",
    icone: IconeEstrela,
    titulo: "Nasceu de um caso real",
    descricao:
      "O MinhaData começou resolvendo um problema de verdade: organizar as reservas de um espaço de lazer da família, que vivia perdendo o controle no meio de mensagens de WhatsApp.",
  },
  {
    id: "pequenos-negocios",
    icone: IconeCheck,
    titulo: "Feito pra pequenos negócios",
    descricao:
      "Chácaras, salões de festa e quiosques administrados por quem cuida de tudo sozinho — sem equipe de TI, sem complicação.",
  },
  {
    id: "suporte",
    icone: IconeWhatsapp,
    titulo: "Suporte direto",
    descricao:
      "Dúvida ou problema? Você fala direto com quem constrói o sistema, pelo WhatsApp — sem central de atendimento, sem robô.",
  },
];

export default function Sobre() {
  return (
    <section id="sobre" className="bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <SectionTitle
          nivel="destaque"
          centralizado
          subtitulo="Feito por quem também vive a correria de administrar um espaço de lazer."
          className="mb-8"
        >
          Sobre nós
        </SectionTitle>

        <p className="mx-auto mb-8 max-w-3xl text-center text-sm text-gray-500 md:text-base">
          O MinhaData nasceu de uma situação bem comum: uma família administrando um
          espaço de lazer e perdendo o controle das reservas no meio de conversas de
          WhatsApp, datas combinadas duas vezes e mensagens que somem. A solução que
          criamos pra resolver isso em casa hoje está disponível pra outros donos de
          chácaras, salões de festa e quiosques que vivem o mesmo aperto.
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {VALORES.map(({ id, icone: Icone, titulo, descricao }) => (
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
