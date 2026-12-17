import { useState } from 'react';
import Modal from './ui/Modal.jsx';
import Alerta from './Alerta.jsx';
import { SeletorForma } from './CamposPagamento.jsx';
import { mensagemDeErro } from '../lib/erros.js';
import { formatarInteiro, formatarMoeda, tempoDecorrido } from '../utils/formatadores.js';
import { FORMA_PADRAO } from '../utils/pagamento.js';

function Formulario({ venda, onConfirmar, onFechar }) {
  const [forma, setForma] = useState(FORMA_PADRAO);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await onConfirmar({ vendaId: venda.id, formaPagamento: forma });
    } catch (e) {
      setErro(mensagemDeErro(e));
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar}>
      <div className="modal__conteudo formulario">
        <Alerta>{erro}</Alerta>

        <div className="resumo-venda">
          <div>
            <strong>{venda.cliente || 'Cliente sem nome'}</strong>
            <span className="texto-suave">
              {formatarInteiro(venda.quantidade)}× {venda.produto_nome} · venda {tempoDecorrido(venda.created_at)}
            </span>
          </div>
          <strong className="resumo-venda__valor">{formatarMoeda(venda.total)}</strong>
        </div>

        <SeletorForma valor={forma} onChange={setForma} rotulo="Como o cliente pagou?" />
      </div>

      <footer className="modal__rodape">
        <button type="button" className="botao botao--secundario" onClick={onFechar} disabled={enviando}>
          Cancelar
        </button>
        <button type="submit" className="botao botao--sucesso" disabled={enviando}>
          {enviando ? 'Salvando…' : 'Confirmar recebimento'}
        </button>
      </footer>
    </form>
  );
}

export default function PagamentoModal({ venda, onConfirmar, onFechar }) {
  return (
    <Modal aberto={Boolean(venda)} titulo="Receber pagamento" onFechar={onFechar} tamanho="pequeno">
      {venda && <Formulario venda={venda} onConfirmar={onConfirmar} onFechar={onFechar} />}
    </Modal>
  );
}
