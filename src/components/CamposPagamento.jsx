import { FORMAS_PAGAMENTO } from '../utils/pagamento.js';

// Seletor "Pago agora / A receber" + forma de pagamento, usado ao vender.
export function SeletorPago({ pago, onChange }) {
  return (
    <div className="campo">
      <span className="campo__rotulo" id="rotulo-pagamento">Pagamento</span>
      <div className="segmentado" role="group" aria-labelledby="rotulo-pagamento">
        <button
          type="button"
          className={`segmentado__opcao ${pago ? 'segmentado__opcao--ativa' : ''}`}
          onClick={() => onChange(true)}
          aria-pressed={pago}
        >
          Pago agora
        </button>
        <button
          type="button"
          className={`segmentado__opcao ${!pago ? 'segmentado__opcao--ativa' : ''}`}
          onClick={() => onChange(false)}
          aria-pressed={!pago}
        >
          A receber
        </button>
      </div>
    </div>
  );
}

export function SeletorForma({ valor, onChange, rotulo = 'Forma de pagamento' }) {
  return (
    <label className="campo">
      <span className="campo__rotulo">{rotulo}</span>
      <select value={valor} onChange={(e) => onChange(e.target.value)}>
        {FORMAS_PAGAMENTO.map((forma) => (
          <option key={forma.valor} value={forma.valor}>
            {forma.rotulo}
          </option>
        ))}
      </select>
    </label>
  );
}
