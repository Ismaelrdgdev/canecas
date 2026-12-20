import { useCallback, useEffect, useState } from 'react';
import { buscarResumoPorCategoria } from '../services/vendasService.js';
import { mensagemDeErro } from '../lib/erros.js';

export function useResumoCategorias() {
  const [linhas, setLinhas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    try {
      setErro(null);
      setLinhas(await buscarResumoPorCategoria());
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { linhas, carregando, erro, recarregar };
}
