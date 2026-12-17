import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

// Usa o <dialog> nativo: já traz foco preso no modal, fechamento com Esc e fundo escurecido.
// O conteúdo só é montado enquanto o modal está aberto, então os formulários
// sempre começam "limpos" a cada abertura.
export default function Modal({ aberto, titulo, descricao, onFechar, tamanho = 'medio', children }) {
  const dialogoRef = useRef(null);

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  return (
    <dialog
      ref={dialogoRef}
      className={`modal modal--${tamanho}`}
      onClose={onFechar}
      onClick={(evento) => {
        if (evento.target === dialogoRef.current) onFechar();
      }}
      aria-labelledby="modal-titulo"
    >
      {aberto && (
        <div className="modal__corpo">
          <header className="modal__cabecalho">
            <div>
              <h2 id="modal-titulo">{titulo}</h2>
              {descricao && <p className="texto-suave">{descricao}</p>}
            </div>
            <button type="button" className="botao-icone" onClick={onFechar} aria-label="Fechar">
              <X size={18} />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
