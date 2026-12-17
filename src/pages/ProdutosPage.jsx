import { useMemo, useState } from 'react';
import { Package, Plus, Search } from 'lucide-react';
import Alerta from '../components/Alerta.jsx';
import ProdutoCard from '../components/ProdutoCard.jsx';
import ProdutoModal from '../components/ProdutoModal.jsx';
import VendaModal from '../components/VendaModal.jsx';
import ConfirmarModal from '../components/ui/ConfirmarModal.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useProdutos } from '../hooks/useProdutos.js';
import { useVendas } from '../hooks/useVendas.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';
import { pluralizar } from '../utils/geral.js';

export default function ProdutosPage() {
  const toast = useToast();
  const { produtos, carregando, erro, recarregar, criar, atualizar, excluir } = useProdutos();
  const { registrar } = useVendas('pendentes');

  const [busca, setBusca] = useState('');
  const [produtoModal, setProdutoModal] = useState(null); // null | 'novo' | produto
  const [aExcluir, setAExcluir] = useState(null);
  const [vendendo, setVendendo] = useState(null); // produto escolhido para vender

  const resumo = useMemo(
    () => ({
      unidades: produtos.reduce((soma, p) => soma + p.estoque, 0),
      valor: produtos.reduce((soma, p) => soma + p.preco * p.estoque, 0),
    }),
    [produtos],
  );

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((p) => `${p.nome} ${p.descricao ?? ''}`.toLowerCase().includes(termo));
  }, [produtos, busca]);

  async function salvar(dados) {
    if (produtoModal === 'novo') {
      await criar(dados);
      toast.sucesso(`“${dados.nome}” cadastrado com ${formatarInteiro(dados.estoque)} em estoque.`);
    } else {
      await atualizar(produtoModal, dados);
      toast.sucesso(`“${dados.nome}” atualizado.`);
    }
    setProdutoModal(null);
  }

  async function confirmarExclusao() {
    await excluir(aExcluir);
    toast.sucesso(`“${aExcluir.nome}” excluído.`);
    setAExcluir(null);
  }

  async function vender(dados) {
    const venda = await registrar(dados);
    await recarregar();
    setVendendo(null);
    toast.sucesso(
      `Venda registrada: ${formatarInteiro(venda.quantidade)}× ${venda.produto_nome} (${formatarMoeda(venda.total)}).`,
    );
  }

  return (
    <>
      <header className="pagina__cabecalho">
        <div>
          <h1>Estoque</h1>
          <p className="texto-suave">
            {formatarInteiro(produtos.length)} {pluralizar(produtos.length, 'produto', 'produtos')} ·{' '}
            {formatarInteiro(resumo.unidades)} un. · {formatarMoeda(resumo.valor)} em estoque
          </p>
        </div>
        <button type="button" className="botao botao--primario" onClick={() => setProdutoModal('novo')}>
          <Plus size={16} aria-hidden="true" /> Novo produto
        </button>
      </header>

      <Alerta>{erro}</Alerta>

      {produtos.length > 0 && (
        <div className="busca">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar caneca…"
            aria-label="Buscar produto"
          />
        </div>
      )}

      {carregando ? (
        <div className="produtos" aria-busy="true">
          {[0, 1, 2].map((n) => <div key={n} className="produto produto--esqueleto esqueleto" />)}
        </div>
      ) : produtos.length === 0 ? (
        <div className="cartao">
          <EstadoVazio
            Icone={Package}
            titulo="Nenhum produto cadastrado"
            texto="Cadastre sua primeira caneca com foto, preço e quantidade em estoque."
          >
            <button type="button" className="botao botao--primario" onClick={() => setProdutoModal('novo')}>
              <Plus size={16} aria-hidden="true" /> Cadastrar produto
            </button>
          </EstadoVazio>
        </div>
      ) : filtrados.length === 0 ? (
        <div className="cartao">
          <EstadoVazio Icone={Search} titulo="Nada encontrado" texto={`Nenhum produto corresponde a “${busca}”.`} />
        </div>
      ) : (
        <div className="produtos">
          {filtrados.map((produto) => (
            <ProdutoCard
              key={produto.id}
              produto={produto}
              onEditar={setProdutoModal}
              onExcluir={setAExcluir}
              onVender={setVendendo}
            />
          ))}
        </div>
      )}

      <ProdutoModal
        aberto={Boolean(produtoModal)}
        produto={produtoModal === 'novo' ? null : produtoModal}
        onSalvar={salvar}
        onFechar={() => setProdutoModal(null)}
      />

      <ConfirmarModal
        aberto={Boolean(aExcluir)}
        titulo="Excluir produto"
        mensagem={`Excluir “${aExcluir?.nome ?? ''}”? A foto será apagada, mas o histórico de vendas dele é mantido.`}
        rotuloConfirmar="Excluir"
        perigo
        onConfirmar={confirmarExclusao}
        onFechar={() => setAExcluir(null)}
      />

      <VendaModal
        aberto={Boolean(vendendo)}
        produtos={produtos}
        produtoInicialId={vendendo?.id}
        onRegistrar={vender}
        onFechar={() => setVendendo(null)}
      />
    </>
  );
}
