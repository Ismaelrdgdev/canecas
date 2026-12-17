import { useCallback, useEffect, useState } from 'react';
import {
  atualizarProduto,
  criarProduto,
  excluirProduto,
  listarProdutos,
} from '../services/produtosService.js';
import { mensagemDeErro } from '../lib/erros.js';

const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

export function useProdutos() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    try {
      setErro(null);
      setProdutos(await listarProdutos());
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  const criar = useCallback(async (dados) => {
    const novo = await criarProduto(dados);
    setProdutos((atual) => [...atual, novo].sort(porNome));
    return novo;
  }, []);

  const atualizar = useCallback(async (id, dados) => {
    const atualizado = await atualizarProduto(id, dados);
    setProdutos((atual) => atual.map((p) => (p.id === id ? atualizado : p)).sort(porNome));
    return atualizado;
  }, []);

  const excluir = useCallback(async (id) => {
    await excluirProduto(id);
    setProdutos((atual) => atual.filter((p) => p.id !== id));
  }, []);

  return { produtos, carregando, erro, recarregar, criar, atualizar, excluir };
}
