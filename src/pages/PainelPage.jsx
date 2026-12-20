import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarDays, Clock, Package, Plus, TrendingUp, Wallet } from 'lucide-react';
import Alerta from '../components/Alerta.jsx';
import Miniatura from '../components/Miniatura.jsx';
import SeloEstoque from '../components/SeloEstoque.jsx';
import VendaModal from '../components/VendaModal.jsx';
import VendasPorCategoria from '../components/VendasPorCategoria.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import Indicador from '../components/ui/Indicador.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useCategorias } from '../hooks/useCategorias.js';
import { useProdutos } from '../hooks/useProdutos.js';
import { useResumo } from '../hooks/useResumo.js';
import { useResumoCategorias } from '../hooks/useResumoCategorias.js';
import { useVendas } from '../hooks/useVendas.js';
import {
  dataExtensa,
  formatarInteiro,
  formatarMoeda,
  saudacao,
  tempoDecorrido,
} from '../utils/formatadores.js';
import { LIMITE_ESTOQUE_BAIXO } from '../utils/estoque.js';
import { pluralizar } from '../utils/geral.js';

export default function PainelPage() {
  const toast = useToast();
  const { produtos, carregando: carregandoProdutos, erro: erroProdutos, recarregar: recarregarProdutos } = useProdutos();
  const { categorias } = useCategorias();
  const { resumo, carregando: carregandoResumo, erro: erroResumo, recarregar: recarregarResumo } = useResumo();
  const { linhas: porCategoria, recarregar: recarregarPorCategoria } = useResumoCategorias();
  const { vendas: pendentes, registrar } = useVendas('pendentes');
  const [vendendo, setVendendo] = useState(false);

  const atencao = useMemo(
    () => produtos.filter((p) => p.estoque <= LIMITE_ESTOQUE_BAIXO).sort((a, b) => a.estoque - b.estoque),
    [produtos],
  );
  const unidades = useMemo(() => produtos.reduce((soma, p) => soma + p.estoque, 0), [produtos]);
  const maisAntigas = pendentes.slice(-4).reverse();

  async function vender(dados) {
    const venda = await registrar(dados);
    await Promise.all([recarregarProdutos(), recarregarResumo(), recarregarPorCategoria()]);
    setVendendo(false);
    toast.sucesso(
      `Venda registrada: ${formatarInteiro(venda.quantidade)}× ${venda.produto_nome} (${formatarMoeda(venda.total)}).`,
    );
  }

  return (
    <>
      <header className="pagina__cabecalho">
        <div>
          <p className="pagina__data">{dataExtensa()}</p>
          <h1>{saudacao()}!</h1>
          <p className="texto-suave">Veja como está a sua loja hoje.</p>
        </div>
        <button type="button" className="botao botao--primario" onClick={() => setVendendo(true)}>
          <Plus size={16} aria-hidden="true" /> Nova venda
        </button>
      </header>

      <Alerta>{erroResumo || erroProdutos}</Alerta>

      <section className="indicadores" aria-label="Indicadores">
        <Indicador
          Icone={CalendarDays}
          tom="marca"
          rotulo="Faturado hoje"
          valor={formatarMoeda(resumo.faturadoHoje)}
          detalhe={`${formatarInteiro(resumo.vendasHoje)} ${pluralizar(resumo.vendasHoje, 'venda', 'vendas')}`}
          carregando={carregandoResumo}
        />
        <Indicador
          Icone={TrendingUp}
          tom="ok"
          rotulo="Recebido no mês"
          valor={formatarMoeda(resumo.recebidoMes)}
          detalhe={`de ${formatarMoeda(resumo.faturadoMes)} faturados`}
          carregando={carregandoResumo}
        />
        <Indicador
          Icone={Wallet}
          tom="aviso"
          rotulo="A receber"
          valor={formatarMoeda(resumo.aReceber)}
          detalhe={`${formatarInteiro(resumo.qtdAReceber)} ${pluralizar(resumo.qtdAReceber, 'venda pendente', 'vendas pendentes')}`}
          carregando={carregandoResumo}
        />
        <Indicador
          Icone={Package}
          tom="neutro"
          rotulo="Em estoque"
          valor={`${formatarInteiro(unidades)} un.`}
          detalhe={`${formatarInteiro(produtos.length)} ${pluralizar(produtos.length, 'produto', 'produtos')}`}
          carregando={carregandoProdutos}
        />
      </section>

      <div className="painel-colunas">
        <section className="cartao">
          <header className="cartao__cabecalho">
            <h2><Clock size={16} aria-hidden="true" /> Pagamentos pendentes</h2>
            <Link to="/vendas" className="link-discreto">Ver todas</Link>
          </header>

          {maisAntigas.length === 0 ? (
            <p className="texto-suave lista-vazia">Nenhum pagamento pendente. Tudo em dia!</p>
          ) : (
            <>
              <p className="texto-suave lista-nota">As mais antigas primeiro:</p>
              <ul className="lista">
                {maisAntigas.map((venda) => (
                  <li key={venda.id} className="lista__item">
                    <Miniatura caminho={venda.produtos?.imagem_path} />
                    <div className="lista__texto">
                      <strong>{venda.cliente || 'Cliente sem nome'}</strong>
                      <span className="texto-suave">
                        {formatarInteiro(venda.quantidade)}× {venda.produto_nome} · {tempoDecorrido(venda.created_at)}
                      </span>
                    </div>
                    <strong>{formatarMoeda(venda.total)}</strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="cartao">
          <header className="cartao__cabecalho">
            <h2><AlertTriangle size={16} aria-hidden="true" /> Atenção ao estoque</h2>
            <Link to="/produtos" className="link-discreto">Ver estoque</Link>
          </header>

          {carregandoProdutos ? (
            <p className="texto-suave lista-vazia">Carregando…</p>
          ) : produtos.length === 0 ? (
            <EstadoVazio Icone={Package} titulo="Nenhum produto ainda" texto="Cadastre seu primeiro produto para começar.">
              <Link to="/produtos" className="botao botao--primario botao--pequeno">Cadastrar produto</Link>
            </EstadoVazio>
          ) : atencao.length === 0 ? (
            <p className="texto-suave lista-vazia">Todos os produtos têm bastante estoque.</p>
          ) : (
            <ul className="lista">
              {atencao.slice(0, 5).map((produto) => (
                <li key={produto.id} className="lista__item">
                  <Miniatura caminho={produto.imagem_path} />
                  <div className="lista__texto">
                    <strong>{produto.nome}</strong>
                  </div>
                  <SeloEstoque quantidade={produto.estoque} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {categorias.length > 0 && <VendasPorCategoria linhas={porCategoria} categorias={categorias} />}

      <VendaModal
        aberto={vendendo}
        produtos={produtos}
        categorias={categorias}
        onSalvar={vender}
        onFechar={() => setVendendo(false)}
      />
    </>
  );
}
