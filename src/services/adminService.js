import { supabase } from '../lib/supabase.js';
import { mensagemDeErro } from '../lib/erros.js';

export async function souAdministrador() {
  const { data, error } = await supabase.rpc('sou_administrador');
  if (error) throw error;
  return Boolean(data);
}

export async function listarUsuarios() {
  const { data, error } = await supabase.rpc('admin_listar_usuarios');
  if (error) throw error;
  return data;
}

// O admin não altera a senha diretamente (não seguro). Em vez disso,
// o admin envia um link de redefinição de senha para o e-mail do usuário
// usando o fluxo oficial do Supabase Auth.
export async function enviarLinkResetSenha(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + '/login',
  });
  if (error) throw error;

  // Registro de auditoria (opcional)
  try {
    await supabase.rpc('admin_enviar_reset_senha', { p_email: email });
  } catch {
    // Ignora erro de log
  }
}

export async function excluirUsuario(email) {
  const { error } = await supabase.rpc('admin_excluir_usuario', { p_email: email });
  if (error) throw error;
}

export async function criarAdministrador(email) {
  const { error } = await supabase.rpc('admin_primeiro', { p_email: email });
  if (error) throw error;
}

// Texto amigável para erro de RPC, mantendo o padrão do app.
export { mensagemDeErro as erroDe };
