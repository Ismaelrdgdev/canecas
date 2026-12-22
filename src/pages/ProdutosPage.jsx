import { useMemo, useState } from 'react';
import { Package, Plus, Search } from 'lucide-react';
import Alerta from '../components/Alerta.jsx';
import ProdutoCard from '../components/ProdutoCard.jsx';
import ProdutoModal from '../components/ProdutoModal.jsx';
import VendaModal from '../components/VendaModal.jsx';
import ConfirmarModal from '../components/ui/ConfirmarModal.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useCategorias } from '../hooks/useCategorias.js';
import { useProdutos } from '../hooks/useProdutos.js';
import { registrarVenda } from '../services/vendasService.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';
import { pluralizar } from '../utils/geral.js';

export default function ProdutosPage() {
  const toast = useToast();
  const { produtos, carregando, erro, recarregar, criar, atualizar, excluir } = useProdutos();
  const { categorias, criar: criarCategoria } = useCategorias();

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
    return produtos.filter(
      (p) => !termo || `${p.nome} ${p.descricao ?? ''}`.toLowerCase().includes(termo),
    );
  }, [produtos, busca]);

  async function salvar({ categoriaId, novaCategoria, ...dados }) {
    let idCategoria = categoriaId;
    if (novaCategoria) {
      const existente = categorias.find((c) => c.nome.trim().toLowerCase() === novaCategoria.trim().toLowerCase());
      idCategoria = existente ? existente.id : (await criarCategoria(novaCategoria.trim())).id;
    }

    if (produtoModal === 'novo') {
      await criar({ ...dados, categoria_id: idCategoria ?? null });
      toast.sucesso(`“${dados.nome}” cadastrado com ${formatarInteiro(dados.estoque)} em estoque.`);
    } else {
      await atualizar(produtoModal, { ...dados, categoria_id: idCategoria ?? null });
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
    const venda = await registrarVenda(dados);
    await recarregar();
    setVendendo(null);
    toast.sucesso(
      `Venda registrada: ${formatarInteiro(venda.quantidade)}× ${venda.produto_nome} (${formatarMoeda(venda.total)}).`,
    );
  }

  const cartoes = (lista) =>
    lista.map((produto) => (
      <ProdutoCard
        key={produto.id}
        produto={produto}
        onEditar={setProdutoModal}
        onExcluir={setAExcluir}
        onVender={setVendendo}
      />
    ));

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
        <div className="cabecalho-acoes">
          <button type="button" className="botao botao--primario" onClick={() => setProdutoModal('novo')}>
            <Plus size={16} aria-hidden="true" /> Novo produto
          </button>
        </div>
      </header>

      <Alerta>{erro}</Alerta>

      {produtos.length > 0 && (
        <div className="busca">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar produto…"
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
            texto="Cadastre seu primeiro produto com foto, categoria, preço e quantidade em estoque."
          >
            <button type="button" className="botao botao--primario" onClick={() => setProdutoModal('novo')}>
              <Plus size={16} aria-hidden="true" /> Cadastrar produto
            </button>
          </EstadoVazio>
        </div>
      ) : filtrados.length === 0 ? (
        <div className="cartao">
          <EstadoVazio
            Icone={Search}
            titulo="Nada encontrado"
            texto={busca.trim() ? `Nenhum produto corresponde a “${busca}”.` : 'Nenhum produto cadastrado.'}
          />
        </div>
      ) : (
        <div className="produtos">{cartoes(filtrados)}</div>
      )}

      <ProdutoModal
        aberto={Boolean(produtoModal)}
        produto={produtoModal === 'novo' ? null : produtoModal}
        categorias={categorias}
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
        categorias={categorias}
        produtoInicialId={vendendo?.id}
        onSalvar={vender}
        onFechar={() => setVendendo(null)}
      />
    </>
  );
}
