import { useState } from 'react';
import { Check, Pencil, Plus, Tags, Trash2, X } from 'lucide-react';
import Modal from './ui/Modal.jsx';
import Alerta from './Alerta.jsx';
import { mensagemDeErro } from '../lib/erros.js';
import { formatarInteiro } from '../utils/formatadores.js';
import { pluralizar } from '../utils/geral.js';

function Conteudo({ categorias, contagem, onCriar, onRenomear, onExcluir, onFechar }) {
  const [novo, setNovo] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [nomeEdicao, setNomeEdicao] = useState('');
  const [excluindoId, setExcluindoId] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState(null);

  // Roda uma ação mostrando o erro (se houver); devolve true quando deu certo.
  async function executar(acao) {
    setErro(null);
    setOcupado(true);
    try {
      await acao();
      return true;
    } catch (e) {
      setErro(mensagemDeErro(e));
      return false;
    } finally {
      setOcupado(false);
    }
  }

  async function criar(evento) {
    evento.preventDefault();
    const nome = novo.trim();
    if (!nome) return setErro('Informe o nome da categoria.');
    if (await executar(() => onCriar(nome))) setNovo('');
  }

  async function salvarEdicao(evento) {
    evento.preventDefault();
    const nome = nomeEdicao.trim();
    if (!nome) return setErro('Informe o nome da categoria.');
    if (await executar(() => onRenomear(editandoId, nome))) setEditandoId(null);
  }

  async function confirmarExclusao(id) {
    if (await executar(() => onExcluir(id))) setExcluindoId(null);
  }

  return (
    <>
      <div className="modal__conteudo formulario">
        <form className="categoria-nova" onSubmit={criar}>
          <input
            value={novo}
            onChange={(e) => setNovo(e.target.value)}
            placeholder="Nova categoria. Ex.: Canecas, Azulejos, Blusas"
            maxLength={40}
            aria-label="Nome da nova categoria"
            autoFocus
          />
          <button type="submit" className="botao botao--primario" disabled={ocupado}>
            <Plus size={16} aria-hidden="true" /> Adicionar
          </button>
        </form>

        <Alerta>{erro}</Alerta>

        {categorias.length === 0 ? (
          <p className="campo__ajuda">
            Você ainda não tem categorias. Crie a primeira acima. Depois é só escolher a categoria ao cadastrar cada produto.
          </p>
        ) : (
          <ul className="categorias-lista">
            {categorias.map((categoria) => {
              const quantidade = contagem[categoria.id] ?? 0;

              if (editandoId === categoria.id) {
                return (
                  <li key={categoria.id} className="categoria-linha">
                    <form className="categoria-linha__edicao" onSubmit={salvarEdicao}>
                      <input
                        value={nomeEdicao}
                        onChange={(e) => setNomeEdicao(e.target.value)}
                        maxLength={40}
                        aria-label={`Novo nome para ${categoria.nome}`}
                        autoFocus
                      />
                      <button type="submit" className="botao-icone botao-icone--borda" aria-label="Salvar nome" disabled={ocupado}>
                        <Check size={16} />
                      </button>
                      <button type="button" className="botao-icone" aria-label="Cancelar" onClick={() => setEditandoId(null)}>
                        <X size={16} />
                      </button>
                    </form>
                  </li>
                );
              }

              if (excluindoId === categoria.id) {
                return (
                  <li key={categoria.id} className="categoria-linha categoria-linha--confirmar">
                    <p>
                      Excluir <strong>{categoria.nome}</strong>?{' '}
                      {quantidade > 0
                        ? `Os ${formatarInteiro(quantidade)} ${pluralizar(quantidade, 'produto', 'produtos')} ficam sem categoria.`
                        : 'Nenhum produto será afetado.'}
                    </p>
                    <div className="categoria-linha__botoes">
                      <button type="button" className="botao botao--secundario botao--pequeno" onClick={() => setExcluindoId(null)} disabled={ocupado}>
                        Cancelar
                      </button>
                      <button type="button" className="botao botao--perigo-cheio botao--pequeno" onClick={() => confirmarExclusao(categoria.id)} disabled={ocupado}>
                        Excluir
                      </button>
                    </div>
                  </li>
                );
              }

              return (
                <li key={categoria.id} className="categoria-linha">
                  <span className="categoria-linha__icone" aria-hidden="true"><Tags size={15} /></span>
                  <div className="categoria-linha__texto">
                    <strong>{categoria.nome}</strong>
                    <span className="texto-suave">
                      {formatarInteiro(quantidade)} {pluralizar(quantidade, 'produto', 'produtos')}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="botao-icone"
                    aria-label={`Renomear ${categoria.nome}`}
                    title="Renomear"
                    onClick={() => {
                      setErro(null);
                      setExcluindoId(null);
                      setEditandoId(categoria.id);
                      setNomeEdicao(categoria.nome);
                    }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="botao-icone botao-icone--perigo"
                    aria-label={`Excluir ${categoria.nome}`}
                    title="Excluir"
                    onClick={() => {
                      setErro(null);
                      setEditandoId(null);
                      setExcluindoId(categoria.id);
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <footer className="modal__rodape">
        <button type="button" className="botao botao--secundario" onClick={onFechar}>
          Concluir
        </button>
      </footer>
    </>
  );
}

export default function CategoriasModal({ aberto, categorias, produtos, onCriar, onRenomear, onExcluir, onFechar }) {
  const contagem = {};
  produtos.forEach((p) => {
    if (p.categoria_id) contagem[p.categoria_id] = (contagem[p.categoria_id] ?? 0) + 1;
  });

  return (
    <Modal
      aberto={aberto}
      titulo="Categorias"
      descricao="Organize seus produtos por tipo: canecas, azulejos, blusas e o que mais você vender."
      onFechar={onFechar}
    >
      <Conteudo
        categorias={categorias}
        contagem={contagem}
        onCriar={onCriar}
        onRenomear={onRenomear}
        onExcluir={onExcluir}
        onFechar={onFechar}
      />
    </Modal>
  );
}
