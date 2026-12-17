import Selo from './ui/Selo.jsx';
import { LIMITE_ESTOQUE_BAIXO } from '../utils/estoque.js';
import { formatarInteiro } from '../utils/formatadores.js';

export default function SeloEstoque({ quantidade }) {
  if (quantidade === 0) return <Selo tom="perigo">Esgotado</Selo>;
  if (quantidade <= LIMITE_ESTOQUE_BAIXO) return <Selo tom="aviso">Restam {formatarInteiro(quantidade)}</Selo>;
  return <Selo tom="ok">{formatarInteiro(quantidade)} em estoque</Selo>;
}
