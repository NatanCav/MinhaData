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
    hostname.endsWith(".vercel.app")
  );
}

function App() {
  const [resolucaoDominio, setResolucaoDominio] = useState(() =>
    ehDominioPrincipal(window.location.hostname)
      ? { carregando: false, espaco: null }
      : { carregando: true, espaco: null }
  );

  useEffect(() => {
    if (ehDominioPrincipal(window.location.hostname)) return;

    getEspacoPorDominio(window.location.hostname)
      .then((espaco) => setResolucaoDominio({ carregando: false, espaco }))
      .catch(() => setResolucaoDominio({ carregando: false, espaco: null }));
  }, []);

  // Domínio personalizado verificado: a página inteira é a do espaço, sem
  // o resto do site (header/footer/rotas do MinhaData não fazem sentido
  // num domínio dedicado a um único negócio).
  if (!resolucaoDominio.carregando && resolucaoDominio.espaco) {
    return <DetalheEspaco espacoPreCarregado={resolucaoDominio.espaco} />;
  }

  if (resolucaoDominio.carregando) {
    return null;
  }

  return (
    <AuthProvider>
      <ReservaProvider>
        <div className="flex min-h-screen flex-col">
          <Header />

          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/espacos" element={<Vitrine />} />
              <Route path="/espacos/:slug" element={<DetalheEspaco />} />
              <Route path="/reserva" element={<ConfirmarReserva />} />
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
            </Routes>
          </div>

          <Footer />
        </div>
      </ReservaProvider>
    </AuthProvider>
  );
}

export default App;
