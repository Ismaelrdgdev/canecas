import { supabase } from '../lib/supabase.js';

const COLUNAS = 'id, nome, descricao, preco, estoque, created_at';

export async function listarProdutos() {
  const { data, error } = await supabase.from('produtos').select(COLUNAS).order('nome');
  if (error) throw error;
  return data;
}

export async function criarProduto({ nome, descricao, preco, estoque }) {
  const { data, error } = await supabase
    .from('produtos')
    .insert({ nome, descricao, preco, estoque })
    .select(COLUNAS)
    .single();
  if (error) throw error;
  return data;
}

export async function atualizarProduto(id, { nome, descricao, preco, estoque }) {
  const { data, error } = await supabase
    .from('produtos')
    .update({ nome, descricao, preco, estoque })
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
