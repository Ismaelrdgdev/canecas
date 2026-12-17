export default function EstadoVazio({ Icone, titulo, texto, children }) {
  return (
    <div className="vazio">
      <span className="vazio__icone" aria-hidden="true">
        <Icone size={26} />
      </span>
      <h3>{titulo}</h3>
      {texto && <p>{texto}</p>}
      {children}
    </div>
  );
}
