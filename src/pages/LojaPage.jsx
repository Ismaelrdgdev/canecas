import { useEffect, useState } from 'react';
import { AtSign, Mail, MapPin, Phone, Store } from 'lucide-react';
import Alerta from '../components/Alerta.jsx';
import CampoImagem from '../components/CampoImagem.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useLoja } from '../contexts/LojaContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { mensagemDeErro } from '../lib/erros.js';
import { urlDoLogo } from '../services/lojaService.js';
import { formatarData } from '../utils/formatadores.js';
import { prepararImagem, validarImagem } from '../utils/imagem.js';

const LIMITE_DESCRICAO = 300;

function Formulario({ loja, onSalvar }) {
  const toast = useToast();
  const { usuario } = useAuth();

  const [campos, setCampos] = useState({
    nome: loja?.nome ?? '',
    descricao: loja?.descricao ?? '',
    telefone: loja?.telefone ?? '',
    email_contato: loja?.email_contato ?? '',
    instagram: loja?.instagram ?? '',
    cidade: loja?.cidade ?? '',
    chave_pix: loja?.chave_pix ?? '',
  });
  const [arquivo, setArquivo] = useState(null);
  const [apagarLogo, setApagarLogo] = useState(false);
  const [previaLogo, setPreviaLogo] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!arquivo) {
      setPreviaLogo(null);
      return undefined;
    }
    const url = URL.createObjectURL(arquivo);
    setPreviaLogo(url);
    return () => URL.revokeObjectURL(url);
  }, [arquivo]);

  const logoAtual = urlDoLogo(loja?.logo_path);
  const logoExibido = previaLogo ?? (apagarLogo ? null : logoAtual);

  const alterar = (evento) => {
    const { name, value } = evento.target;
    setCampos((atual) => ({ ...atual, [name]: value }));
  };

  const escolherLogo = (escolhido) => {
    const problema = validarImagem(escolhido);
    if (problema) return setErro(problema);
    setErro(null);
    setArquivo(escolhido);
    setApagarLogo(false);
  };

  async function enviar(evento) {
    evento.preventDefault();

    const nome = campos.nome.trim();
    const email = campos.email_contato.trim();
    const instagram = campos.instagram.trim().replace(/^@+/, '');

    if (!nome) return setErro('Informe o nome da loja.');
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return setErro('Informe um e-mail de contato válido.');

    setErro(null);
    setEnviando(true);
    try {
      const logo = arquivo ? await prepararImagem(arquivo, 600) : null;
      await onSalvar({
        nome,
        descricao: campos.descricao.trim() || null,
        telefone: campos.telefone.trim() || null,
        email_contato: email || null,
        instagram: instagram || null,
        cidade: campos.cidade.trim() || null,
        chave_pix: campos.chave_pix.trim() || null,
        logo,
        apagarLogo,
      });
      setArquivo(null);
      setApagarLogo(false);
      setCampos((atual) => ({ ...atual, nome, instagram }));
      toast.sucesso('Perfil da loja salvo.');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  const contatos = [
    { Icone: Phone, valor: campos.telefone.trim() },
    { Icone: Mail, valor: campos.email_contato.trim() },
    { Icone: AtSign, valor: campos.instagram.trim().replace(/^@+/, '') },
  ].filter((item) => item.valor);

  return (
    <div className="loja-grade">
      <form className="cartao formulario" onSubmit={enviar} noValidate>
        <h2 className="cartao__titulo">Dados da loja</h2>

        <Alerta>{erro}</Alerta>

        <CampoImagem
          rotulo="Logo da loja"
          urlAtual={logoAtual}
          arquivo={arquivo}
          remover={apagarLogo}
          onEscolher={escolherLogo}
          onRemover={() => {
            setArquivo(null);
            setApagarLogo(true);
          }}
        />

        <label className="campo">
          <span className="campo__rotulo">Nome da loja</span>
          <input name="nome" value={campos.nome} onChange={alterar} placeholder="Ex.: Ateliê da Maria" maxLength={80} required />
        </label>

        <label className="campo">
          <span className="campo__rotulo">Sobre a loja <small>(opcional)</small></span>
          <textarea
            name="descricao"
            value={campos.descricao}
            onChange={alterar}
            placeholder="Conte em poucas palavras o que você vende."
            maxLength={LIMITE_DESCRICAO}
            rows={3}
          />
          <small className="campo__contador">
            {campos.descricao.length}/{LIMITE_DESCRICAO}
          </small>
        </label>

        <div className="grade-campos">
          <label className="campo">
            <span className="campo__rotulo">Telefone / WhatsApp <small>(opcional)</small></span>
            <input name="telefone" type="tel" value={campos.telefone} onChange={alterar} placeholder="(11) 90000-0000" maxLength={30} />
          </label>

          <label className="campo">
            <span className="campo__rotulo">Cidade <small>(opcional)</small></span>
            <input name="cidade" value={campos.cidade} onChange={alterar} placeholder="Ex.: Recife, PE" maxLength={80} />
          </label>

          <label className="campo">
            <span className="campo__rotulo">E-mail de contato <small>(opcional)</small></span>
            <input name="email_contato" type="email" value={campos.email_contato} onChange={alterar} placeholder="contato@minhaloja.com" maxLength={120} />
          </label>

          <label className="campo">
            <span className="campo__rotulo">Instagram <small>(opcional)</small></span>
            <input name="instagram" value={campos.instagram} onChange={alterar} placeholder="@minhaloja" maxLength={60} />
          </label>

          <label className="campo">
            <span className="campo__rotulo">Chave Pix <small>(opcional)</small></span>
            <input name="chave_pix" type="text" value={campos.chave_pix} onChange={alterar} placeholder="Ex.: 145.245.664-06" maxLength={120} />
            <small className="campo__ajuda">
              Usada para exibir nos comprovantes enviados pelo WhatsApp quando o cliente pagar via Pix.
            </small>
          </label>
        </div>

        <div className="formulario__acoes">
          <button type="submit" className="botao botao--primario" disabled={enviando}>
            {enviando ? 'Salvando…' : 'Salvar perfil'}
          </button>
        </div>
      </form>

      <aside className="cartao loja-previa" aria-label="Prévia da loja">
        <p className="loja-previa__titulo">Como sua loja aparece</p>

        <div className="loja-previa__cabeca">
          <span className="loja-previa__logo">
            {logoExibido ? <img src={logoExibido} alt="Logo da loja" /> : <Store size={26} aria-hidden="true" />}
          </span>
          <div>
            <strong>{campos.nome.trim() || 'Nome da sua loja'}</strong>
            {campos.cidade.trim() && <span className="texto-suave">{campos.cidade.trim()}</span>}
          </div>
        </div>

        {campos.descricao.trim() && <p className="loja-previa__descricao">{campos.descricao.trim()}</p>}

        {contatos.length > 0 && (
          <ul className="loja-previa__contatos">
            {contatos.map(({ Icone, valor }) => (
              <li key={valor}>
                <Icone size={15} aria-hidden="true" /> {valor}
              </li>
            ))}
          </ul>
        )}

        <dl className="loja-previa__conta">
          <div>
            <dt>Conta</dt>
            <dd>{usuario.email}</dd>
          </div>
          <div>
            <dt>Usuário desde</dt>
            <dd>{usuario.created_at ? formatarData(usuario.created_at) : '—'}</dd>
          </div>
        </dl>
        <p className="texto-suave">O nome e o logo aparecem no topo do menu.</p>
      </aside>
    </div>
  );
}

export default function LojaPage() {
  const { loja, carregando, erro, salvar } = useLoja();

  return (
    <>
      <header className="pagina__cabecalho">
        <div>
          <h1>Minha loja</h1>
          <p className="texto-suave">Nome, logo e contatos da sua loja.</p>
        </div>
      </header>

      <Alerta>{erro}</Alerta>

      {carregando ? (
        <div className="cartao" aria-busy="true">
          <div className="esqueleto esqueleto--linha" />
          <div className="esqueleto esqueleto--linha" />
          <div className="esqueleto esqueleto--linha" />
        </div>
      ) : (
        <Formulario loja={loja} onSalvar={salvar} />
      )}
    </>
  );
}
