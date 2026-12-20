import { useCallback, useEffect, useState } from 'react';
import {
  criarCategoria,
  excluirCategoria,
  listarCategorias,
  renomearCategoria,
} from '../services/categoriasService.js';
import { mensagemDeErro } from '../lib/erros.js';
import { porNomeCategoria } from '../utils/categorias.js';

export function useCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    try {
      setErro(null);
      setCategorias(await listarCategorias());
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  const criar = useCallback(async (nome) => {
    const nova = await criarCategoria(nome);
    setCategorias((atual) => [...atual, nova].sort(porNomeCategoria));
    return nova;
  }, []);

  const renomear = useCallback(async (id, nome) => {
    const atualizada = await renomearCategoria(id, nome);
    setCategorias((atual) => atual.map((c) => (c.id === id ? atualizada : c)).sort(porNomeCategoria));
    return atualizada;
  }, []);

  const excluir = useCallback(async (id) => {
    await excluirCategoria(id);
    setCategorias((atual) => atual.filter((c) => c.id !== id));
  }, []);

  return { categorias, carregando, erro, recarregar, criar, renomear, excluir };
}
