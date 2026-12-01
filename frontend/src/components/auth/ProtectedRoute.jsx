import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import Spinner from "../ui/Spinner";

export default function ProtectedRoute({ children, requiredRole, somenteAdmin }) {
  const { autenticado, carregandoSessao, usuario } = useAuth();
  const localizacao = useLocation();

  if (carregandoSessao) {
    return (
      <div className="flex min-h-[calc(100vh-73px)] items-center justify-center">
        <Spinner tamanho="lg" className="text-emerald-600" />
      </div>
    );
  }

  if (!autenticado) {
    return (
      <Navigate to="/login" replace state={{ from: localizacao.pathname }} />
    );
  }

  if (requiredRole && usuario.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  if (somenteAdmin && !usuario.isAdminPlataforma) {
    return <Navigate to="/" replace />;
  }

  return children;
}
