import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';

const ESTOQUE_BAIXO = 5;

function SeloEstoque({ quantidade }) {
  if (quantidade === 0) return <span className="selo selo--esgotado">Esgotado</span>;
  if (quantidade <= ESTOQUE_BAIXO) return <span className="selo selo--baixo">{formatarInteiro(quantidade)} · baixo</span>;
  return <span className="selo selo--ok">{formatarInteiro(quantidade)}</span>;
}

export default function ProdutoTabela({ produtos, onEditar, onExcluir }) {
  if (produtos.length === 0) {
    return <p className="vazio">Nenhum produto cadastrado ainda. Cadastre a primeira caneca no formulário acima.</p>;
  }

  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <thead>
          <tr>
            <th>Produto</th>
            <th className="num">Preço</th>
            <th className="num">Estoque</th>
            <th aria-label="Ações" />
          </tr>
        </thead>
        <tbody>
          {produtos.map((produto) => (
            <tr key={produto.id}>
              <td>
                <strong>{produto.nome}</strong>
                {produto.descricao && <div className="texto-suave">{produto.descricao}</div>}
              </td>
              <td className="num">{formatarMoeda(produto.preco)}</td>
              <td className="num"><SeloEstoque quantidade={produto.estoque} /></td>
              <td className="acoes">
                <button type="button" className="botao botao--pequeno" onClick={() => onEditar(produto)}>Editar</button>
                <button type="button" className="botao botao--pequeno botao--perigo" onClick={() => onExcluir(produto)}>Excluir</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
