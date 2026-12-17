export const FORMAS_PAGAMENTO = [
  { valor: 'pix', rotulo: 'Pix' },
  { valor: 'dinheiro', rotulo: 'Dinheiro' },
  { valor: 'cartao_credito', rotulo: 'Cartão de crédito' },
  { valor: 'cartao_debito', rotulo: 'Cartão de débito' },
  { valor: 'transferencia', rotulo: 'Transferência' },
  { valor: 'outro', rotulo: 'Outro' },
];

export const FORMA_PADRAO = 'pix';

export const rotuloForma = (valor) =>
  FORMAS_PAGAMENTO.find((forma) => forma.valor === valor)?.rotulo ?? 'Forma não informada';
