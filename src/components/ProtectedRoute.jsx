import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function ProtectedRoute() {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return (
      <div className="tela-carregando" role="status">
        <span className="girando" aria-hidden="true" />
        Carregando…
      </div>
    );
  }
  if (!usuario) return <Navigate to="/login" replace />;

  return <Outlet />;
}
