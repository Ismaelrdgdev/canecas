// Valor usado nos filtros e agrupamentos para produtos/vendas sem categoria.
export const SEM_CATEGORIA = 'sem';

export const porNomeCategoria = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

export function nomeDaCategoria(id, categorias) {
  if (!id) return null;
  return categorias.find((c) => c.id === id)?.nome ?? null;
}

// Separa os produtos em grupos, um por categoria (em ordem alfabética) e, por
// último, "Sem categoria". Grupos vazios não aparecem.
export function agruparPorCategoria(produtos, categorias) {
  const ids = new Set(categorias.map((c) => c.id));
  const grupos = [...categorias]
    .sort(porNomeCategoria)
    .map((c) => ({ id: c.id, nome: c.nome, itens: produtos.filter((p) => p.categoria_id === c.id) }));

  grupos.push({
    id: SEM_CATEGORIA,
    nome: 'Sem categoria',
    itens: produtos.filter((p) => !p.categoria_id || !ids.has(p.categoria_id)),
  });

  return grupos.filter((g) => g.itens.length > 0);
}
