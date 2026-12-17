import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ClipboardCheck, Package, Wallet } from 'lucide-react';
import Alerta from '../components/Alerta.jsx';
import { Marca } from '../components/Layout.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { mensagemDeErro } from '../lib/erros.js';

const DESTAQUES = [
  { Icone: Package, texto: 'Estoque com foto, preço e alerta de produto acabando' },
  { Icone: ClipboardCheck, texto: 'Cada venda desconta do estoque automaticamente' },
  { Icone: Wallet, texto: 'Controle de quem já pagou e de quem falta pagar' },
];

export default function LoginPage() {
  const { usuario, carregando, entrar, cadastrar } = useAuth();
  const [modo, setModo] = useState('entrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [aviso, setAviso] = useState(null);

  if (!carregando && usuario) return <Navigate to="/painel" replace />;

  const cadastrando = modo === 'cadastrar';

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    setAviso(null);
    setEnviando(true);
    try {
      if (cadastrando) {
        const { precisaConfirmar } = await cadastrar(email.trim(), senha);
        if (precisaConfirmar) {
          setAviso('Conta criada! Enviamos um link de confirmação para o seu e-mail.');
          setModo('entrar');
        }
      } else {
        await entrar(email.trim(), senha);
      }
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="acesso">
      <section className="acesso__vitrine">
        <Marca escura />
        <div className="acesso__texto">
          <h1>Sua loja de canecas, sempre em ordem.</h1>
          <p>Gerencie estoque, vendas e pagamentos em um só lugar.</p>
          <ul className="acesso__lista">
            {DESTAQUES.map(({ Icone, texto }) => (
              <li key={texto}>
                <span aria-hidden="true"><Icone size={16} /></span>
                {texto}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="acesso__formulario">
        <form className="acesso__cartao" onSubmit={enviar}>
          <div className="acesso__marca-mobile"><Marca /></div>
          <h2>{cadastrando ? 'Criar sua conta' : 'Entrar na sua conta'}</h2>
          <p className="texto-suave">
            {cadastrando ? 'Leva menos de um minuto.' : 'Bem-vindo de volta! Entre para continuar.'}
          </p>

          <Alerta>{erro}</Alerta>
          <Alerta tipo="sucesso">{aviso}</Alerta>

          <label className="campo">
            <span className="campo__rotulo">E-mail</span>
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>

          <label className="campo">
            <span className="campo__rotulo">Senha</span>
            <input
              type="password"
              autoComplete={cadastrando ? 'new-password' : 'current-password'}
              minLength={6}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </label>

          <button type="submit" className="botao botao--primario botao--cheio botao--grande" disabled={enviando}>
            {enviando ? 'Aguarde…' : cadastrando ? 'Criar conta' : 'Entrar'}
          </button>

          <button
            type="button"
            className="botao botao--link"
            onClick={() => {
              setModo(cadastrando ? 'entrar' : 'cadastrar');
              setErro(null);
              setAviso(null);
            }}
          >
            {cadastrando ? 'Já tenho conta · Entrar' : 'Não tenho conta · Criar agora'}
          </button>
        </form>
      </section>
    </div>
  );
}
