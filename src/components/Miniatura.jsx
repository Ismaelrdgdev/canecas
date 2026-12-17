import { Coffee } from 'lucide-react';
import { urlDaImagem } from '../services/produtosService.js';

export default function Miniatura({ caminho, tamanho = 40 }) {
  const url = urlDaImagem(caminho);

  return (
    <span className="miniatura" style={{ width: tamanho, height: tamanho }}>
      {url ? (
        <img src={url} alt="" loading="lazy" />
      ) : (
        <Coffee size={Math.round(tamanho * 0.45)} aria-hidden="true" />
      )}
    </span>
  );
}
