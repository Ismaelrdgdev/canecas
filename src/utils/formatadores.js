const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const dataExtensaFmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const inteiro = new Intl.NumberFormat('pt-BR');

export const formatarMoeda = (valor) => moeda.format(Number(valor) || 0);
export const formatarInteiro = (valor) => inteiro.format(Number(valor) || 0);
export const formatarDataHora = (iso) => dataHora.format(new Date(iso));
export const formatarData = (iso) => dataCurta.format(new Date(iso));
export const dataExtensa = (data = new Date()) => dataExtensaFmt.format(data);

export function diasDesde(iso) {
  const milissegundos = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(milissegundos / 86_400_000));
}

export function tempoDecorrido(iso) {
  const dias = diasDesde(iso);
  if (dias === 0) return 'hoje';
  if (dias === 1) return 'ontem';
  return `há ${dias} dias`;
}

export function saudacao(agora = new Date()) {
  const hora = agora.getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}
