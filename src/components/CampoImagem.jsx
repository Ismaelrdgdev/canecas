import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { TIPOS_IMAGEM } from '../utils/imagem.js';

// Escolha de imagem com prévia. Quem usa guarda o arquivo escolhido e a
// decisão de remover; o envio ao Storage acontece só ao salvar o produto.
export default function CampoImagem({
  rotulo = 'Imagem de referência',
  urlAtual,
  arquivo,
  remover,
  onEscolher,
  onRemover,
}) {
  const entradaRef = useRef(null);
  const [previa, setPrevia] = useState(null);
  const [arrastando, setArrastando] = useState(false);

  useEffect(() => {
    if (!arquivo) {
      setPrevia(null);
      return undefined;
    }
    const url = URL.createObjectURL(arquivo);
    setPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [arquivo]);

  const exibida = previa ?? (remover ? null : urlAtual);

  const escolher = (evento) => {
    const [escolhido] = evento.target.files ?? [];
    if (escolhido) onEscolher(escolhido);
    evento.target.value = ''; // permite escolher o mesmo arquivo de novo
  };

  const soltar = (evento) => {
    evento.preventDefault();
    setArrastando(false);
    const [escolhido] = evento.dataTransfer.files ?? [];
    if (escolhido) onEscolher(escolhido);
  };

  return (
    <div className="campo">
      <span className="campo__rotulo">
        {rotulo} <small>(opcional)</small>
      </span>

      <div
        className={`campo-imagem ${arrastando ? 'campo-imagem--arrastando' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={soltar}
      >
        <button
          type="button"
          className="campo-imagem__previa"
          onClick={() => entradaRef.current?.click()}
          aria-label={exibida ? 'Trocar imagem' : 'Escolher imagem'}
        >
          {exibida ? (
            <img src={exibida} alt="Prévia da imagem do produto" />
          ) : (
            <span className="campo-imagem__vazio">
              <ImagePlus size={24} aria-hidden="true" />
              <span>Clique ou arraste uma foto</span>
              <small>JPG, PNG ou WebP</small>
            </span>
          )}
        </button>

        {exibida && (
          <div className="campo-imagem__acoes">
            <button type="button" className="botao botao--secundario botao--pequeno" onClick={() => entradaRef.current?.click()}>
              Trocar
            </button>
            <button type="button" className="botao botao--fantasma botao--pequeno botao--perigo" onClick={onRemover}>
              <Trash2 size={14} aria-hidden="true" /> Remover
            </button>
          </div>
        )}

        <input
          ref={entradaRef}
          type="file"
          accept={TIPOS_IMAGEM.join(',')}
          onChange={escolher}
          hidden
        />
      </div>
    </div>
  );
}
