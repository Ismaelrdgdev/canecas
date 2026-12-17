export const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp'];
export const TAMANHO_MAXIMO_MB = 10;

export function validarImagem(arquivo) {
  if (!TIPOS_IMAGEM.includes(arquivo.type)) return 'Use uma imagem JPG, PNG ou WebP.';
  if (arquivo.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
    return `A imagem deve ter até ${TAMANHO_MAXIMO_MB} MB.`;
  }
  return null;
}

// Reduz a foto (lado maior de 1200 px) e converte para JPEG antes do envio.
// Uma foto de celular de vários MB vira algo em torno de 150 KB, o que deixa
// o sistema mais rápido e economiza espaço no Storage.
export async function prepararImagem(arquivo, ladoMaximo = 1200, qualidade = 0.85) {
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, ladoMaximo / Math.max(bitmap.width, bitmap.height));
  const largura = Math.max(1, Math.round(bitmap.width * escala));
  const altura = Math.max(1, Math.round(bitmap.height * escala));

  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;

  const contexto = canvas.getContext('2d');
  contexto.fillStyle = '#ffffff'; // PNG com fundo transparente fica sobre branco
  contexto.fillRect(0, 0, largura, altura);
  contexto.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close?.();

  const blob = await new Promise((resolver) => canvas.toBlob(resolver, 'image/jpeg', qualidade));
  if (!blob) throw new Error('Não foi possível processar a imagem.');
  return blob;
}
