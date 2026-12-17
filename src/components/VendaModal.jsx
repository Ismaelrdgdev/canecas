import { useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Modal from './ui/Modal.jsx';
import Alerta from './Alerta.jsx';
import { SeletorForma, SeletorPago } from './CamposPagamento.jsx';
import { mensagemDeErro } from '../lib/erros.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';
import { FORMA_PADRAO } from '../utils/pagamento.js';

function Formulario({ produtos, produtoInicialId, onRegistrar, onFechar }) {
  const [produtoId, setProdutoId] = useState(produtoInicialId ?? '');
  const [quantidade, setQuantidade] = useState('1');
  const [cliente, setCliente] = useState('');
  const [pago, setPago] = useState(true);
  const [forma, setForma] = useState(FORMA_PADRAO);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  const disponiveis = useMemo(() => produtos.filter((p) => p.estoque > 0), [produtos]);
  const produto = disponiveis.find((p) => p.id === produtoId) ?? null;

  const qtd = Number(quantidade);
  const qtdValida = Number.isInteger(qtd) && qtd >= 1;
  const total = produto && qtdValida ? produto.preco * qtd : 0;

  const ajustarQuantidade = (delta) => {
    const maximo = produto?.estoque ?? 999;
    const atual = Number.isInteger(qtd) ? qtd : 1;
    setQuantidade(String(Math.min(maximo, Math.max(1, atual + delta))));
  };

  async function enviar(evento) {
    evento.preventDefault();

    if (!produto) return setErro('Escolha o produto vendido.');
    if (!qtdValida) return setErro('A quantidade deve ser um número inteiro maior que zero.');
    if (qtd > produto.estoque) {
      return setErro(`Só há ${formatarInteiro(produto.estoque)} em estoque desse produto.`);
    }

    setErro(null);
    setEnviando(true);
    try {
      await onRegistrar({
        produtoId: produto.id,
        quantidade: qtd,
        cliente: cliente.trim(),
        pago,
        formaPagamento: forma,
      });
    } catch (e) {
      setErro(mensagemDeErro(e));
      setEnviando(false);
    }
  }

  if (disponiveis.length === 0) {
    return (
      <>
        <div className="modal__conteudo">
          <p className="modal__texto">
            Nenhum produto com estoque disponível. Cadastre um produto ou reponha o estoque para vender.
          </p>
        </div>
        <footer className="modal__rodape">
          <button type="button" className="botao botao--secundario" onClick={onFechar}>Fechar</button>
        </footer>
      </>
    );
  }

  return (
    <form onSubmit={enviar} noValidate>
      <div className="modal__conteudo formulario">
        <Alerta>{erro}</Alerta>

        <label className="campo">
          <span className="campo__rotulo">Produto</span>
          <select value={produto?.id ?? ''} onChange={(e) => setProdutoId(e.target.value)} autoFocus required>
            <option value="">Selecione…</option>
            {disponiveis.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} · {formatarMoeda(p.preco)} · {formatarInteiro(p.estoque)} em estoque
              </option>
            ))}
          </select>
        </label>

        <div className="grade-campos">
          <div className="campo">
            <span className="campo__rotulo" id="rotulo-quantidade">Quantidade</span>
            <div className="passo-quantidade" role="group" aria-labelledby="rotulo-quantidade">
              <button type="button" onClick={() => ajustarQuantidade(-1)} aria-label="Diminuir quantidade">
                <Minus size={16} />
              </button>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max={produto?.estoque}
                step="1"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
                aria-labelledby="rotulo-quantidade"
              />
              <button type="button" onClick={() => ajustarQuantidade(1)} aria-label="Aumentar quantidade">
                <Plus size={16} />
              </button>
            </div>
          </div>

          <label className="campo">
            <span className="campo__rotulo">Cliente <small>(opcional)</small></span>
            <input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Nome do cliente" />
          </label>
        </div>

        <SeletorPago pago={pago} onChange={setPago} />
        {pago && <SeletorForma valor={forma} onChange={setForma} />}
        {!pago && (
          <p className="campo__ajuda">
            A venda fica em <strong>A receber</strong>. Quando o cliente pagar, é só marcar como paga na lista de vendas.
          </p>
        )}
      </div>

      <footer className="modal__rodape modal__rodape--entre">
        <p className="total">
          Total <strong>{formatarMoeda(total)}</strong>
        </p>
        <div className="modal__botoes">
          <button type="button" className="botao botao--secundario" onClick={onFechar} disabled={enviando}>
            Cancelar
          </button>
          <button type="submit" className="botao botao--primario" disabled={enviando || !produto}>
            {enviando ? 'Registrando…' : 'Registrar venda'}
          </button>
        </div>
      </footer>
    </form>
  );
}

export default function VendaModal({ aberto, produtos, produtoInicialId, onRegistrar, onFechar }) {
  return (
    <Modal aberto={aberto} titulo="Nova venda" descricao="O estoque é descontado automaticamente." onFechar={onFechar}>
      <Formulario
        produtos={produtos}
        produtoInicialId={produtoInicialId}
        onRegistrar={onRegistrar}
        onFechar={onFechar}
      />
    </Modal>
  );
}
