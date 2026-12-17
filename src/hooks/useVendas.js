import { useCallback, useEffect, useState } from 'react';
import { listarVendas, registrarVenda } from '../services/vendasService.js';
import { mensagemDeErro } from '../lib/erros.js';

export function useVendas() {
  const [vendas, setVendas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    try {
      setErro(null);
      setVendas(await listarVendas());
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  const registrar = useCallback(async (dados) => {
    const venda = await registrarVenda(dados);
    setVendas((atual) => [venda, ...atual]);
    return venda;
  }, []);

  return { vendas, carregando, erro, recarregar, registrar };
}
