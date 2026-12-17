import { useMemo, useState } from 'react';
import Alerta from './Alerta.jsx';
import { mensagemDeErro } from '../lib/erros.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';

export default function VendaForm({ produtos, onSubmit }) {
  const [produtoId, setProdutoId] = useState('');
  const [quantidade, setQuantidade] = useState('1');
  const [cliente, setCliente] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  const disponiveis = useMemo(() => produtos.filter((p) => p.estoque > 0), [produtos]);
  // Se o produto selecionado esgotou (ou foi removido), a seleção é descartada.
  const produto = disponiveis.find((p) => p.id === produtoId) ?? null;

  const qtd = Number(quantidade);
  const qtdValida = Number.isInteger(qtd) && qtd >= 1;
  const total = produto && qtdValida ? produto.preco * qtd : 0;

  async function enviar(evento) {
    evento.preventDefault();

    if (!produto) return setErro('Escolha o produto vendido.');
    if (!qtdValida) return setErro('A quantidade deve ser um número inteiro maior que zero.');
    if (qtd > produto.estoque) {
      return setErro(`Só há ${formatarInteiro(produto.estoque)} em estoque para esse produto.`);
    }

    setErro(null);
    setEnviando(true);
    try {
      await onSubmit({ produtoId: produto.id, quantidade: qtd, cliente: cliente.trim() });
      setQuantidade('1');
      setCliente('');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  if (produtos.length > 0 && disponiveis.length === 0) {
    return (
      <div className="cartao">
        <h2 className="cartao__titulo">Nova venda</h2>
        <p className="vazio">Todos os produtos estão esgotados. Reponha o estoque na aba Estoque para vender.</p>
      </div>
    );
  }

  return (
    <form className="cartao formulario" onSubmit={enviar} noValidate>
      <h2 className="cartao__titulo">Nova venda</h2>

      <Alerta tipo="erro">{erro}</Alerta>

      <div className="formulario__grade">
        <label className="campo campo--largo">
          <span>Produto</span>
          <select value={produto?.id ?? ''} onChange={(e) => setProdutoId(e.target.value)} required>
            <option value="">Selecione…</option>
            {disponiveis.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} — {formatarMoeda(p.preco)} ({formatarInteiro(p.estoque)} em estoque)
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span>Quantidade</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max={produto?.estoque}
            step="1"
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            required
          />
        </label>

        <label className="campo">
          <span>Cliente <small>(opcional)</small></span>
          <input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Nome do cliente" />
        </label>
      </div>

      <div className="formulario__acoes formulario__acoes--entre">
        <p className="total">
          Total <strong>{formatarMoeda(total)}</strong>
        </p>
        <button type="submit" className="botao botao--primario" disabled={enviando || !produto}>
          {enviando ? 'Registrando…' : 'Registrar venda'}
        </button>
      </div>
    </form>
  );
}
