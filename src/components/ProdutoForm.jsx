import { useState } from 'react';
import Alerta from './Alerta.jsx';
import { mensagemDeErro } from '../lib/erros.js';

const VAZIO = { nome: '', descricao: '', preco: '', estoque: '' };

function paraFormulario(produto) {
  if (!produto) return VAZIO;
  return {
    nome: produto.nome,
    descricao: produto.descricao ?? '',
    preco: String(produto.preco),
    estoque: String(produto.estoque),
  };
}

const numeroOuNaN = (texto) => (texto.trim() === '' ? NaN : Number(texto));

export default function ProdutoForm({ produto, onSubmit, onCancelar }) {
  const [campos, setCampos] = useState(() => paraFormulario(produto));
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const editando = Boolean(produto);

  const alterar = (evento) => {
    const { name, value } = evento.target;
    setCampos((atual) => ({ ...atual, [name]: value }));
  };

  async function enviar(evento) {
    evento.preventDefault();

    const nome = campos.nome.trim();
    const preco = numeroOuNaN(campos.preco);
    const estoque = numeroOuNaN(campos.estoque);

    if (!nome) return setErro('Informe o nome do produto.');
    if (!Number.isFinite(preco) || preco < 0) return setErro('Informe um preço válido.');
    if (!Number.isInteger(estoque) || estoque < 0) {
      return setErro('O estoque deve ser um número inteiro, zero ou maior.');
    }

    setErro(null);
    setEnviando(true);
    try {
      await onSubmit({ nome, descricao: campos.descricao.trim() || null, preco, estoque });
      if (!editando) setCampos(VAZIO);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="cartao formulario" onSubmit={enviar} noValidate>
      <h2 className="cartao__titulo">{editando ? 'Editar produto' : 'Novo produto'}</h2>

      <Alerta tipo="erro">{erro}</Alerta>

      <div className="formulario__grade">
        <label className="campo campo--largo">
          <span>Nome da caneca</span>
          <input name="nome" value={campos.nome} onChange={alterar} placeholder="Ex.: Caneca esmaltada azul" required />
        </label>

        <label className="campo campo--largo">
          <span>Descrição <small>(opcional)</small></span>
          <input name="descricao" value={campos.descricao} onChange={alterar} placeholder="Ex.: 350 ml, cerâmica" />
        </label>

        <label className="campo">
          <span>Preço (R$)</span>
          <input name="preco" type="number" inputMode="decimal" min="0" step="0.01" value={campos.preco} onChange={alterar} placeholder="0,00" required />
        </label>

        <label className="campo">
          <span>{editando ? 'Estoque atual' : 'Estoque inicial'}</span>
          <input name="estoque" type="number" inputMode="numeric" min="0" step="1" value={campos.estoque} onChange={alterar} placeholder="0" required />
        </label>
      </div>

      <div className="formulario__acoes">
        <button type="submit" className="botao botao--primario" disabled={enviando}>
          {enviando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Cadastrar produto'}
        </button>
        {editando && (
          <button type="button" className="botao botao--fantasma" onClick={onCancelar} disabled={enviando}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
