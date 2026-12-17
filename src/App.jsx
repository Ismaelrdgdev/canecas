import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { ToastProvider } from './contexts/ToastContext.jsx';
import { supabaseConfigurado } from './lib/supabase.js';
import ConfigAusente from './components/ConfigAusente.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import PainelPage from './pages/PainelPage.jsx';
import ProdutosPage from './pages/ProdutosPage.jsx';
import VendasPage from './pages/VendasPage.jsx';

export default function App() {
  if (!supabaseConfigurado) return <ConfigAusente />;

  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/painel" replace />} />
              <Route path="/painel" element={<PainelPage />} />
              <Route path="/produtos" element={<ProdutosPage />} />
              <Route path="/vendas" element={<VendasPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
