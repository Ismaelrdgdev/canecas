import { useState } from 'react';
import { CalendarDays, Plus, Receipt, Search, TrendingUp, Wallet } from 'lucide-react';
import Alerta from '../components/Alerta.jsx';
import ExcluirVendaModal from '../components/ExcluirVendaModal.jsx';
import PagamentoModal from '../components/PagamentoModal.jsx';
import VendaModal from '../components/VendaModal.jsx';
import VendaTabela from '../components/VendaTabela.jsx';
import ConfirmarModal from '../components/ui/ConfirmarModal.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import Indicador from '../components/ui/Indicador.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useCategorias } from '../hooks/useCategorias.js';
import { useProdutos } from '../hooks/useProdutos.js';
import { useResumo } from '../hooks/useResumo.js';
import { useVendas } from '../hooks/useVendas.js';
import { SEM_CATEGORIA } from '../utils/categorias.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';
import { pluralizar } from '../utils/geral.js';

const FILTROS = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'pendentes', rotulo: 'A receber' },
  { valor: 'pagas', rotulo: 'Pagas' },
];

export default function VendasPage() {
  const toast = useToast();
  const [filtro, setFiltro] = useState('todas');
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas');
  const { produtos, recarregar: recarregarProdutos } = useProdutos();
  const { categorias } = useCategorias();
  const { resumo, carregando: carregandoResumo, erro: erroResumo, recarregar: recarregarResumo } = useResumo();
  const { vendas, carregando, erro, registrar, editar, excluir, alterarPagamento } = useVendas(filtro, categoriaFiltro);

  const [buscaCliente, setBuscaCliente] = useState('');
  const [vendendo, setVendendo] = useState(false);
  const [recebendo, setRecebendo] = useState(null);
  const [desfazendo, setDesfazendo] = useState(null);
  const [editandoVenda, setEditandoVenda] = useState(null);
  const [excluindoVenda, setExcluindoVenda] = useState(null);

  const vendasFiltradas = vendas.filter(
    (venda) => !buscaCliente.trim() || venda.cliente?.toLowerCase().includes(buscaCliente.trim().toLowerCase()),
  );

  // Vendas mudam estoque e totais, então os dois são recarregados junto.
  const atualizarTotais = () => Promise.all([recarregarProdutos(), recarregarResumo()]);

  async function vender(dados) {
    const venda = await registrar(dados);
    await atualizarTotais();
    setVendendo(false);
    toast.sucesso(
      `Venda registrada: ${formatarInteiro(venda.quantidade)}× ${venda.produto_nome} (${formatarMoeda(venda.total)}).`,
    );
  }

  async function salvarEdicao(dados) {
    await editar(dados);
    await atualizarTotais();
    setEditandoVenda(null);
    toast.sucesso('Venda atualizada.');
  }

  async function confirmarExclusao({ vendaId, devolverEstoque }) {
    await excluir({ vendaId, devolverEstoque });
    await atualizarTotais();
    setExcluindoVenda(null);
    toast.sucesso(devolverEstoque ? 'Venda excluída e unidades devolvidas ao estoque.' : 'Venda excluída.');
  }

  async function receber({ vendaId, formaPagamento }) {
    await alterarPagamento({ vendaId, pago: true, formaPagamento });
    await recarregarResumo();
    setRecebendo(null);
    toast.sucesso('Pagamento registrado.');
  }

  async function desfazer() {
    await alterarPagamento({ vendaId: desfazendo.id, pago: false });
    await recarregarResumo();
    setDesfazendo(null);
    toast.sucesso('Venda voltou para “A receber”.');
  }

  const tituloVazio =
    categoriaFiltro !== 'todas'
      ? 'Nenhuma venda nessa categoria'
      : filtro === 'pendentes'
        ? 'Nada a receber'
        : filtro === 'pagas'
          ? 'Nenhuma venda paga ainda'
          : 'Nenhuma venda registrada';

  return (
    <>
      <header className="pagina__cabecalho">
        <div>
          <h1>Vendas</h1>
          <p className="texto-suave">Cada venda desconta do estoque. Acompanhe quem já pagou e quem falta pagar.</p>
        </div>
        <button type="button" className="botao botao--primario" onClick={() => setVendendo(true)}>
          <Plus size={16} aria-hidden="true" /> Nova venda
        </button>
      </header>

      <Alerta>{erroResumo}</Alerta>

      <section className="indicadores indicadores--tres" aria-label="Resumo financeiro">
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
      </section>

      <div className="barra-filtros">
        <div className="filtros" role="tablist" aria-label="Filtrar vendas">
          {FILTROS.map((item) => (
            <button
              key={item.valor}
              type="button"
              role="tab"
              aria-selected={filtro === item.valor}
              className={`filtro ${filtro === item.valor ? 'filtro--ativo' : ''}`}
              onClick={() => setFiltro(item.valor)}
            >
              {item.rotulo}
            </button>
          ))}
        </div>

        {categorias.length > 0 && (
          <select
            className="select-filtro"
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            aria-label="Filtrar por categoria"
          >
            <option value="todas">Todas as categorias</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nome}
              </option>
            ))}
            <option value={SEM_CATEGORIA}>Sem categoria</option>
          </select>
        )}

        <div className="busca-cliente">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={buscaCliente}
            onChange={(e) => setBuscaCliente(e.target.value)}
            placeholder="Buscar por nome do cliente…"
            aria-label="Buscar por nome do cliente"
          />
        </div>
      </div>

      <Alerta>{erro}</Alerta>

      {carregando ? (
        <div className="cartao" aria-busy="true">
          <div className="esqueleto esqueleto--linha" />
          <div className="esqueleto esqueleto--linha" />
          <div className="esqueleto esqueleto--linha" />
        </div>
      ) : vendas.length === 0 ? (
        <div className="cartao">
          <EstadoVazio
            Icone={Receipt}
            titulo={tituloVazio}
            texto={filtro === 'pendentes' ? 'Todos os pagamentos estão em dia.' : 'As vendas registradas aparecem aqui.'}
          />
        </div>
      ) : (
        <VendaTabela
          vendas={vendasFiltradas}
          categorias={categorias}
          onReceber={setRecebendo}
          onDesfazer={setDesfazendo}
          onEditar={setEditandoVenda}
          onExcluir={setExcluindoVenda}
        />
      )}

      <VendaModal
        aberto={vendendo}
        produtos={produtos}
        categorias={categorias}
        onSalvar={vender}
        onFechar={() => setVendendo(false)}
      />

      <VendaModal
        aberto={Boolean(editandoVenda)}
        produtos={produtos}
        categorias={categorias}
        venda={editandoVenda}
        onSalvar={salvarEdicao}
        onFechar={() => setEditandoVenda(null)}
      />

      <ExcluirVendaModal
        venda={excluindoVenda}
        onConfirmar={confirmarExclusao}
        onFechar={() => setExcluindoVenda(null)}
      />

      <PagamentoModal venda={recebendo} onConfirmar={receber} onFechar={() => setRecebendo(null)} />

      <ConfirmarModal
        aberto={Boolean(desfazendo)}
        titulo="Desfazer pagamento"
        mensagem={`Voltar a venda de ${formatarMoeda(desfazendo?.total)} para “A receber”?`}
        rotuloConfirmar="Desfazer pagamento"
        onConfirmar={desfazer}
        onFechar={() => setDesfazendo(null)}
      />
    </>
  );
}
