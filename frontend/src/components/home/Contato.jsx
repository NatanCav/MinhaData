import { IconeWhatsapp } from "../ui/Icones";
import SectionTitle from "../ui/SectionTitle";

const NUMERO_WHATSAPP = "5581992473080";
const MENSAGEM_PADRAO = "Olá! Tenho interesse em saber mais sobre o MinhaData.";

export default function Contato() {
  const linkWhatsapp = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(
    MENSAGEM_PADRAO
  )}`;

  return (
    <section id="contato" className="bg-gray-50">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-12 text-center">
        <SectionTitle
          nivel="destaque"
          centralizado
          subtitulo="Tire suas dúvidas ou peça pra cadastrar seu espaço."
        >
          Contato
        </SectionTitle>

        <a
          href={linkWhatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <IconeWhatsapp className="h-5 w-5" />
          Falar pelo WhatsApp
        </a>
      </div>
    </section>
  );
}
