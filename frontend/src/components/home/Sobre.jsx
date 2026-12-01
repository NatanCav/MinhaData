import SectionTitle from "../ui/SectionTitle";

export default function Sobre() {
  return (
    <section id="sobre" className="bg-white">
      <div className="mx-auto max-w-3xl px-6 py-12 text-center">
        <SectionTitle
          nivel="destaque"
          centralizado
          subtitulo="Feito por quem também vive a correria de administrar um espaço de lazer."
          className="mb-6"
        >
          Sobre nós
        </SectionTitle>

        <p className="text-sm text-gray-500 md:text-base">
          O MinhaData nasceu de uma situação bem comum: uma família administrando um
          espaço de lazer e perdendo o controle das reservas no meio de conversas de
          WhatsApp, datas combinadas duas vezes e mensagens que somem. A solução que
          criamos pra resolver isso em casa hoje está disponível pra outros donos de
          chácaras, salões de festa e quiosques que vivem o mesmo aperto.
        </p>
      </div>
    </section>
  );
}
