import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Check, X, TriangleAlert } from 'lucide-react';

const ToastContext = createContext(null);
const DURACAO_MS = 5000;

export function ToastProvider({ children }) {
  const [avisos, setAvisos] = useState([]);
  const proximoId = useRef(0);

  const remover = useCallback((id) => {
    setAvisos((atuais) => atuais.filter((aviso) => aviso.id !== id));
  }, []);

  const mostrar = useCallback(
    (mensagem, tipo) => {
      proximoId.current += 1;
      const id = proximoId.current;
      setAvisos((atuais) => [...atuais, { id, mensagem, tipo }]);
      setTimeout(() => remover(id), DURACAO_MS);
    },
    [remover],
  );

  const valor = useMemo(
    () => ({
      sucesso: (mensagem) => mostrar(mensagem, 'sucesso'),
      erro: (mensagem) => mostrar(mensagem, 'erro'),
    }),
    [mostrar],
  );

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="toasts" aria-live="polite">
        {avisos.map((aviso) => (
          <div key={aviso.id} className={`toast toast--${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
            <span className="toast__icone" aria-hidden="true">
              {aviso.tipo === 'erro' ? <TriangleAlert size={16} /> : <Check size={16} />}
            </span>
            <span className="toast__texto">{aviso.mensagem}</span>
            <button type="button" className="toast__fechar" onClick={() => remover(aviso.id)} aria-label="Fechar aviso">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error('useToast deve ser usado dentro de <ToastProvider>.');
  return contexto;
}
