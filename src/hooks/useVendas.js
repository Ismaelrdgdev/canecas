import { useCallback, useEffect, useRef, useState } from 'react';
import { definirPagamento, listarVendas, registrarVenda } from '../services/vendasService.js';
import { mensagemDeErro } from '../lib/erros.js';

// status: 'todas' | 'pendentes' | 'pagas'
export function useVendas(status = 'todas') {
  const [vendas, setVendas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const ultimaRequisicao = useRef(0);

  const recarregar = useCallback(async () => {
    const requisicao = ++ultimaRequisicao.current;
    try {
      setErro(null);
      const dados = await listarVendas({ status });
      if (requisicao === ultimaRequisicao.current) setVendas(dados);
    } catch (e) {
      if (requisicao === ultimaRequisicao.current) setErro(mensagemDeErro(e));
    } finally {
      if (requisicao === ultimaRequisicao.current) setCarregando(false);
    }
  }, [status]);

  useEffect(() => {
    setCarregando(true);
    recarregar();
  }, [recarregar]);

  const registrar = useCallback(
    async (dados) => {
      const venda = await registrarVenda(dados);
      await recarregar();
      return venda;
    },
    [recarregar],
  );

  const alterarPagamento = useCallback(
    async (dados) => {
      const venda = await definirPagamento(dados);
      await recarregar();
      return venda;
    },
    [recarregar],
  );

  return { vendas, carregando, erro, recarregar, registrar, alterarPagamento };
}
