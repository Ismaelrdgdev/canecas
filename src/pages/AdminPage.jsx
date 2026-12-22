import { useEffect, useState } from 'react';
import { Eye, KeyRound, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import {
  alterarSenhaUsuario,
  criarAdministrador,
  excluirUsuario,
  listarUsuarios,
} from '../services/adminService.js';
import { mensagemDeErro } from '../lib/erros.js';
import { EMAIL_ADMINISTRADOR, ehAdministrador } from '../lib/admin.js';
import ConfirmarModal from '../components/ui/ConfirmarModal.jsx';
import Modal from '../components/ui/Modal.jsx';
import Alerta from '../components/Alerta.jsx';

export default function AdminPage() {
  const toast = useToast();
  const { usuario } = useAuth();

  const [admin, setAdmin] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [usuarios, setUsuarios] = useState([]);
  const [erro, setErro] = useState(null);

  const [excluindo, setExcluindo] = useState(null);
  const [senhaEmail, setSenhaEmail] = useState(null);
  const [novaSenha, setNovaSenha] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erroLocal, setErroLocal] = useState(null);
  const [mostrandoSenha, setMostrandoSenha] = useState(false);

  const éAdmin = ehAdministrador(usuario?.email);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        setCarregando(true);
        setErro(null);
        if (!éAdmin) {
          setAdmin(false);
          setCarregando(false);
          return;
        }
        setAdmin(true);
        setUsuarios(await listarUsuarios());
      } catch (e) {
        if (ativo) setErro(mensagemDeErro(e));
      } finally {
        if (ativo) setCarregando(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [éAdmin]);

  async function carregarUsuarios() {
    try {
      setErro(null);
      setUsuarios(await listarUsuarios());
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  }

  async function confirmarExclusao() {
    setOcupado(true);
    setErroLocal(null);
    try {
      await excluirUsuario(excluindo);
      setExcluindo(null);
      await carregarUsuarios();
      toast.sucesso(`Usuário “${excluindo}” excluído.`);
    } catch (e) {
      setErroLocal(mensagemDeErro(e));
    } finally {
      setOcupado(false);
    }
  }

  async function salvarSenha() {
    if (novaSenha.trim().length < 8) {
      setErroLocal('A senha deve ter pelo menos 8 caracteres.');
      return;
    }
    setOcupado(true);
    setErroLocal(null);
    try {
      await alterarSenhaUsuario(senhaEmail, novaSenha);
      setSenhaEmail(null);
      setNovaSenha('');
      toast.sucesso('Senha alterada com sucesso.');
    } catch (e) {
      setErroLocal(mensagemDeErro(e));
    } finally {
      setOcupado(false);
    }
  }

  async function tornarAdmin() {
    setOcupado(true);
    setErroLocal(null);
    try {
      await criarAdministrador(EMAIL_ADMINISTRADOR);
      setAdmin(true);
      await carregarUsuarios();
      toast.sucesso('Perfil administrador configurado.');
    } catch (e) {
      setErroLocal(mensagemDeErro(e));
    } finally {
      setOcupado(false);
    }
  }

  if (carregando) {
    return (
      <div className="cartao" aria-busy="true">
        <div className="esqueleto esqueleto--linha" />
        <div className="esqueleto esqueleto--linha" />
      </div>
    );
  }

  if (!admin && !éAdmin) {
    return (
      <div className="cartao">
        <Alerta tipo="erro">
          <strong className="alerta__texto">Acesso negado</strong>
          <span className="texto-suave">
            Esta área é reservada ao perfil administrador (irismael96@gmail.com).
          </span>
        </Alerta>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="cartao">
        <div className="admin__cabecalho">
          <ShieldCheck size={22} aria-hidden="true" />
          <h2>Configurar perfil administrador</h2>
        </div>
        <p className="texto-suave">
          Ainda não há um administrador configurado. Para liberar o gerenciamento de usuários,
          confirme este perfil (irismael96@gmail.com) como administrador.
        </p>
        <button type="button" className="botao botao--primario" onClick={tornarAdmin} disabled={ocupado}>
          <UserPlus size={16} aria-hidden="true" /> Definir como administrador
        </button>
        <Alerta>{erroLocal}</Alerta>
      </div>
    );
  }

  return (
    <>
      <header className="pagina__cabecalho">
        <div>
          <h1>Administração</h1>
          <p className="texto-suave">{EMAIL_ADMINISTRADOR} · usuários da plataforma</p>
        </div>
        <span className="selo selo--neutro">
          <ShieldCheck size={14} aria-hidden="true" /> Administrador
        </span>
      </header>

      <Alerta>{erro}</Alerta>

      <div className="cartao">
        <div className="admin__titulo">
          <h2>Usuários</h2>
          <span className="texto-suave">
            {usuarios.length} {usuarios.length === 1 ? 'conta' : 'contas'}
          </span>
        </div>

        {usuarios.length === 0 ? (
          <p className="texto-suave">Nenhum usuário encontrado.</p>
        ) : (
          <ul className="admin__lista">
            {usuarios.map((u) => (
              <li key={u.id} className="admin__linha">
                <div className="admin__linha__info">
                  <strong>{u.email ?? '—'}</strong>
                  <span className="texto-suave">
                    criado em {u.criado_em ? new Date(u.criado_em).toLocaleDateString('pt-BR') : '—'}
                    {!u.confirmado && ' · não confirmado'}
                  </span>
                </div>
                <div className="admin__linha__acoes">
                  <button
                    type="button"
                    className="botao-icone"
                    title="Alterar senha"
                    aria-label={`Alterar senha de ${u.email ?? 'usuário'}`}
                    onClick={() => {
                      setSenhaEmail(u.email);
                      setNovaSenha('');
                      setMostrandoSenha(false);
                      setErroLocal(null);
                    }}
                  >
                    <KeyRound size={16} />
                  </button>
                  <button
                    type="button"
                    className="botao-icone botao-icone--perigo"
                    title="Excluir usuário"
                    aria-label={`Excluir usuário ${u.email ?? ''}`}
                    onClick={() => setExcluindo(u.email)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal aberto={Boolean(senhaEmail)} titulo="Alterar senha" onFechar={() => setSenhaEmail(null)} tamanho="pequeno">
        <form
          className="modal__conteudo formulario"
          onSubmit={(e) => {
            e.preventDefault();
            salvarSenha();
          }}
        >
          <Alerta>{erroLocal}</Alerta>

          <label className="campo">
            <span className="campo__rotulo">Nova senha para “{senhaEmail}”</span>
            <div className="senha__campo">
              <input
                type={mostrandoSenha ? 'text' : 'password'}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                autoFocus
              />
              <button
                type="button"
                className="botao-icone"
                onClick={() => setMostrandoSenha((v) => !v)}
                aria-label={mostrandoSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                <Eye size={16} />
              </button>
            </div>
          </label>

          <div className="modal__rodape modal__rodape--entre">
            <span className="total">{novaSenha.trim().length < 8 ? 'Mínimo 8 caracteres' : ''}</span>
            <div className="modal__botoes">
              <button type="button" className="botao botao--secundario" onClick={() => setSenhaEmail(null)} disabled={ocupado}>
                Cancelar
              </button>
              <button type="submit" className="botao botao--primario" disabled={ocupado || novaSenha.trim() < 8}>
                {ocupado ? 'Salvando…' : 'Salvar nova senha'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmarModal
        aberto={Boolean(excluindo)}
        titulo="Excluir usuário"
        mensagem={
          excluindo
            ? `Excluir a conta “${excluindo}”? Essa ação apaga a conta e todos os dados dela. Não há como desfazer.`
            : ''
        }
        rotuloConfirmar="Excluir conta"
        perigo
        onConfirmar={confirmarExclusao}
        onFechar={() => setExcluindo(null)}
      />
    </>
  );
}
