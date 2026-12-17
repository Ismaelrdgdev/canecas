import { useMemo, useState } from 'react';
import Alerta from '../components/Alerta.jsx';
import VendaForm from '../components/VendaForm.jsx';
import VendaTabela from '../components/VendaTabela.jsx';
import { useProdutos } from '../hooks/useProdutos.js';
import { useVendas } from '../hooks/useVendas.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';

export default function VendasPage() {
  const {
    produtos,
    carregando: carregandoProdutos,
    erro: erroProdutos,
    recarregar: recarregarProdutos,
  } = useProdutos();
  const { vendas, carregando: carregandoVendas, erro: erroVendas, registrar } = useVendas();
  const [mensagem, setMensagem] = useState(null);

  const hoje = useMemo(() => {
    const dia = new Date().toDateString();
    const doDia = vendas.filter((v) => new Date(v.created_at).toDateString() === dia);
    return {
      quantidade: doDia.length,
      unidades: doDia.reduce((soma, v) => soma + v.quantidade, 0),
      receita: doDia.reduce((soma, v) => soma + v.total, 0),
    };
  }, [vendas]);

  async function vender(dados) {
    setMensagem(null);
    try {
      const venda = await registrar(dados);
      // O banco já subtraiu do estoque; recarregamos para exibir o saldo novo.
      await recarregarProdutos();
      setMensagem(
        `Venda registrada: ${formatarInteiro(venda.quantidade)}× ${venda.produto_nome} (${formatarMoeda(venda.total)}). Estoque atualizado.`,
      );
    } catch (e) {
      // Se a venda falhou (ex.: estoque mudou), atualiza o saldo exibido.
      await recarregarProdutos();
      throw e;
    }
  }

  return (
    <>
      <div className="pagina__cabecalho">
        <h1>Vendas</h1>
        <p className="texto-suave">Cada venda registrada desconta automaticamente do estoque.</p>
      </div>

      <section className="resumo" aria-label="Resumo de hoje">
        <div className="resumo__item">
          <span>Vendas hoje</span>
          <strong>{formatarInteiro(hoje.quantidade)}</strong>
        </div>
        <div className="resumo__item">
          <span>Canecas vendidas hoje</span>
          <strong>{formatarInteiro(hoje.unidades)}</strong>
        </div>
        <div className="resumo__item">
          <span>Faturamento hoje</span>
          <strong>{formatarMoeda(hoje.receita)}</strong>
        </div>
      </section>

      <Alerta tipo="sucesso" onFechar={() => setMensagem(null)}>{mensagem}</Alerta>
      <Alerta tipo="erro">{erroProdutos}</Alerta>

      {carregandoProdutos ? (
        <p className="carregando">Carregando produtos…</p>
      ) : produtos.length === 0 ? (
        <div className="cartao">
          <h2 className="cartao__titulo">Nova venda</h2>
          <p className="vazio">Cadastre ao menos um produto na aba Estoque para começar a vender.</p>
        </div>
      ) : (
        <VendaForm produtos={produtos} onSubmit={vender} />
      )}

      <section className="cartao">
        <h2 className="cartao__titulo">Últimas vendas</h2>
        <Alerta tipo="erro">{erroVendas}</Alerta>
        {carregandoVendas ? <p className="carregando">Carregando vendas…</p> : <VendaTabela vendas={vendas} />}
      </section>
    </>
  );
}
