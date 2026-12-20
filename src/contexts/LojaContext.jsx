import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { buscarLoja, enviarLogo, removerLogo, salvarLoja } from '../services/lojaService.js';
import { mensagemDeErro } from '../lib/erros.js';

const LojaContext = createContext(null);

// Perfil da loja do usuário logado (nome, logo, contatos). Fica no contexto
// porque o menu lateral também mostra o nome e o logo.
export function LojaProvider({ children }) {
  const { usuario } = useAuth();
  const usuarioId = usuario?.id ?? null;

  const [loja, setLoja] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!usuarioId) {
      setLoja(null);
      setErro(null);
      setCarregando(false);
      return undefined;
    }

    let ativo = true;
    setCarregando(true);
    setErro(null);
    buscarLoja()
      .then((dados) => ativo && setLoja(dados))
      .catch((e) => ativo && setErro(mensagemDeErro(e)))
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, [usuarioId]);

  // `logo` é um Blob já reduzido (ou null); `apagarLogo` = true remove o logo atual.
  const salvar = useCallback(
    async ({ logo, apagarLogo, ...dados }) => {
      const enviado = logo ? await enviarLogo(usuarioId, logo) : null;
      const caminho = enviado ?? (apagarLogo ? null : loja?.logo_path ?? null);
      try {
        const salva = await salvarLoja(usuarioId, { ...dados, logo_path: caminho });
        if (loja?.logo_path && caminho !== loja.logo_path) await removerLogo(loja.logo_path);
        setLoja(salva);
        return salva;
      } catch (e) {
        await removerLogo(enviado); // não deixa arquivo órfão no Storage
        throw e;
      }
    },
    [usuarioId, loja],
  );

  const valor = useMemo(() => ({ loja, carregando, erro, salvar }), [loja, carregando, erro, salvar]);

  return <LojaContext.Provider value={valor}>{children}</LojaContext.Provider>;
}

export function useLoja() {
  const contexto = useContext(LojaContext);
  if (!contexto) throw new Error('useLoja deve ser usado dentro de <LojaProvider>.');
  return contexto;
}
