/**
 * `/criativos/demo/interno` e `/criativos/demo/cliente` — o painel com dados
 * INVENTADOS (Loja Exemplo), sem banco. A versão do cliente passa pela mesma
 * remoção de campos internos que a rota do servidor usa.
 */
import { useEffect, useMemo, useState } from 'react';
import PainelCriativos from '../criativos/PainelCriativos';
import { respostaDemo } from '../criativos/demo';

export default function CriativosDemo({ versao }: { versao: 'interna' | 'cliente' }) {
  const [semana, setSemana] = useState<string | null>(null);
  const resposta = useMemo(() => respostaDemo(versao, semana), [versao, semana]);
  useEffect(() => {
    document.title = `Demonstração · painel de criativos (${versao === 'interna' ? 'interno' : 'cliente'})`;
  }, [versao]);
  return <PainelCriativos resposta={resposta} aoTrocarSemana={setSemana} demonstracao />;
}
