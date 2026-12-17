// Identificador único; usa um plano B caso o navegador não ofereça crypto.randomUUID
// (acontece ao abrir o app por http em um IP da rede local).
export function gerarId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const pluralizar = (quantidade, singular, plural) => (quantidade === 1 ? singular : plural);
