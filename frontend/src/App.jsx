// src/App.jsx
import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Header from "./components/layout/Header.jsx";
import Footer from "./components/layout/Footer.jsx";
import Home from "./pages/Home/Home.jsx";
import Vitrine from "./pages/Vitrine/Vitrine.jsx";
import DetalheEspaco from "./pages/DetalheEspaco/DetalheEspaco.jsx";
import ConfirmarReserva from "./pages/ConfirmarReserva/ConfirmarReserva.jsx";
import Login from "./pages/Login/Login.jsx";
import Cadastro from "./pages/Cadastro/Cadastro.jsx";
import EsqueciMinhaSenha from "./pages/EsqueciMinhaSenha/EsqueciMinhaSenha.jsx";
import Perfil from "./pages/Perfil/Perfil.jsx";
import CriarOrganizacao from "./pages/CriarOrganizacao/CriarOrganizacao.jsx";
import AdminOrganizacoes from "./pages/AdminOrganizacoes/AdminOrganizacoes.jsx";
import Configuracoes from "./pages/Configuracoes/Configuracoes.jsx";
import MinhasReservas from "./pages/MinhasReservas/MinhasReservas.jsx";
import Painel from "./pages/Painel/Painel.jsx";
import PainelReservas from "./pages/PainelReservas/PainelReservas.jsx";
import PainelReservaManual from "./pages/PainelReservaManual/PainelReservaManual.jsx";
import PainelCalendario from "./pages/PainelCalendario/PainelCalendario.jsx";
import PainelEspacos from "./pages/PainelEspacos/PainelEspacos.jsx";
import PainelEspacoForm from "./pages/PainelEspacoForm/PainelEspacoForm.jsx";
import { ReservaProvider } from "./context/ReservaContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import PainelLayout from "./components/layout/PainelLayout.jsx";
import { PAPEL_PROPRIETARIO } from "./services/authService";
import { getEspacoPorDominio } from "./services/espacosService";

// Hostnames do próprio MinhaData — qualquer outro é tratado como possível
// domínio personalizado de um espaço (PLANO_SAAS.md, Etapa 6). Quando o
// MinhaData tiver um domínio principal próprio (ex.: minhadata.com.br),
// adicionar aqui.
function ehDominioPrincipal(hostname) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".workers.dev") ||
    hostname === "minhadatabr.com.br"
  );
}

function DominioNaoConfigurado() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2 px-6 text-center">
      <p className="text-lg font-semibold text-gray-800">Este domínio ainda não está configurado.</p>
      <p className="text-sm text-gray-500">
        Verifique se o domínio foi aprovado e verificado corretamente no painel do MinhaData.
      </p>
    </div>
  );
}

function App() {
  const principal = ehDominioPrincipal(window.location.hostname);

  const [resolucaoDominio, setResolucaoDominio] = useState({
    carregando: !principal,
    espaco: null,
  });

  useEffect(() => {
    if (principal) return;

    getEspacoPorDominio(window.location.hostname)
      .then((espaco) => setResolucaoDominio({ carregando: false, espaco }))
      .catch(() => setResolucaoDominio({ carregando: false, espaco: null }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só deve rodar uma vez, no bootstrap
  }, []);

  // Domínio que não é o principal do MinhaData: nunca cai pro site genérico
  // (vitrine com todas as organizações) — ou mostra a página do espaço
  // dono do domínio, ou um estado de "não configurado", nunca o meio-termo.
  if (!principal && resolucaoDominio.carregando) {
    return null;
  }

  if (!principal && !resolucaoDominio.espaco) {
    return <DominioNaoConfigurado />;
  }

  return (
    <AuthProvider>
      <ReservaProvider>
        <div className="flex min-h-screen flex-col">
          {principal && <Header />}

          <div className="flex-1">
            <Routes>
              {principal ? (
                <>
                  <Route path="/" element={<Home />} />
                  <Route path="/espacos" element={<Vitrine />} />
                  <Route path="/espacos/:slug" element={<DetalheEspaco />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/cadastro" element={<Cadastro />} />
                  <Route path="/esqueci-minha-senha" element={<EsqueciMinhaSenha />} />
                  <Route
                    path="/perfil"
                    element={
                      <ProtectedRoute>
                        <Perfil />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/anunciar"
                    element={
                      <ProtectedRoute>
                        <CriarOrganizacao />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/minhas-reservas"
                    element={
                      <ProtectedRoute>
                        <MinhasReservas />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/configuracoes"
                    element={
                      <ProtectedRoute>
                        <Configuracoes />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute somenteAdmin>
                        <AdminOrganizacoes />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/gestao"
                    element={
                      <ProtectedRoute requiredRole={PAPEL_PROPRIETARIO}>
                        <PainelLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Painel />} />
                    <Route path="reservas" element={<PainelReservas />} />
                    <Route path="reservas/nova" element={<PainelReservaManual />} />
                    <Route path="calendario" element={<PainelCalendario />} />
                    <Route path="espacos" element={<PainelEspacos />} />
                    <Route path="espacos/novo" element={<PainelEspacoForm />} />
                    <Route path="espacos/:slug/editar" element={<PainelEspacoForm />} />
                  </Route>
                </>
              ) : (
                // Domínio personalizado verificado: a página inteira é a do
                // espaço dono do domínio, sem o resto do site — qualquer
                // caminho que não seja /reserva mostra o mesmo espaço.
                <Route
                  path="*"
                  element={<DetalheEspaco espacoPreCarregado={resolucaoDominio.espaco} />}
                />
              )}
              <Route path="/reserva" element={<ConfirmarReserva />} />
            </Routes>
          </div>

          {principal && <Footer />}
        </div>
      </ReservaProvider>
    </AuthProvider>
  );
}

export default App;
