import { useMemo, useState } from 'react';
import Alerta from '../components/Alerta.jsx';
import ProdutoForm from '../components/ProdutoForm.jsx';
import ProdutoTabela from '../components/ProdutoTabela.jsx';
import { useProdutos } from '../hooks/useProdutos.js';
import { mensagemDeErro } from '../lib/erros.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';

export default function ProdutosPage() {
  const { produtos, carregando, erro, criar, atualizar, excluir } = useProdutos();
  const [emEdicao, setEmEdicao] = useState(null);
  const [mensagem, setMensagem] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);

  const resumo = useMemo(
    () => ({
      tipos: produtos.length,
      unidades: produtos.reduce((soma, p) => soma + p.estoque, 0),
      valor: produtos.reduce((soma, p) => soma + p.preco * p.estoque, 0),
    }),
    [produtos],
  );

  async function salvar(dados) {
    setMensagem(null);
    setErroAcao(null);
    if (emEdicao) {
      await atualizar(emEdicao.id, dados);
      setMensagem(`“${dados.nome}” foi atualizado.`);
      setEmEdicao(null);
    } else {
      await criar(dados);
      setMensagem(`“${dados.nome}” foi cadastrado com ${formatarInteiro(dados.estoque)} em estoque.`);
    }
  }

  async function remover(produto) {
    const confirmou = window.confirm(
      `Excluir “${produto.nome}”? O histórico de vendas dele será mantido.`,
    );
    if (!confirmou) return;

    setMensagem(null);
    setErroAcao(null);
    try {
      await excluir(produto.id);
      if (emEdicao?.id === produto.id) setEmEdicao(null);
      setMensagem(`“${produto.nome}” foi excluído.`);
    } catch (e) {
      setErroAcao(mensagemDeErro(e));
    }
  }

  return (
    <>
      <div className="pagina__cabecalho">
        <h1>Estoque</h1>
        <p className="texto-suave">Cadastre canecas novas e acompanhe quanto resta de cada uma.</p>
      </div>

      <section className="resumo" aria-label="Resumo do estoque">
        <div className="resumo__item">
          <span>Produtos</span>
          <strong>{formatarInteiro(resumo.tipos)}</strong>
        </div>
        <div className="resumo__item">
          <span>Unidades em estoque</span>
          <strong>{formatarInteiro(resumo.unidades)}</strong>
        </div>
        <div className="resumo__item">
          <span>Valor em estoque</span>
          <strong>{formatarMoeda(resumo.valor)}</strong>
        </div>
      </section>

      <Alerta tipo="sucesso" onFechar={() => setMensagem(null)}>{mensagem}</Alerta>
      <Alerta tipo="erro" onFechar={() => setErroAcao(null)}>{erroAcao}</Alerta>

      <ProdutoForm
        key={emEdicao?.id ?? 'novo'}
        produto={emEdicao}
        onSubmit={salvar}
        onCancelar={() => setEmEdicao(null)}
      />

      <section className="cartao">
        <h2 className="cartao__titulo">Produtos cadastrados</h2>
        <Alerta tipo="erro">{erro}</Alerta>
        {carregando ? (
          <p className="carregando">Carregando produtos…</p>
        ) : (
          <ProdutoTabela
            produtos={produtos}
            onEditar={(produto) => {
              setMensagem(null);
              setEmEdicao(produto);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onExcluir={remover}
          />
        )}
      </section>
    </>
  );
}
