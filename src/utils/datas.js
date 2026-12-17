// Início do dia e do mês no fuso do navegador (usado nos resumos do painel).
export const inicioDoDia = (data = new Date()) =>
  new Date(data.getFullYear(), data.getMonth(), data.getDate());

export const inicioDoMes = (data = new Date()) => new Date(data.getFullYear(), data.getMonth(), 1);
