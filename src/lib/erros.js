// Converte erros do Supabase em mensagens amigáveis em português.
export function mensagemDeErro(erro) {
  const texto = erro?.message ?? '';

  if (texto.includes('Estoque insuficiente')) return 'Estoque insuficiente para essa quantidade.';
  if (texto.includes('Produto não encontrado')) return 'Produto não encontrado. Atualize a página e tente de novo.';
  if (texto.includes('Venda não encontrada')) return 'Venda não encontrada. Atualize a página e tente de novo.';
  if (texto.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (texto.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
  if (texto.includes('User already registered')) return 'Esse e-mail já está cadastrado.';
  if (texto.includes('Password should be at least')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (texto.includes('Failed to fetch')) return 'Não foi possível conectar ao servidor. Verifique sua internet.';

  // Imagens
  if (texto.includes('Bucket not found')) {
    return 'O armazenamento de imagens ainda não foi criado. Rode a migration 2 no SQL Editor do Supabase.';
  }
  if (texto.includes('row-level security') && texto.toLowerCase().includes('object')) {
    return 'Sem permissão para enviar a imagem. Confira se a migration 2 foi executada.';
  }
  if (texto.includes('exceeded the maximum allowed size') || texto.includes('Payload too large')) {
    return 'A imagem é grande demais. Escolha uma menor.';
  }
  if (texto.includes('mime type')) return 'Formato de imagem não aceito. Use JPG, PNG ou WebP.';

  // Banco sem a migration 2
  if (
    texto.includes('Could not find the function') ||
    texto.includes('schema cache') ||
    texto.includes('does not exist')
  ) {
    return 'O banco de dados está desatualizado. Rode a migration 2 no SQL Editor do Supabase.';
  }

  return texto || 'Algo deu errado. Tente novamente.';
}
