import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

const classeLink = ({ isActive }) => (isActive ? 'menu__link menu__link--ativo' : 'menu__link');

export default function Layout() {
  const { usuario, sair } = useAuth();

  return (
    <div className="app">
      <header className="topo">
        <div className="topo__conteudo">
          <span className="marca">
            <span className="marca__icone" aria-hidden="true">☕</span>
            Canecaria
          </span>

          <nav className="menu" aria-label="Principal">
            <NavLink to="/produtos" className={classeLink}>Estoque</NavLink>
            <NavLink to="/vendas" className={classeLink}>Vendas</NavLink>
          </nav>

          <div className="usuario">
            <span className="usuario__email" title={usuario.email}>{usuario.email}</span>
            <button type="button" className="botao botao--fantasma" onClick={sair}>
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>
    </div>
  );
}
