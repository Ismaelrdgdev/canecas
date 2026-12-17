import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseConfigurado = Boolean(url && anonKey);

// Valores provisórios evitam que o createClient lance erro quando o .env
// ainda não foi preenchido; nesse caso o App mostra um aviso de configuração.
export const supabase = createClient(
  url || 'http://localhost:54321',
  anonKey || 'chave-nao-configurada',
);
