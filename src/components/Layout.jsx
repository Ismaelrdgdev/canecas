import { NavLink, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Coffee, LayoutDashboard, LogOut, Moon, Package, Shield, ShoppingBag, Store, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useLoja } from '../contexts/LojaContext.jsx';
import { urlDoLogo } from '../services/lojaService.js';
import { ehAdministrador } from '../lib/admin.js';

const ITENS_BASE = [
  { para: '/painel', rotulo: 'Painel', Icone: LayoutDashboard },
  { para: '/produtos', rotulo: 'Estoque', Icone: Package },
  { para: '/vendas', rotulo: 'Vendas', Icone: ShoppingBag },
  { para: '/loja', rotulo: 'Minha loja', Icone: Store },
];

const ITENS_ADMIN = [{ para: '/admin', rotulo: 'Administração', Icone: Shield }];

export function Marca({ escura = false }) {
  return (
    <div className={`marca ${escura ? 'marca--escura' : ''}`}>
      <span className="marca__icone">
        <Coffee size={20} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="marca__nome">Canecaria</span>
    </div>
  );
}

// Logo e nome da loja do usuário; enquanto o perfil não é preenchido, mostra a marca padrão.
export function IdentidadeLoja({ escura = false, nome, logoPath }) {
  if (!nome && !logoPath) return <Marca escura={escura} />;
  const logo = urlDoLogo(logoPath);

  return (
    <div className={`marca ${escura ? 'marca--escura' : ''}`}>
      <span className={`marca__icone ${logo ? 'marca__icone--logo' : ''}`}>
        {logo ? <img src={logo} alt="" /> : <Store size={20} strokeWidth={2.2} aria-hidden="true" />}
      </span>
      <span className="marca__nome">{nome || 'Minha loja'}</span>
    </div>
  );
}

function IdentidadeDaConta({ escura }) {
  const { loja } = useLoja();
  return <IdentidadeLoja escura={escura} nome={loja?.nome?.trim()} logoPath={loja?.logo_path} />;
}

export default function Layout() {
  const { usuario, sair } = useAuth();
  const inicial = (usuario.email ?? '?').charAt(0).toUpperCase();
  const [escuro, setEscuro] = useState(() => {
    const salvo = localStorage.getItem('tema');
    return salvo ? salvo === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', escuro ? 'dark' : 'light');
    localStorage.setItem('tema', escuro ? 'dark' : 'light');
  }, [escuro]);

  const itens = ehAdministrador(usuario?.email) ? [...ITENS_BASE, ...ITENS_ADMIN] : ITENS_BASE;

  return (
    <div className="shell">
      <aside className="lateral">
        <IdentidadeDaConta escura />

        <nav className="lateral__menu" aria-label="Principal">
          {itens.map(({ para, rotulo, Icone }) => (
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
            <span>Minha conta</span>
          </div>
          <button
            type="button"
            className="botao-icone"
            onClick={() => setEscuro((atual) => !atual)}
            aria-label={escuro ? 'Modo claro' : 'Modo escuro'}
          >
            {escuro ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button type="button" className="botao-icone botao-icone--escuro" onClick={sair} aria-label="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="principal">
        <header className="topo-mobile">
          <IdentidadeDaConta />
          <button type="button" className="botao-icone" onClick={sair} aria-label="Sair">
            <LogOut size={18} />
          </button>
        </header>

        <main className="conteudo">
          <Outlet />
        </main>
      </div>

      <nav className="abas-mobile" aria-label="Principal (celular)">
        {itens.map(({ para, rotulo, Icone }) => (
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
