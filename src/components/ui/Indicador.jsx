// tom: 'marca' | 'ok' | 'aviso' | 'neutro'
export default function Indicador({ Icone, rotulo, valor, detalhe, tom = 'neutro', carregando = false }) {
  return (
    <div className={`indicador indicador--${tom}`}>
      <span className="indicador__icone" aria-hidden="true">
        <Icone size={18} />
      </span>
      <div className="indicador__texto">
        <span className="indicador__rotulo">{rotulo}</span>
        {carregando ? (
          <span className="esqueleto esqueleto--valor" />
        ) : (
          <strong className="indicador__valor">{valor}</strong>
        )}
        {detalhe && !carregando && <span className="indicador__detalhe">{detalhe}</span>}
      </div>
    </div>
  );
}
