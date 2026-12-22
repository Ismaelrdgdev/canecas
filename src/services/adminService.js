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

export async function alterarSenhaUsuario(email, novaSenha) {
  const { error } = await supabase.rpc('admin_alterar_senha', {
    p_email: email,
    p_nova_senha: novaSenha,
  });
  if (error) throw error;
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
