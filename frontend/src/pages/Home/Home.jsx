import Hero from "../../components/home/Hero";
import Sobre from "../../components/home/Sobre";
import Beneficios from "../../components/home/Beneficios";
import VitrineEspacos from "../../components/home/VitrineEspacos";
import Contato from "../../components/home/Contato";

export default function Home() {
  return (
    <div>
      <Hero />
      <Sobre />
      <Beneficios />
      <VitrineEspacos />
      <Contato />
    </div>
  );
}
