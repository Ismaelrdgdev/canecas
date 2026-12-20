import { supabase } from '../lib/supabase.js';

const COLUNAS = 'id, nome, created_at';

export async function listarCategorias() {
  const { data, error } = await supabase.from('categorias').select(COLUNAS).order('nome');
  if (error) throw error;
  return data;
}

export async function criarCategoria(nome) {
  const { data, error } = await supabase.from('categorias').insert({ nome }).select(COLUNAS).single();
  if (error) throw error;
  return data;
}

export async function renomearCategoria(id, nome) {
  const { data, error } = await supabase
    .from('categorias')
    .update({ nome })
    .eq('id', id)
    .select(COLUNAS)
    .single();
  if (error) throw error;
  return data;
}

// Produtos e vendas da categoria excluída ficam "sem categoria"; nada é apagado.
export async function excluirCategoria(id) {
  const { error } = await supabase.from('categorias').delete().eq('id', id);
  if (error) throw error;
}
