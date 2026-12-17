import { Coffee, Pencil, ShoppingBag, Trash2 } from 'lucide-react';
import SeloEstoque from './SeloEstoque.jsx';
import { urlDaImagem } from '../services/produtosService.js';
import { formatarMoeda } from '../utils/formatadores.js';

export default function ProdutoCard({ produto, onEditar, onExcluir, onVender }) {
  const url = urlDaImagem(produto.imagem_path);
  const esgotado = produto.estoque === 0;

  return (
    <article className="produto">
      <div className="produto__imagem">
        {url ? (
          <img src={url} alt={`Foto de ${produto.nome}`} loading="lazy" />
        ) : (
          <span className="produto__placeholder" aria-hidden="true">
            <Coffee size={40} strokeWidth={1.6} />
          </span>
        )}
      </div>

      <div className="produto__corpo">
        <div>
          <h3 className="produto__nome">{produto.nome}</h3>
          {produto.descricao && <p className="produto__descricao">{produto.descricao}</p>}
        </div>

        <div className="produto__linha">
          <strong className="produto__preco">{formatarMoeda(produto.preco)}</strong>
          <SeloEstoque quantidade={produto.estoque} />
        </div>

        <div className="produto__acoes">
          <button
            type="button"
            className="botao botao--primario botao--pequeno"
            onClick={() => onVender(produto)}
            disabled={esgotado}
            title={esgotado ? 'Produto esgotado' : undefined}
          >
            <ShoppingBag size={14} aria-hidden="true" /> Vender
          </button>
          <button
            type="button"
            className="botao-icone botao-icone--borda"
            onClick={() => onEditar(produto)}
            aria-label={`Editar ${produto.nome}`}
            title="Editar"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            className="botao-icone botao-icone--perigo"
            onClick={() => onExcluir(produto)}
            aria-label={`Excluir ${produto.nome}`}
            title="Excluir"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
