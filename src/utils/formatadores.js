const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const inteiro = new Intl.NumberFormat('pt-BR');

export const formatarMoeda = (valor) => moeda.format(Number(valor) || 0);
export const formatarDataHora = (iso) => dataHora.format(new Date(iso));
export const formatarInteiro = (valor) => inteiro.format(Number(valor) || 0);
