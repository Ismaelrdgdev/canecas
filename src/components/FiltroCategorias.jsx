import { SEM_CATEGORIA } from '../utils/categorias.js';

// Chips de categoria com a quantidade de produtos de cada uma.
export default function FiltroCategorias({ categorias, produtos, valor, onChange }) {
  const ids = new Set(categorias.map((c) => c.id));
  const semCategoria = produtos.filter((p) => !p.categoria_id || !ids.has(p.categoria_id)).length;

  const itens = [
    { valor: 'todas', rotulo: 'Todas', total: produtos.length },
    ...categorias.map((c) => ({
      valor: c.id,
      rotulo: c.nome,
      total: produtos.filter((p) => p.categoria_id === c.id).length,
    })),
  ];
  if (semCategoria > 0) itens.push({ valor: SEM_CATEGORIA, rotulo: 'Sem categoria', total: semCategoria });

  return (
    <div className="chips" role="group" aria-label="Filtrar por categoria">
      {itens.map((item) => (
        <button
          key={item.valor}
          type="button"
          className={`chip ${valor === item.valor ? 'chip--ativo' : ''}`}
          aria-pressed={valor === item.valor}
          onClick={() => onChange(item.valor)}
        >
          {item.rotulo}
          <span className="chip__total">{item.total}</span>
        </button>
      ))}
    </div>
  );
}
