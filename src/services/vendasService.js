import { supabase } from '../lib/supabase.js';
import { inicioDoDia, inicioDoMes } from '../utils/datas.js';

const COLUNAS =
  'id, produto_id, produto_nome, quantidade, preco_unitario, total, cliente, pago, pago_em, forma_pagamento, created_at, produtos(imagem_path)';

// status: 'todas' | 'pendentes' | 'pagas'
export async function listarVendas({ status = 'todas', limite = 100 } = {}) {
  let consulta = supabase
    .from('vendas')
    .select(COLUNAS)
    .order('created_at', { ascending: false })
    .limit(limite);

  if (status === 'pendentes') consulta = consulta.eq('pago', false);
  if (status === 'pagas') consulta = consulta.eq('pago', true);

  const { data, error } = await consulta;
  if (error) throw error;
  return data;
}

// A baixa de estoque acontece dentro do banco (função registrar_venda),
// na mesma transação que grava a venda.
export async function registrarVenda({ produtoId, quantidade, cliente, pago, formaPagamento }) {
  const { data, error } = await supabase.rpc('registrar_venda', {
    p_produto_id: produtoId,
    p_quantidade: quantidade,
    p_cliente: cliente || null,
    p_pago: Boolean(pago),
    p_forma_pagamento: pago ? formaPagamento || null : null,
  });
  if (error) throw error;
  return data;
}

export async function definirPagamento({ vendaId, pago, formaPagamento }) {
  const { data, error } = await supabase.rpc('definir_pagamento', {
    p_venda_id: vendaId,
    p_pago: pago,
    p_forma_pagamento: pago ? formaPagamento || null : null,
  });
  if (error) throw error;
  return data;
}

// Totais calculados no banco, valem para todas as vendas (não só as listadas).
export async function buscarResumo() {
  const agora = new Date();
  const { data, error } = await supabase.rpc('resumo_vendas', {
    p_inicio_dia: inicioDoDia(agora).toISOString(),
    p_inicio_mes: inicioDoMes(agora).toISOString(),
  });
  if (error) throw error;

  const linha = Array.isArray(data) ? data[0] : data;
  return {
    vendasHoje: Number(linha?.vendas_hoje ?? 0),
    faturadoHoje: Number(linha?.faturado_hoje ?? 0),
    faturadoMes: Number(linha?.faturado_mes ?? 0),
    recebidoMes: Number(linha?.recebido_mes ?? 0),
    aReceber: Number(linha?.a_receber ?? 0),
    qtdAReceber: Number(linha?.qtd_a_receber ?? 0),
  };
}
