import { supabase } from '../lib/supabase.js';

const COLUNAS = 'id, produto_id, produto_nome, quantidade, preco_unitario, total, cliente, created_at';

export async function listarVendas(limite = 100) {
  const { data, error } = await supabase
    .from('vendas')
    .select(COLUNAS)
    .order('created_at', { ascending: false })
    .limit(limite);
  if (error) throw error;
  return data;
}

// A baixa de estoque acontece dentro do banco (função registrar_venda),
// na mesma transação que grava a venda.
export async function registrarVenda({ produtoId, quantidade, cliente }) {
  const { data, error } = await supabase.rpc('registrar_venda', {
    p_produto_id: produtoId,
    p_quantidade: quantidade,
    p_cliente: cliente || null,
  });
  if (error) throw error;
  return data;
}
