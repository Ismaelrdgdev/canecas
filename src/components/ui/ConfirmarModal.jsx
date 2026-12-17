import { useState } from 'react';
import Modal from './Modal.jsx';
import Alerta from '../Alerta.jsx';
import { mensagemDeErro } from '../../lib/erros.js';

function Conteudo({ mensagem, rotuloConfirmar, perigo, onConfirmar, onFechar }) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  async function confirmar() {
    setEnviando(true);
    setErro(null);
    try {
      await onConfirmar();
    } catch (e) {
      setErro(mensagemDeErro(e));
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="modal__conteudo">
        <p className="modal__texto">{mensagem}</p>
        <Alerta>{erro}</Alerta>
      </div>
      <footer className="modal__rodape">
        <button type="button" className="botao botao--secundario" onClick={onFechar} disabled={enviando}>
          Cancelar
        </button>
        <button
          type="button"
          className={`botao ${perigo ? 'botao--perigo-cheio' : 'botao--primario'}`}
          onClick={confirmar}
          disabled={enviando}
        >
          {enviando ? 'Aguarde…' : rotuloConfirmar}
        </button>
      </footer>
    </>
  );
}

export default function ConfirmarModal({ aberto, titulo, mensagem, rotuloConfirmar, perigo = false, onConfirmar, onFechar }) {
  return (
    <Modal aberto={aberto} titulo={titulo} onFechar={onFechar} tamanho="pequeno">
      <Conteudo
        mensagem={mensagem}
        rotuloConfirmar={rotuloConfirmar}
        perigo={perigo}
        onConfirmar={onConfirmar}
        onFechar={onFechar}
      />
    </Modal>
  );
}
