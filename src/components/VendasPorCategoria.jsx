import { Tags } from 'lucide-react';
import { nomeDaCategoria } from '../utils/categorias.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';

// Barras horizontais com o faturamento do mês de cada categoria.
export default function VendasPorCategoria({ linhas, categorias }) {
  const itens = linhas
    .map((linha) => ({
      chave: linha.categoriaId ?? 'sem',
      nome: nomeDaCategoria(linha.categoriaId, categorias) ?? 'Sem categoria',
      quantidade: linha.quantidade,
      faturado: linha.faturado,
    }))
    .sort((a, b) => b.faturado - a.faturado);

  const maior = Math.max(...itens.map((item) => item.faturado), 0);

  return (
    <section className="cartao">
      <header className="cartao__cabecalho">
        <h2>
          <Tags size={16} aria-hidden="true" /> Vendas por categoria <small>este mês</small>
        </h2>
      </header>

      {itens.length === 0 ? (
        <p className="texto-suave lista-vazia">Nenhuma venda neste mês ainda.</p>
      ) : (
        <ul className="barras">
          {itens.map((item) => (
            <li key={item.chave} className="barra">
              <div className="barra__texto">
                <strong>{item.nome}</strong>
                <span className="texto-suave">{formatarInteiro(item.quantidade)} un.</span>
                <strong className="barra__valor">{formatarMoeda(item.faturado)}</strong>
              </div>
              <div className="barra__trilho">
                <span
                  className="barra__preenchimento"
                  style={{ width: `${maior > 0 ? Math.max(3, (item.faturado / maior) * 100) : 0}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
