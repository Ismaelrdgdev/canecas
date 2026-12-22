import { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, Trash2, UserPlus, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import {
  criarAdministrador,
  excluirUsuario,
  enviarLinkResetSenha,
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
  const [resetEmail, setResetEmail] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [erroLocal, setErroLocal] = useState(null);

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

  async function enviarReset() {
    setOcupado(true);
    setErroLocal(null);
    try {
      await enviarLinkResetSenha(resetEmail);
      setResetEmail(null);
      toast.sucesso('Link de redefinição de senha enviado por e-mail.');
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
                    title="Enviar link de redefinição de senha"
                    aria-label={`Enviar link de redefinição de senha para ${u.email ?? 'usuário'}`}
                    onClick={() => {
                      setResetEmail(u.email);
                      setErroLocal(null);
                    }}
                  >
                    <Mail size={16} />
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

      <Modal aberto={Boolean(resetEmail)} titulo="Enviar link de redefinição de senha" onFechar={() => setResetEmail(null)} tamanho="pequeno">
        <form
          className="modal__conteudo formulario"
          onSubmit={(e) => {
            e.preventDefault();
            enviarReset();
          }}
        >
          <Alerta>{erroLocal}</Alerta>

          <p className="texto-suave">
            Um link de redefinição de senha será enviado para <strong>{resetEmail}</strong>.
            O usuário receberá o e-mail com instruções para criar uma nova senha.
          </p>

          <div className="modal__rodape modal__rodape--entre">
            <div className="modal__botoes">
              <button type="button" className="botao botao--secundario" onClick={() => setResetEmail(null)} disabled={ocupado}>
                Cancelar
              </button>
              <button type="submit" className="botao botao--primario" disabled={ocupado}>
                {ocupado ? 'Enviando…' : 'Enviar link por e-mail'}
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
