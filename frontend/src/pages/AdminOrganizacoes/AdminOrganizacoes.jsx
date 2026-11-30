import { useEffect, useState } from "react";
import Container from "../../components/ui/Container";
import SectionTitle from "../../components/ui/SectionTitle";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Select from "../../components/ui/Select";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import Toast from "../../components/ui/Toast";
import { useToast } from "../../hooks/useToast";
import { atualizarStatusOrganizacao, getOrganizacoes } from "../../services/administracaoService";

const STATUS_LABEL = {
  ativa: "Ativa",
  pendente: "Pendente",
  suspensa: "Suspensa",
  cancelada: "Cancelada",
};

const STATUS_TOM = {
  ativa: "emerald",
  pendente: "amber",
  suspensa: "red",
  cancelada: "gray",
};

function formatarData(iso) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function EsqueletoOrganizacao() {
  return (
    <Card className="flex flex-col gap-3">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-4 w-64" />
    </Card>
  );
}

export default function AdminOrganizacoes() {
  const [organizacoes, setOrganizacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [alterandoId, setAlterandoId] = useState(null);

  const { toast, mostrarToast, fecharToast } = useToast();

  useEffect(() => {
    getOrganizacoes()
      .then((dados) => setOrganizacoes(dados))
      .catch(() => setErro("Não foi possível carregar as organizações."))
      .finally(() => setCarregando(false));
  }, []);

  async function handleAlterarStatus(organizacao, novoStatus) {
    setAlterandoId(organizacao.id);
    try {
      const atualizada = await atualizarStatusOrganizacao(organizacao.id, novoStatus);
      setOrganizacoes((atual) =>
        atual.map((item) => (item.id === atualizada.id ? atualizada : item))
      );
      mostrarToast(`Status de "${atualizada.nome}" atualizado para ${STATUS_LABEL[atualizada.status]}.`, "sucesso");
    } catch (erroAlteracao) {
      mostrarToast(erroAlteracao.message || "Não foi possível atualizar o status.", "erro");
    } finally {
      setAlterandoId(null);
    }
  }

  return (
    <div className="bg-gray-50">
      <Container as="main" className="py-8">
        <SectionTitle
          nivel="pagina"
          subtitulo="Visão administrativa de todas as organizações cadastradas na plataforma."
          className="mb-8"
        >
          Organizações
        </SectionTitle>

        {carregando && (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }, (_, indice) => (
              <EsqueletoOrganizacao key={indice} />
            ))}
          </div>
        )}

        {!carregando && erro && <EmptyState mensagem={erro} tom="erro" />}

        {!carregando && !erro && organizacoes.length === 0 && (
          <EmptyState mensagem="Nenhuma organização cadastrada ainda." />
        )}

        {!carregando && !erro && organizacoes.length > 0 && (
          <div className="flex flex-col gap-4">
            {organizacoes.map((organizacao) => (
              <Card
                key={organizacao.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-lg font-bold text-gray-800">{organizacao.nome}</p>
                    <Badge tom={STATUS_TOM[organizacao.status]}>
                      {STATUS_LABEL[organizacao.status]}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">
                    {organizacao.owner.nome} · {organizacao.owner.email}
                  </p>
                  <p className="text-sm text-gray-400">
                    {organizacao.totalEspacos}{" "}
                    {organizacao.totalEspacos === 1 ? "espaço" : "espaços"} · criada em{" "}
                    {formatarData(organizacao.createdAt)}
                  </p>
                </div>

                <Select
                  id={`status-${organizacao.id}`}
                  label="Status"
                  value={organizacao.status}
                  disabled={alterandoId === organizacao.id}
                  onChange={(evento) => handleAlterarStatus(organizacao, evento.target.value)}
                  className="sm:w-48"
                >
                  {Object.entries(STATUS_LABEL).map(([valor, rotulo]) => (
                    <option key={valor} value={valor}>
                      {rotulo}
                    </option>
                  ))}
                </Select>
              </Card>
            ))}
          </div>
        )}

        <Toast
          mensagem={toast.mensagem}
          tom={toast.tom}
          visivel={toast.visivel}
          onFechar={fecharToast}
        />
      </Container>
    </div>
  );
}
