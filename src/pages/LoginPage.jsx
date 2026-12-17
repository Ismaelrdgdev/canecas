import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Alerta from '../components/Alerta.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { mensagemDeErro } from '../lib/erros.js';

export default function LoginPage() {
  const { usuario, carregando, entrar, cadastrar } = useAuth();
  const [modo, setModo] = useState('entrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [aviso, setAviso] = useState(null);

  if (!carregando && usuario) return <Navigate to="/produtos" replace />;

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
    <div className="login">
      <form className="login__cartao" onSubmit={enviar}>
        <div className="marca marca--grande">
          <span className="marca__icone" aria-hidden="true">☕</span>
          Canecaria
        </div>
        <h1 className="titulo-marca">{cadastrando ? 'Criar sua conta' : 'Entrar no painel'}</h1>
        <p className="texto-suave">Cadastre canecas, controle o estoque e registre suas vendas.</p>

        <Alerta tipo="erro">{erro}</Alerta>
        <Alerta tipo="sucesso">{aviso}</Alerta>

        <label className="campo">
          <span>E-mail</span>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>

        <label className="campo">
          <span>Senha</span>
          <input
            type="password"
            autoComplete={cadastrando ? 'new-password' : 'current-password'}
            minLength={6}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
        </label>

        <button type="submit" className="botao botao--primario botao--cheio" disabled={enviando}>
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
    </div>
  );
}
