import { Check, Clock, Undo2, Wallet } from 'lucide-react';
import Miniatura from './Miniatura.jsx';
import Selo from './ui/Selo.jsx';
import {
  formatarData,
  formatarDataHora,
  formatarInteiro,
  formatarMoeda,
  tempoDecorrido,
} from '../utils/formatadores.js';
import { rotuloForma } from '../utils/pagamento.js';

export default function VendaTabela({ vendas, onReceber, onDesfazer }) {
  return (
    <div className="tabela-cartao">
      <div className="tabela-rolagem">
        <table className="tabela">
          <thead>
            <tr>
              <th>Venda</th>
              <th>Cliente</th>
              <th className="num">Qtd.</th>
              <th className="num">Total</th>
              <th>Pagamento</th>
              <th><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {vendas.map((venda) => (
              <tr key={venda.id}>
                <td>
                  <div className="celula-produto">
                    <Miniatura caminho={venda.produtos?.imagem_path} />
                    <div>
                      <strong>{venda.produto_nome}</strong>
                      <span className="texto-suave">{formatarDataHora(venda.created_at)}</span>
                    </div>
                  </div>
                </td>
                <td>{venda.cliente || <span className="texto-suave">Sem nome</span>}</td>
                <td className="num">{formatarInteiro(venda.quantidade)}</td>
                <td className="num">
                  <strong>{formatarMoeda(venda.total)}</strong>
                </td>
                <td>
                  {venda.pago ? (
                    <div className="pagamento">
                      <Selo tom="ok" Icone={Check}>Pago</Selo>
                      <span className="texto-suave">
                        {rotuloForma(venda.forma_pagamento)} · {formatarData(venda.pago_em)}
                      </span>
                    </div>
                  ) : (
                    <div className="pagamento">
                      <Selo tom="aviso" Icone={Clock}>A receber</Selo>
                      <span className="texto-suave">venda {tempoDecorrido(venda.created_at)}</span>
                    </div>
                  )}
                </td>
                <td className="acoes">
                  {venda.pago ? (
                    <button type="button" className="botao botao--fantasma botao--pequeno" onClick={() => onDesfazer(venda)}>
                      <Undo2 size={14} aria-hidden="true" /> Desfazer
                    </button>
                  ) : (
                    <button type="button" className="botao botao--sucesso botao--pequeno" onClick={() => onReceber(venda)}>
                      <Wallet size={14} aria-hidden="true" /> Receber
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
