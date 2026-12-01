import { useEffect, useState } from "react";
import Container from "../../components/ui/Container";
import SectionTitle from "../../components/ui/SectionTitle";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Select from "../../components/ui/Select";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import Toast from "../../components/ui/Toast";
import { useToast } from "../../hooks/useToast";
import {
  atualizarStatusOrganizacao,
  getOrganizacoes,
  getPagamentos,
  registrarPagamento,
} from "../../services/administracaoService";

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

function formatarValor(valor) {
  return `R$ ${Number(valor).toFixed(2)}`;
}

function PagamentosOrganizacao({ organizacaoId, onMensagem, onRegistrado }) {
  const [pagamentos, setPagamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [valor, setValor] = useState("");
  const [data, setData] = useState("");
  const [referencia, setReferencia] = useState("");
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    getPagamentos(organizacaoId)
      .then(setPagamentos)
      .catch(() => onMensagem("Não foi possível carregar os pagamentos.", "erro"))
      .finally(() => setCarregando(false));
  }, [organizacaoId, onMensagem]);

  async function handleRegistrar(evento) {
    evento.preventDefault();
    setErro(null);

    if (!valor || !data || !referencia.trim()) {
      setErro("Preencha valor, data e referência.");
      return;
    }

    setEnviando(true);
    try {
      const pagamento = await registrarPagamento(organizacaoId, {
        valor: Number(valor),
        dataPagamento: data,
        referenteA: referencia.trim(),
      });
      setPagamentos((atual) => [pagamento, ...atual]);
      setValor("");
      setData("");
      setReferencia("");
      onMensagem("Pagamento registrado com sucesso.", "sucesso");
      onRegistrado?.(pagamento);
    } catch (erroRegistro) {
      setErro(erroRegistro.message || "Não foi possível registrar o pagamento.");
    } finally {
      setEnviando(false);
    }
  }

  function preencherImplantacao() {
    setValor("500");
    setData(new Date().toISOString().slice(0, 10));
    setReferencia("Implantação");
    setErro(null);
  }

  return (
    <div className="flex flex-col gap-4 border-t border-gray-100 pt-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-700">Registrar pagamento</p>
        <button
          type="button"
          onClick={preencherImplantacao}
          className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
        >
          Preencher implantação (R$ 500)
        </button>
      </div>

      <form
        onSubmit={handleRegistrar}
        className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_1.5fr_auto] sm:items-end"
      >
        <Input
          id={`valor-${organizacaoId}`}
          label="Valor (R$)"
          type="number"
          min="0"
          step="0.01"
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
        />
        <Input
          id={`data-${organizacaoId}`}
          label="Data do pagamento"
          type="date"
          value={data}
          onChange={(evento) => setData(evento.target.value)}
        />
        <Input
          id={`referencia-${organizacaoId}`}
          label="Referente a"
          placeholder="Ex.: Dezembro/2026"
          value={referencia}
          onChange={(evento) => setReferencia(evento.target.value)}
        />
        <Button type="submit" carregando={enviando}>
          Registrar
        </Button>
      </form>

      {erro && <p className="text-xs text-red-500">{erro}</p>}

      {carregando && <Skeleton className="h-4 w-full" />}

      {!carregando && pagamentos.length === 0 && (
        <p className="text-sm text-gray-500">Nenhum pagamento registrado ainda.</p>
      )}

      {!carregando && pagamentos.length > 0 && (
        <ul className="flex flex-col gap-2">
          {pagamentos.map((pagamento) => (
            <li
              key={pagamento.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600"
            >
              <span className="font-medium text-gray-800">{pagamento.referenteA}</span>
              <span>{formatarValor(pagamento.valor)}</span>
              <span className="text-gray-400">{formatarData(pagamento.dataPagamento)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminOrganizacoes() {
  const [organizacoes, setOrganizacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [alterandoId, setAlterandoId] = useState(null);
  const [expandidoId, setExpandidoId] = useState(null);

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

  function handlePagamentoRegistrado(organizacaoId, pagamento) {
    if (!/implanta/i.test(pagamento.referenteA)) return;
    setOrganizacoes((atual) =>
      atual.map((item) =>
        item.id === organizacaoId ? { ...item, implantacaoPaga: true } : item
      )
    );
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
            {organizacoes.map((organizacao) => {
              const expandido = expandidoId === organizacao.id;

              return (
                <Card key={organizacao.id} className="flex flex-col gap-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-lg font-bold text-gray-800">{organizacao.nome}</p>
                        <Badge tom={STATUS_TOM[organizacao.status]}>
                          {STATUS_LABEL[organizacao.status]}
                        </Badge>
                        <Badge tom={organizacao.implantacaoPaga ? "emerald" : "gray"}>
                          {organizacao.implantacaoPaga
                            ? "Implantação paga"
                            : "Implantação pendente"}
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

                    <div className="flex items-end gap-3">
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

                      <Button
                        variante="secundario"
                        onClick={() => setExpandidoId(expandido ? null : organizacao.id)}
                      >
                        {expandido ? "Ocultar pagamentos" : "Ver pagamentos"}
                      </Button>
                    </div>
                  </div>

                  {expandido && (
                    <PagamentosOrganizacao
                      organizacaoId={organizacao.id}
                      onMensagem={mostrarToast}
                      onRegistrado={(pagamento) =>
                        handlePagamentoRegistrado(organizacao.id, pagamento)
                      }
                    />
                  )}
                </Card>
              );
            })}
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
