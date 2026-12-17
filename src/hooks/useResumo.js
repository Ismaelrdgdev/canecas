import { useCallback, useEffect, useState } from 'react';
import { buscarResumo } from '../services/vendasService.js';
import { mensagemDeErro } from '../lib/erros.js';

const RESUMO_VAZIO = {
  vendasHoje: 0,
  faturadoHoje: 0,
  faturadoMes: 0,
  recebidoMes: 0,
  aReceber: 0,
  qtdAReceber: 0,
};

export function useResumo() {
  const [resumo, setResumo] = useState(RESUMO_VAZIO);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    try {
      setErro(null);
      setResumo(await buscarResumo());
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { resumo, carregando, erro, recarregar };
}
