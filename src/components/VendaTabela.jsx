import { formatarDataHora, formatarInteiro, formatarMoeda } from '../utils/formatadores.js';

export default function VendaTabela({ vendas }) {
  if (vendas.length === 0) {
    return <p className="vazio">Nenhuma venda registrada ainda.</p>;
  }

  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <thead>
          <tr>
            <th>Data</th>
            <th>Produto</th>
            <th>Cliente</th>
            <th className="num">Qtd.</th>
            <th className="num">Unitário</th>
            <th className="num">Total</th>
          </tr>
        </thead>
        <tbody>
          {vendas.map((venda) => (
            <tr key={venda.id}>
              <td className="nao-quebra">{formatarDataHora(venda.created_at)}</td>
              <td><strong>{venda.produto_nome}</strong></td>
              <td>{venda.cliente || <span className="texto-suave">—</span>}</td>
              <td className="num">{formatarInteiro(venda.quantidade)}</td>
              <td className="num">{formatarMoeda(venda.preco_unitario)}</td>
              <td className="num"><strong>{formatarMoeda(venda.total)}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
