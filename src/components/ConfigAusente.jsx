function situacao(valor) {
  if (valor === undefined) return 'NÃO ENCONTRADA';
  if (valor === '') return 'encontrada, mas VAZIA';
  return `ok (${valor.length} caracteres)`;
}

export default function ConfigAusente() {
  const env = import.meta.env;
  const variaveisVite = Object.keys(env).filter((nome) => nome.startsWith('VITE_'));

  const diagnostico = [
    `VITE_SUPABASE_URL: ${situacao(env.VITE_SUPABASE_URL)}`,
    `VITE_SUPABASE_ANON_KEY: ${situacao(env.VITE_SUPABASE_ANON_KEY)}`,
    '',
    `Variáveis VITE_ que o app enxerga: ${variaveisVite.length ? variaveisVite.join(', ') : 'nenhuma'}`,
    `Modo: ${env.MODE}`,
    `Endereço desta página: ${window.location.origin}`,
  ].join('\n');

  return (
    <div className="login">
      <div className="login__cartao">
        <h1 className="titulo-marca">Falta configurar o Supabase</h1>
        <p className="texto-suave">
          Crie o arquivo <code>frontend/.env</code> a partir do <code>.env.example</code> e preencha:
        </p>
        <pre className="bloco-codigo">
          {'VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co\nVITE_SUPABASE_ANON_KEY=sua-chave-anon-publica'}
        </pre>
        <p className="texto-suave">Depois reinicie o servidor com <code>npm run dev</code>.</p>

        <p className="texto-suave"><strong>Diagnóstico</strong> (não mostra suas chaves):</p>
        <pre className="bloco-codigo">{diagnostico}</pre>
      </div>
    </div>
  );
}
