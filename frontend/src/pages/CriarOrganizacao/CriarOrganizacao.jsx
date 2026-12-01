import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Container from "../../components/ui/Container";
import SectionTitle from "../../components/ui/SectionTitle";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/useAuth";
import { PAPEL_PROPRIETARIO } from "../../services/authService";
import { criarOrganizacao } from "../../services/organizacoesService";

export default function CriarOrganizacao() {
  const { usuario, atualizarUsuario } = useAuth();
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState(null);
  const [erroEnvio, setErroEnvio] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [organizacaoCriada, setOrganizacaoCriada] = useState(null);

  if (usuario?.role === PAPEL_PROPRIETARIO && !organizacaoCriada) {
    return <Navigate to="/gestao" replace />;
  }

  async function handleSalvar(evento) {
    evento.preventDefault();
    setErroEnvio(null);

    if (!nome.trim()) {
      setErro("Informe o nome do seu negócio.");
      return;
    }
    setErro(null);

    setEnviando(true);
    try {
      const organizacao = await criarOrganizacao({ nome });
      atualizarUsuario({ role: PAPEL_PROPRIETARIO });
      setOrganizacaoCriada(organizacao);
    } catch (erroCriacao) {
      setErroEnvio(erroCriacao.message || "Não foi possível criar a organização.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="bg-gray-50">
      <Container as="main" className="py-8">
        <SectionTitle
          nivel="pagina"
          subtitulo="Cadastre seu negócio para começar a anunciar seus espaços na MinhaData."
          className="mb-8"
        >
          Anuncie seu espaço
        </SectionTitle>

        {!organizacaoCriada && (
          <Card as="form" onSubmit={handleSalvar} className="flex max-w-md flex-col gap-4" noValidate>
            <Input
              id="nome-organizacao"
              label="Nome do seu negócio"
              placeholder="Ex.: Chácara Bela Vista"
              value={nome}
              onChange={(evento) => {
                setNome(evento.target.value);
                setErro(null);
              }}
              erro={erro}
            />

            {erroEnvio && <p className="text-sm text-red-500">{erroEnvio}</p>}

            <Button type="submit" carregando={enviando}>
              Criar minha organização
            </Button>
          </Card>
        )}

        {organizacaoCriada && (
          <Card className="flex max-w-md flex-col gap-4">
            <p className="text-sm text-gray-700">
              <strong>{organizacaoCriada.nome}</strong> foi criada com sucesso! Você já pode
              cadastrar seus espaços no painel de gestão.
            </p>
            <p className="text-sm text-gray-500">
              Sua conta está em análise — seus espaços ficarão visíveis ao público e poderão
              receber reservas depois que aprovarmos o cadastro. Você será avisado quando isso
              acontecer.
            </p>
            <Button as={Link} to="/gestao/espacos/novo">
              Cadastrar meu primeiro espaço
            </Button>
          </Card>
        )}
      </Container>
    </div>
  );
}
