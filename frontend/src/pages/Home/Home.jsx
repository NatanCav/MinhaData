import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "../../components/home/Hero";
import VitrineEspacos from "../../components/home/VitrineEspacos";
import Beneficios from "../../components/home/Beneficios";
import ParaProprietarios from "../../components/home/ParaProprietarios";
import Sobre from "../../components/home/Sobre";
import Contato from "../../components/home/Contato";

export default function Home() {
  const { hash } = useLocation();

  // Links do Header/Footer (ex.: /#contato) navegam via React Router, que
  // não faz o scroll nativo do navegador até a âncora — precisa fazer na mão.
  useEffect(() => {
    if (!hash) return;
    const elemento = document.getElementById(hash.slice(1));
    elemento?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <div>
      <Hero />
      <VitrineEspacos />
      <Beneficios />
      <ParaProprietarios />
      <Sobre />
      <Contato />
    </div>
  );
}
