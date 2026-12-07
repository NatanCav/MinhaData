import { useCallback, useEffect, useRef, useState } from "react";
import { IconeFechar, IconeSetaDireita, IconeSetaEsquerda } from "./Icones";

const DURACAO_TRANSICAO_MS = 200;

// itens: [{ url, tipo: "imagem" | "video" }]. indiceInicial é em qual item
// abrir (ex.: o que estava ativo na página antes de abrir o lightbox).
export default function GaleriaLightbox({ itens, indiceInicial = 0, nomeEspaco, onFechar }) {
  const [visivel, setVisivel] = useState(false);
  const [indice, setIndice] = useState(indiceInicial);
  const painelRef = useRef(null);

  const fechar = useCallback(() => {
    setVisivel(false);
    setTimeout(onFechar, DURACAO_TRANSICAO_MS);
  }, [onFechar]);

  const irPara = useCallback(
    (novoIndice) => {
      setIndice((novoIndice + itens.length) % itens.length);
    },
    [itens.length]
  );

  useEffect(() => {
    const quadro = requestAnimationFrame(() => setVisivel(true));
    return () => cancelAnimationFrame(quadro);
  }, []);

  useEffect(() => {
    painelRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(evento) {
      if (evento.key === "Escape") fechar();
      if (evento.key === "ArrowLeft") irPara(indice - 1);
      if (evento.key === "ArrowRight") irPara(indice + 1);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [fechar, irPara, indice]);

  const item = itens[indice];
  const temNavegacao = itens.length > 1;

  return (
    <div
      onClick={fechar}
      className={`fixed inset-0 z-50 flex flex-col bg-black/95 transition-opacity duration-200 ${
        visivel ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Galeria de fotos de ${nomeEspaco}`}
        tabIndex={-1}
        onClick={(evento) => evento.stopPropagation()}
        className="flex min-h-0 flex-1 flex-col outline-none"
      >
        <div className="flex items-center justify-between px-4 py-3 md:px-6">
          <span className="text-sm font-medium text-white/80">
            {indice + 1} / {itens.length}
          </span>
          <button
            type="button"
            onClick={fechar}
            aria-label="Fechar galeria"
            className="rounded p-1 text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <IconeFechar className="h-6 w-6" />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-2 md:px-4">
          {temNavegacao && (
            <button
              type="button"
              onClick={() => irPara(indice - 1)}
              aria-label="Foto anterior"
              className="absolute left-2 z-10 rounded-full bg-black/40 p-2 text-white transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:left-4"
            >
              <IconeSetaEsquerda className="h-6 w-6" />
            </button>
          )}

          {item.tipo === "video" ? (
            <video
              src={item.url}
              controls
              autoPlay
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          ) : (
            <img
              src={item.url}
              alt={`${nomeEspaco} - foto ${indice + 1}`}
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          )}

          {temNavegacao && (
            <button
              type="button"
              onClick={() => irPara(indice + 1)}
              aria-label="Próxima foto"
              className="absolute right-2 z-10 rounded-full bg-black/40 p-2 text-white transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:right-4"
            >
              <IconeSetaDireita className="h-6 w-6" />
            </button>
          )}
        </div>

        {temNavegacao && (
          <div className="flex gap-2 overflow-x-auto px-4 pb-4 md:px-6">
            {itens.map((miniatura, indiceMiniatura) => (
              <button
                key={miniatura.url}
                type="button"
                onClick={() => setIndice(indiceMiniatura)}
                aria-label={`Ir para foto ${indiceMiniatura + 1}`}
                aria-pressed={indice === indiceMiniatura}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  indice === indiceMiniatura ? "border-white" : "border-transparent opacity-60"
                }`}
              >
                {miniatura.tipo === "video" ? (
                  <video src={miniatura.url} className="h-full w-full object-cover" />
                ) : (
                  <img
                    src={miniatura.url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
