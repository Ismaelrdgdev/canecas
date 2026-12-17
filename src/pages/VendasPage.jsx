import { useState } from 'react';
import { Plus, Receipt } from 'lucide-react';
import Alerta from '../components/Alerta.jsx';
import PagamentoModal from '../components/PagamentoModal.jsx';
import VendaModal from '../components/VendaModal.jsx';
import VendaTabela from '../components/VendaTabela.jsx';
import ConfirmarModal from '../components/ui/ConfirmarModal.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import Indicador from '../components/ui/Indicador.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useProdutos } from '../hooks/useProdutos.js';
import { useResumo } from '../hooks/useResumo.js';
import { useVendas } from '../hooks/useVendas.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';
import { pluralizar } from '../utils/geral.js';
import { CalendarDays, TrendingUp, Wallet } from 'lucide-react';

const FILTROS = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'pendentes', rotulo: 'A receber' },
  { valor: 'pagas', rotulo: 'Pagas' },
];

export default function VendasPage() {
  const toast = useToast();
  const [filtro, setFiltro] = useState('todas');
  const { produtos, recarregar: recarregarProdutos } = useProdutos();
  const { resumo, carregando: carregandoResumo, erro: erroResumo, recarregar: recarregarResumo } = useResumo();
  const { vendas, carregando, erro, registrar, alterarPagamento } = useVendas(filtro);

  const [vendendo, setVendendo] = useState(false);
  const [recebendo, setRecebendo] = useState(null);
  const [desfazendo, setDesfazendo] = useState(null);

  async function vender(dados) {
    const venda = await registrar(dados);
    await Promise.all([recarregarProdutos(), recarregarResumo()]);
    setVendendo(false);
    toast.sucesso(
      `Venda registrada: ${formatarInteiro(venda.quantidade)}× ${venda.produto_nome} (${formatarMoeda(venda.total)}).`,
    );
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
            titulo={filtro === 'pendentes' ? 'Nada a receber' : filtro === 'pagas' ? 'Nenhuma venda paga ainda' : 'Nenhuma venda registrada'}
            texto={filtro === 'pendentes' ? 'Todos os pagamentos estão em dia.' : 'As vendas registradas aparecem aqui.'}
          />
        </div>
      ) : (
        <VendaTabela vendas={vendas} onReceber={setRecebendo} onDesfazer={setDesfazendo} />
      )}

      <VendaModal
        aberto={vendendo}
        produtos={produtos}
        onRegistrar={vender}
        onFechar={() => setVendendo(false)}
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
