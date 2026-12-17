// Converte erros do Supabase em mensagens amigáveis em português.
export function mensagemDeErro(erro) {
  const texto = erro?.message ?? '';

  if (texto.includes('Estoque insuficiente')) return 'Estoque insuficiente para essa quantidade.';
  if (texto.includes('Produto não encontrado')) return 'Produto não encontrado. Atualize a página e tente de novo.';
  if (texto.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (texto.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
  if (texto.includes('User already registered')) return 'Esse e-mail já está cadastrado.';
  if (texto.includes('Password should be at least')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (texto.includes('Failed to fetch')) return 'Não foi possível conectar ao servidor. Verifique sua internet.';

  return texto || 'Algo deu errado. Tente novamente.';
}
