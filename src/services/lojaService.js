import { supabase } from '../lib/supabase.js';
import { gerarId } from '../utils/geral.js';

const BUCKET = 'lojas';
const COLUNAS =
  'user_id, nome, descricao, telefone, email_contato, instagram, cidade, logo_path, chave_pix, created_at, updated_at';

// Retorna null enquanto o usuário ainda não preencheu o perfil da loja.
export async function buscarLoja() {
  const { data, error } = await supabase.from('lojas').select(COLUNAS).maybeSingle();
  if (error) throw error;
  return data;
}

// Cria o perfil na primeira vez e atualiza nas seguintes (uma loja por usuário).
export async function salvarLoja(usuarioId, dados) {
  const { data, error } = await supabase
    .from('lojas')
    .upsert({ user_id: usuarioId, ...dados }, { onConflict: 'user_id' })
    .select(COLUNAS)
    .single();
  if (error) throw error;
  return data;
}

export function urlDoLogo(caminho) {
  if (!caminho) return null;
  return supabase.storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl;
}

// Cada usuário grava só na própria pasta: <id-do-usuario>/logo-<id>.jpg
export async function enviarLogo(usuarioId, blob) {
  const caminho = `${usuarioId}/logo-${gerarId()}.jpg`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(caminho, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw error;
  return caminho;
}

// Limpeza "no melhor esforço": se falhar, o perfil continua funcionando.
export async function removerLogo(caminho) {
  if (!caminho) return;
  try {
    await supabase.storage.from(BUCKET).remove([caminho]);
  } catch {
    /* ignora */
  }
}
