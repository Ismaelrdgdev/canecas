import { useCallback, useEffect, useState } from 'react';
import {
  atualizarProduto,
  criarProduto,
  enviarImagem,
  excluirProduto,
  listarProdutos,
  removerImagem,
} from '../services/produtosService.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { mensagemDeErro } from '../lib/erros.js';

const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

export function useProdutos() {
  const { usuario } = useAuth();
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

  // `imagem` é um Blob já reduzido (ou null quando não há foto nova).
  const criar = useCallback(
    async ({ imagem, ...dados }) => {
      const caminho = imagem ? await enviarImagem(usuario.id, imagem) : null;
      try {
        const novo = await criarProduto({ ...dados, imagem_path: caminho });
        setProdutos((atual) => [...atual, novo].sort(porNome));
        return novo;
      } catch (e) {
        await removerImagem(caminho); // não deixa arquivo órfão no Storage
        throw e;
      }
    },
    [usuario.id],
  );

  // `remover` = true apaga a foto atual sem colocar outra.
  const atualizar = useCallback(
    async (produto, { imagem, remover, ...dados }) => {
      const enviada = imagem ? await enviarImagem(usuario.id, imagem) : null;
      const caminho = enviada ?? (remover ? null : produto.imagem_path);
      try {
        const atualizado = await atualizarProduto(produto.id, { ...dados, imagem_path: caminho });
        if (caminho !== produto.imagem_path) await removerImagem(produto.imagem_path);
        setProdutos((atual) => atual.map((p) => (p.id === produto.id ? atualizado : p)).sort(porNome));
        return atualizado;
      } catch (e) {
        await removerImagem(enviada);
        throw e;
      }
    },
    [usuario.id],
  );

  const excluir = useCallback(async (produto) => {
    await excluirProduto(produto.id);
    await removerImagem(produto.imagem_path);
    setProdutos((atual) => atual.filter((p) => p.id !== produto.id));
  }, []);

  return { produtos, carregando, erro, recarregar, criar, atualizar, excluir };
}
