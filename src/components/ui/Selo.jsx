// tom: 'ok' | 'aviso' | 'perigo' | 'neutro'
export default function Selo({ tom = 'neutro', Icone, children }) {
  return (
    <span className={`selo selo--${tom}`}>
      {Icone && <Icone size={12} strokeWidth={2.6} aria-hidden="true" />}
      {children}
    </span>
  );
}
