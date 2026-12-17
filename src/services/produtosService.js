import { supabase } from '../lib/supabase.js';
import { gerarId } from '../utils/geral.js';

const BUCKET = 'produtos';
const COLUNAS = 'id, nome, descricao, preco, estoque, imagem_path, created_at';

export async function listarProdutos() {
  const { data, error } = await supabase.from('produtos').select(COLUNAS).order('nome');
  if (error) throw error;
  return data;
}

export async function criarProduto({ nome, descricao, preco, estoque, imagem_path }) {
  const { data, error } = await supabase
    .from('produtos')
    .insert({ nome, descricao, preco, estoque, imagem_path })
    .select(COLUNAS)
    .single();
  if (error) throw error;
  return data;
}

export async function atualizarProduto(id, { nome, descricao, preco, estoque, imagem_path }) {
  const { data, error } = await supabase
    .from('produtos')
    .update({ nome, descricao, preco, estoque, imagem_path })
    .eq('id', id)
    .select(COLUNAS)
    .single();
  if (error) throw error;
  return data;
}

export async function excluirProduto(id) {
  const { error } = await supabase.from('produtos').delete().eq('id', id);
  if (error) throw error;
}

// ---------- Imagens (Supabase Storage) ----------

export function urlDaImagem(caminho) {
  if (!caminho) return null;
  return supabase.storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl;
}

// Cada usuário grava só na própria pasta: <id-do-usuario>/<arquivo>.jpg
export async function enviarImagem(usuarioId, blob) {
  const caminho = `${usuarioId}/${gerarId()}.jpg`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(caminho, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;
  return caminho;
}

// Limpeza "no melhor esforço": se falhar, o produto continua funcionando.
export async function removerImagem(caminho) {
  if (!caminho) return;
  try {
    await supabase.storage.from(BUCKET).remove([caminho]);
  } catch {
    /* ignora */
  }
}
