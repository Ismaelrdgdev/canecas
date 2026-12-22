import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!ativo) return;
      setSessao(data.session);
      setCarregando(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, novaSessao) => setSessao(novaSessao));

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  const entrar = useCallback(async (email, senha) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) throw error;
  }, []);

  const cadastrar = useCallback(async (email, senha) => {
    const { data, error } = await supabase.auth.signUp({ email, password: senha });
    if (error) throw error;
    // Sem sessão = o projeto exige confirmação de e-mail antes do primeiro acesso.
    return { precisaConfirmar: !data.session };
  }, []);

  const resetarSenha = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/login',
    });
    if (error) throw error;
  }, []);

  const sair = useCallback(() => supabase.auth.signOut(), []);

  const valor = useMemo(
    () => ({ usuario: sessao?.user ?? null, carregando, entrar, cadastrar, resetarSenha, sair }),
    [sessao, carregando, entrar, cadastrar, resetarSenha, sair],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth deve ser usado dentro de <AuthProvider>.');
  return contexto;
}
