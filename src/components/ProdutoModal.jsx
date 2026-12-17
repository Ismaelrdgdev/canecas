import { useState } from 'react';
import Modal from './ui/Modal.jsx';
import Alerta from './Alerta.jsx';
import CampoImagem from './CampoImagem.jsx';
import { mensagemDeErro } from '../lib/erros.js';
import { urlDaImagem } from '../services/produtosService.js';
import { prepararImagem, validarImagem } from '../utils/imagem.js';

const numeroOuNaN = (texto) => (texto.trim() === '' ? NaN : Number(texto));

function Formulario({ produto, onSalvar, onFechar }) {
  const editando = Boolean(produto);
  const [campos, setCampos] = useState({
    nome: produto?.nome ?? '',
    descricao: produto?.descricao ?? '',
    preco: produto ? String(produto.preco) : '',
    estoque: produto ? String(produto.estoque) : '',
  });
  const [arquivo, setArquivo] = useState(null);
  const [removerImagem, setRemoverImagem] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  const alterar = (evento) => {
    const { name, value } = evento.target;
    setCampos((atual) => ({ ...atual, [name]: value }));
  };

  const escolherImagem = (escolhido) => {
    const problema = validarImagem(escolhido);
    if (problema) return setErro(problema);
    setErro(null);
    setArquivo(escolhido);
    setRemoverImagem(false);
  };

  const removerEscolha = () => {
    setArquivo(null);
    setRemoverImagem(true);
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
      const imagem = arquivo ? await prepararImagem(arquivo) : null;
      await onSalvar({
        nome,
        descricao: campos.descricao.trim() || null,
        preco,
        estoque,
        imagem,
        remover: removerImagem,
      });
    } catch (e) {
      setErro(mensagemDeErro(e));
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <div className="modal__conteudo formulario">
        <Alerta>{erro}</Alerta>

        <CampoImagem
          urlAtual={urlDaImagem(produto?.imagem_path)}
          arquivo={arquivo}
          remover={removerImagem}
          onEscolher={escolherImagem}
          onRemover={removerEscolha}
        />

        <label className="campo">
          <span className="campo__rotulo">Nome da caneca</span>
          <input name="nome" value={campos.nome} onChange={alterar} placeholder="Ex.: Caneca esmaltada azul" autoFocus required />
        </label>

        <label className="campo">
          <span className="campo__rotulo">Descrição <small>(opcional)</small></span>
          <input name="descricao" value={campos.descricao} onChange={alterar} placeholder="Ex.: 350 ml, cerâmica" />
        </label>

        <div className="grade-campos">
          <label className="campo">
            <span className="campo__rotulo">Preço (R$)</span>
            <input name="preco" type="number" inputMode="decimal" min="0" step="0.01" value={campos.preco} onChange={alterar} placeholder="0,00" required />
          </label>

          <label className="campo">
            <span className="campo__rotulo">{editando ? 'Estoque atual' : 'Estoque inicial'}</span>
            <input name="estoque" type="number" inputMode="numeric" min="0" step="1" value={campos.estoque} onChange={alterar} placeholder="0" required />
          </label>
        </div>
      </div>

      <footer className="modal__rodape">
        <button type="button" className="botao botao--secundario" onClick={onFechar} disabled={enviando}>
          Cancelar
        </button>
        <button type="submit" className="botao botao--primario" disabled={enviando}>
          {enviando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Cadastrar produto'}
        </button>
      </footer>
    </form>
  );
}

export default function ProdutoModal({ aberto, produto, onSalvar, onFechar }) {
  return (
    <Modal
      aberto={aberto}
      titulo={produto ? 'Editar produto' : 'Novo produto'}
      descricao={produto ? 'Altere os dados ou reponha o estoque.' : 'Cadastre uma caneca e informe quanto você tem em estoque.'}
      onFechar={onFechar}
    >
      <Formulario produto={produto} onSalvar={onSalvar} onFechar={onFechar} />
    </Modal>
  );
}
