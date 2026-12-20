import { useState } from 'react';
import Modal from './ui/Modal.jsx';
import Alerta from './Alerta.jsx';
import { mensagemDeErro } from '../lib/erros.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';
import { pluralizar } from '../utils/geral.js';

function Conteudo({ venda, onConfirmar, onFechar }) {
  const temProduto = Boolean(venda.produto_id);
  const [devolver, setDevolver] = useState(temProduto);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  async function confirmar() {
    setEnviando(true);
    setErro(null);
    try {
      await onConfirmar({ vendaId: venda.id, devolverEstoque: temProduto && devolver });
    } catch (e) {
      setErro(mensagemDeErro(e));
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="modal__conteudo formulario">
        <Alerta>{erro}</Alerta>

        <div className="resumo-venda">
          <div>
            <strong>{venda.cliente || 'Cliente sem nome'}</strong>
            <span className="texto-suave">
              {formatarInteiro(venda.quantidade)}× {venda.produto_nome}
            </span>
          </div>
          <strong className="resumo-venda__valor">{formatarMoeda(venda.total)}</strong>
        </div>

        <p className="modal__texto">Essa venda será removida do histórico e dos totais. Não dá para desfazer.</p>

        {temProduto ? (
          <label className="caixa-marcar">
            <input type="checkbox" checked={devolver} onChange={(e) => setDevolver(e.target.checked)} />
            <span>
              Devolver {formatarInteiro(venda.quantidade)} {pluralizar(venda.quantidade, 'unidade', 'unidades')} ao estoque
              <small>Deixe marcado se a venda foi lançada por engano ou cancelada.</small>
            </span>
          </label>
        ) : (
          <p className="campo__ajuda">Esse produto já foi excluído, então não há estoque para devolver.</p>
        )}
      </div>

      <footer className="modal__rodape">
        <button type="button" className="botao botao--secundario" onClick={onFechar} disabled={enviando}>
          Cancelar
        </button>
        <button type="button" className="botao botao--perigo-cheio" onClick={confirmar} disabled={enviando}>
          {enviando ? 'Excluindo…' : 'Excluir venda'}
        </button>
      </footer>
    </>
  );
}

export default function ExcluirVendaModal({ venda, onConfirmar, onFechar }) {
  return (
    <Modal aberto={Boolean(venda)} titulo="Excluir venda" onFechar={onFechar} tamanho="pequeno">
      {venda && <Conteudo venda={venda} onConfirmar={onConfirmar} onFechar={onFechar} />}
    </Modal>
  );
}
