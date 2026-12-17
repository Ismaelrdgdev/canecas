// Aviso dentro de formulários e painéis. Para confirmações use o toast (useToast).
export default function Alerta({ tipo = 'erro', children }) {
  if (!children) return null;

  return (
    <div className={`alerta alerta--${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
