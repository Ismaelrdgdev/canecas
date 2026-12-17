import { NavLink, Outlet } from 'react-router-dom';
import { Coffee, LayoutDashboard, LogOut, Package, ShoppingBag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';

const ITENS = [
  { para: '/painel', rotulo: 'Painel', Icone: LayoutDashboard },
  { para: '/produtos', rotulo: 'Estoque', Icone: Package },
  { para: '/vendas', rotulo: 'Vendas', Icone: ShoppingBag },
];

export function Marca({ escura = false }) {
  return (
    <div className={`marca ${escura ? 'marca--escura' : ''}`}>
      <span className="marca__icone">
        <Coffee size={20} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="marca__nome">Ger.Vendas</span>
    </div>
  );
}

export default function Layout() {
  const { usuario, sair } = useAuth();
  const inicial = (usuario.email ?? '?').charAt(0).toUpperCase();

  return (
    <div className="shell">
      <aside className="lateral">
        <Marca escura />

        <nav className="lateral__menu" aria-label="Principal">
          {ITENS.map(({ para, rotulo, Icone }) => (
            <NavLink
              key={para}
              to={para}
              className={({ isActive }) => (isActive ? 'item-menu item-menu--ativo' : 'item-menu')}
            >
              <Icone size={18} aria-hidden="true" />
              <span>{rotulo}</span>
            </NavLink>
          ))}
        </nav>

        <div className="lateral__usuario">
          <span className="avatar" aria-hidden="true">{inicial}</span>
          <div className="lateral__dados">
            <strong title={usuario.email}>{usuario.email}</strong>
            <span>Minha loja</span>
          </div>
          <button type="button" className="botao-icone botao-icone--escuro" onClick={sair} aria-label="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="principal">
        <header className="topo-mobile">
          <Marca />
          <button type="button" className="botao-icone" onClick={sair} aria-label="Sair">
            <LogOut size={18} />
          </button>
        </header>

        <main className="conteudo">
          <Outlet />
        </main>
      </div>

      <nav className="abas-mobile" aria-label="Principal (celular)">
        {ITENS.map(({ para, rotulo, Icone }) => (
          <NavLink
            key={para}
            to={para}
            className={({ isActive }) => (isActive ? 'aba-mobile aba-mobile--ativa' : 'aba-mobile')}
          >
            <Icone size={20} aria-hidden="true" />
            <span>{rotulo}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
