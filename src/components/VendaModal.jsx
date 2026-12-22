import { useMemo, useState } from 'react';
import { Minus, Phone, Plus } from 'lucide-react';
import Modal from './ui/Modal.jsx';
import Alerta from './Alerta.jsx';
import { SeletorForma, SeletorPago } from './CamposPagamento.jsx';
import { mensagemDeErro } from '../lib/erros.js';
import { agruparPorCategoria } from '../utils/categorias.js';
import { formatarInteiro, formatarMoeda } from '../utils/formatadores.js';
import { FORMA_PADRAO, rotuloForma } from '../utils/pagamento.js';
import { useLoja } from '../contexts/LojaContext.jsx';

const PRODUTO_EXCLUIDO = '__excluido__';

// Serve para registrar uma venda nova e também para editar uma existente (`venda`).
function Formulario({ produtos, categorias, venda, produtoInicialId, onSalvar, onFechar }) {
  const editando = Boolean(venda);
  const produtoDaVenda = venda?.produto_id ?? null;
  const { loja } = useLoja();

  const [produtoId, setProdutoId] = useState(
    editando ? produtoDaVenda ?? PRODUTO_EXCLUIDO : produtoInicialId ?? '',
  );
  const [quantidade, setQuantidade] = useState(editando ? String(venda.quantidade) : '1');
  const [preco, setPreco] = useState(editando ? String(venda.preco_unitario) : '');
  const [cliente, setCliente] = useState(venda?.cliente ?? '');
  const [telefone, setTelefone] = useState(venda?.telefone ?? '');
  const [pago, setPago] = useState(editando ? venda.pago : true);
  const [forma, setForma] = useState(venda?.forma_pagamento ?? FORMA_PADRAO);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [vendaConcluida, setVendaConcluida] = useState(null);

  // Gera a mensagem do WhatsApp com os dados da venda.
  const mensagemWhatsApp = (vendaRef) => {
    const nome = (vendaRef.cliente || cliente.trim()) || 'cliente';
    const formaNome = rotuloForma(vendaRef.forma_pagamento || forma);
    const texto =
      `Olá, ${nome}! Sua compra foi registrada:\n` +
      `• Produto: ${vendaRef.produto_nome || (produto?.nome ?? '')}\n` +
      `• Quantidade: ${vendaRef.quantidade || qtd}\n` +
      `• Total: ${formatarMoeda(vendaRef.total || total)}\n` +
      `• Forma de pagamento: ${formaNome}\n` +
      ((vendaRef.forma_pagamento || forma) === 'pix' && loja?.chave_pix ? `• Chave Pix: ${loja.chave_pix}\n` : '') +
      `Por favor, efetue o pagamento selecionado. Obrigado!`;
    return texto;
  };

  // Abre o WhatsApp com a mensagem pronta para enviar ao cliente.
  function abrirWhatsApp(vendaRef) {
    const tel = (vendaRef.telefone || telefone).replace(/\D/g, '');
    if (!tel) return setErro('Informe o telefone do cliente para enviar pelo WhatsApp.');
    const url = `https://wa.me/${tel}?text=${encodeURIComponent(mensagemWhatsApp(vendaRef))}`;
    window.open(url, '_blank');
  }

  // Ao editar, as unidades da própria venda contam como disponíveis para o produto dela.
  const estoqueEfetivo = (p) => p.estoque + (editando && p.id === produtoDaVenda ? venda.quantidade : 0);

  const disponiveis = useMemo(
    () => produtos.filter((p) => p.estoque + (venda && p.id === venda.produto_id ? venda.quantidade : 0) > 0),
    [produtos, venda],
  );
  const grupos = useMemo(
    () => (categorias.length > 0 ? agruparPorCategoria(disponiveis, categorias) : []),
    [disponiveis, categorias],
  );

  const produto = disponiveis.find((p) => p.id === produtoId) ?? null;
  const excluido = editando && produtoDaVenda === null && produtoId === PRODUTO_EXCLUIDO;

  const qtd = Number(quantidade);
  const qtdValida = Number.isInteger(qtd) && qtd >= 1;
  const precoUnitario = editando ? Number(preco) : produto?.preco;
  const total =
    (produto || excluido) && qtdValida && Number.isFinite(precoUnitario) ? precoUnitario * qtd : 0;

  const trocarProduto = (id) => {
    setProdutoId(id);
    if (!editando) return;
    // Mantém o preço da venda se o produto não mudou; senão, sugere o preço do produto novo.
    if (id === produtoDaVenda || id === PRODUTO_EXCLUIDO) setPreco(String(venda.preco_unitario));
    else {
      const novo = produtos.find((p) => p.id === id);
      if (novo) setPreco(String(novo.preco));
    }
  };

  const ajustarQuantidade = (delta) => {
    const maximo = produto ? estoqueEfetivo(produto) : 999;
    const atual = Number.isInteger(qtd) ? qtd : 1;
    setQuantidade(String(Math.min(maximo, Math.max(1, atual + delta))));
  };

  async function enviar(evento) {
    evento.preventDefault();

    if (!produto && !excluido) return setErro('Escolha o produto vendido.');
    if (!qtdValida) return setErro('A quantidade deve ser um número inteiro maior que zero.');
    if (produto && qtd > estoqueEfetivo(produto)) {
      return setErro(`Só há ${formatarInteiro(estoqueEfetivo(produto))} em estoque desse produto.`);
    }
    if (editando && (preco.trim() === '' || !Number.isFinite(Number(preco)) || Number(preco) < 0)) {
      return setErro('Informe um preço válido.');
    }

    setErro(null);
    setEnviando(true);
    try {
      const comum = {
        quantidade: qtd,
        cliente: cliente.trim(),
        telefone: telefone.trim(),
        pago,
        formaPagamento: forma,
      };
      const resultado = await onSalvar(
        editando
          ? { ...comum, vendaId: venda.id, produtoId: excluido ? null : produto.id, precoUnitario: Number(preco) }
          : { ...comum, produtoId: produto.id },
      );
      if (!editando && resultado) {
        setVendaConcluida(resultado);
      }
    } catch (e) {
      setErro(mensagemDeErro(e));
      setEnviando(false);
    }
  }

  if (!editando && disponiveis.length === 0 && !vendaConcluida) {
    return (
      <>
        <div className="modal__conteudo">
          <p className="modal__texto">
            Nenhum produto com estoque disponível. Cadastre um produto ou reponha o estoque para vender.
          </p>
        </div>
        <footer className="modal__rodape">
          <button type="button" className="botao botao--secundario" onClick={onFechar}>Fechar</button>
        </footer>
      </>
    );
  }

  // Tela de confirmação após registrar a venda, com opção de enviar o comprovante pelo WhatsApp
  if (vendaConcluida) {
    const v = vendaConcluida;
    const tel = (v.telefone || '').replace(/\D/g, '');
    return (
      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <div className="modal__conteudo formulario">
          <Alerta>{erro}</Alerta>

          <div className="resumo-venda">
            <div>
              <strong>{v.cliente || 'Cliente sem nome'}</strong>
              <span className="texto-suave">
                {formatarInteiro(v.quantidade)}× {v.produto_nome} · venda registrada
              </span>
            </div>
            <strong className="resumo-venda__valor">{formatarMoeda(v.total)}</strong>
          </div>

          <div className="campo__ajuda">
            A venda foi registrada com sucesso. O estoque foi descontado automaticamente.
          </div>

          {tel ? (
            <button
              type="button"
              className="botao botao--primario botao--cheio"
              onClick={() => abrirWhatsApp(v)}
              disabled={enviando}
            >
              <Phone size={16} aria-hidden="true" /> Enviar cobrança pelo WhatsApp
            </button>
          ) : (
            <>
              <p className="campo__ajuda">
                Informe o telefone do cliente para enviar a cobrança pelo WhatsApp.
              </p>
              <input
                type="tel"
                inputMode="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="botao--primario botao--cheio"
              />
            </>
          )}
        </div>

        <footer className="modal__rodape modal__rodape--entre">
          <button type="button" className="botao botao--secundario" onClick={onFechar} disabled={enviando}>
            Concluir
          </button>
        </footer>
      </form>
    );
  }

  const opcao = (p) => (
    <option key={p.id} value={p.id}>
      {p.nome} · {formatarMoeda(p.preco)} · {formatarInteiro(estoqueEfetivo(p))} em estoque
    </option>
  );

  return (
    <form onSubmit={enviar} noValidate>
      <div className="modal__conteudo formulario">
        <Alerta>{erro}</Alerta>

        <label className="campo">
          <span className="campo__rotulo">Produto</span>
          <select
            value={produto?.id ?? (excluido ? PRODUTO_EXCLUIDO : '')}
            onChange={(e) => trocarProduto(e.target.value)}
            autoFocus
            required
          >
            {!editando && <option value="">Selecione…</option>}
            {editando && produtoDaVenda === null && (
              <option value={PRODUTO_EXCLUIDO}>{venda.produto_nome} (produto excluído)</option>
            )}
            {grupos.length > 0
              ? grupos.map((grupo) => (
                  <optgroup key={grupo.id} label={grupo.nome}>
                    {grupo.itens.map(opcao)}
                  </optgroup>
                ))
              : disponiveis.map(opcao)}
          </select>
        </label>

        <div className="grade-campos">
          <div className="campo">
            <span className="campo__rotulo" id="rotulo-quantidade">Quantidade</span>
            <div className="passo-quantidade" role="group" aria-labelledby="rotulo-quantidade">
              <button type="button" onClick={() => ajustarQuantidade(-1)} aria-label="Diminuir quantidade">
                <Minus size={16} />
              </button>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max={produto ? estoqueEfetivo(produto) : undefined}
                step="1"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
                aria-labelledby="rotulo-quantidade"
              />
              <button type="button" onClick={() => ajustarQuantidade(1)} aria-label="Aumentar quantidade">
                <Plus size={16} />
              </button>
            </div>
          </div>

          {editando ? (
            <label className="campo">
              <span className="campo__rotulo">Preço unitário (R$)</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                aria-label="Preço unitário"
              />
            </label>
          ) : (
            <>
              <label className="campo">
                <span className="campo__rotulo">Cliente <small>(opcional)</small></span>
                <input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Nome do cliente" />
              </label>
              <label className="campo">
                <span className="campo__rotulo">Telefone <small>(opcional)</small></span>
                <input
                  type="tel"
                  inputMode="tel"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(11) 99999-9999"
                />
              </label>
            </>
          )}
        </div>

        {editando && (
          <>
            <label className="campo">
              <span className="campo__rotulo">Cliente <small>(opcional)</small></span>
              <input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Nome do cliente" />
            </label>
            <label className="campo">
              <span className="campo__rotulo">Telefone <small>(opcional)</small></span>
              <input
                type="tel"
                inputMode="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(11) 99999-9999"
              />
            </label>
          </>
        )}

        <SeletorPago pago={pago} onChange={setPago} />
        {pago && <SeletorForma valor={forma} onChange={setForma} />}
        {!pago && (
          <p className="campo__ajuda">
            A venda fica em <strong>A receber</strong>. Quando o cliente pagar, é só marcar como paga na lista de vendas.
          </p>
        )}

        {editando && !excluido && (
          <p className="campo__ajuda">
            O estoque é ajustado automaticamente: se você mudar a quantidade ou o produto, a diferença sai
            ou volta para o estoque.
          </p>
        )}
      </div>

      <footer className="modal__rodape modal__rodape--entre">
        <p className="total">
          Total <strong>{formatarMoeda(total)}</strong>
        </p>
        <div className="modal__botoes">
          <button type="button" className="botao botao--secundario" onClick={onFechar} disabled={enviando}>
            Cancelar
          </button>
          <button
            type="button"
            className="botao botao--secundario"
            onClick={abrirWhatsApp}
            disabled={enviando || !produto}
          >
            <Phone size={16} aria-hidden="true" /> WhatsApp
          </button>
          <button type="submit" className="botao botao--primario" disabled={enviando || (!produto && !excluido)}>
            {enviando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Registrar venda'}
          </button>
        </div>
      </footer>
    </form>
  );
}

export default function VendaModal({
  aberto,
  produtos,
  categorias = [],
  venda = null,
  produtoInicialId,
  onSalvar,
  onFechar,
}) {
  return (
    <Modal
      aberto={aberto}
      titulo={venda ? 'Editar venda' : 'Nova venda'}
      descricao={venda ? 'Corrija os dados da venda.' : 'O estoque é descontado automaticamente.'}
      onFechar={onFechar}
    >
      <Formulario
        produtos={produtos}
        categorias={categorias}
        venda={venda}
        produtoInicialId={produtoInicialId}
        onSalvar={onSalvar}
        onFechar={onFechar}
      />
    </Modal>
  );
}
