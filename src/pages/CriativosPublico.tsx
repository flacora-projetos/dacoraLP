/**
 * `/criativos/<cliente_slug>-<token>` — painel semanal de criativos.
 *
 * A chave inteira vai para a rota do servidor, que decide versão (interna ou
 * do cliente) e remove o que é interno antes de responder. Esta página nunca
 * decide nada disso: só mostra o que chegou. `?semana=AAAA-MM-DD` abre uma
 * semana anterior; `?mes=AAAA-MM`, um mês fechado (15/12/2026).
 */
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import PainelCriativos from '../criativos/PainelCriativos';
import '../criativos/criativos.css';
import type { RespostaPainelCriativos } from '../criativos/tipos';

export default function CriativosPublico() {
  const { chave = '' } = useParams();
  const [parametros, setParametros] = useSearchParams();
  const semana = parametros.get('semana');
  const mes = parametros.get('mes');
  const [resposta, setResposta] = useState<RespostaPainelCriativos | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    document.title = 'Painel de criativos · Dácora';
  }, []);

  useEffect(() => {
    const controle = new AbortController();
    setErro(null);
    setCarregando(true);
    const consulta = new URLSearchParams({ chave });
    if (mes) consulta.set('mes', mes);
    else if (semana) consulta.set('semana', semana);

    fetch(`/api/criativos-painel?${consulta.toString()}`, {
      signal: controle.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
      .then(async r => {
        const corpo = await r.json().catch(() => null);
        if (!r.ok || !corpo?.semana?.dados) {
          setResposta(null);
          setErro(String(corpo?.mensagem ?? 'Este painel não está disponível.'));
          return;
        }
        setResposta(corpo as RespostaPainelCriativos);
      })
      .catch(falha => {
        if ((falha as Error)?.name !== 'AbortError') {
          setErro('Não foi possível carregar o painel agora. Verifique a conexão e tente novamente.');
        }
      })
      .finally(() => {
        if (!controle.signal.aborted) setCarregando(false);
      });
    return () => controle.abort();
  }, [chave, semana, mes, tentativa]);

  if (erro) {
    return (
      <div className="cp-raiz">
        <div className="cp-estado" role="alert">
          <div>
            <p>{erro}</p>
            <button type="button" className="cp-botao" onClick={() => setTentativa(t => t + 1)}>Tentar de novo</button>
          </div>
        </div>
      </div>
    );
  }
  if (!resposta) {
    return (
      <div className="cp-raiz">
        <div className="cp-estado" role="status" aria-live="polite"><p className="cp-rotulo">Carregando painel</p></div>
      </div>
    );
  }
  return (
    <PainelCriativos
      resposta={resposta}
      trocandoSemana={carregando}
      aoTrocarSemana={escolha => {
        const proximo = new URLSearchParams(parametros);
        proximo.delete('semana');
        proximo.delete('mes');
        if (escolha.startsWith('mes:')) proximo.set('mes', escolha.slice(4));
        else if (escolha !== resposta.semanas[0]?.semana_inicio) proximo.set('semana', escolha);
        setParametros(proximo);
      }}
    />
  );
}
