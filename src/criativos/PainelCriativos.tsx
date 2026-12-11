/**
 * Painel semanal de criativos — a página, nas duas versões.
 *
 * Só apresenta: tudo o que decide (grupo, dado suficiente, sugestão de pausa)
 * vem pronto do OpenClaw, e o que é interno já chega removido pelo servidor
 * na versão do cliente. O número de cada sugestão de pausa vem gravado na semana
 * (`sugestao.numero`) e é o que a aprovação pelo WhatsApp resolve.
 *
 * Identidade "Boca do Povo" (a mesma da Nomilume), escopada em `.cp-raiz`
 * (`criativos.css`) para não vazar para o resto do portal.
 */
import { useEffect, useMemo, useState } from 'react';
import './criativos.css';
import type { AnotacoesDeLeads, GrupoCriativos, LadoDoPublico, PecaCriativa, RespostaPainelCriativos } from './tipos';
import {
  FORMATOS,
  VAZIO,
  diaMes,
  fmtInteiro,
  fmtMoeda,
  fmtPercentual,
  fmtRetorno,
  rotuloIdade,
  rotuloSemana,
} from './formatos';

const FONTES_ID = 'cp-fontes-boca-do-povo';
const FONTES_URL = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600..800&family=Inter+Tight:wght@400;500;600;700&display=swap';

function useFontesBocaDoPovo() {
  useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById(FONTES_ID)) return;
    const link = document.createElement('link');
    link.id = FONTES_ID;
    link.rel = 'stylesheet';
    link.href = FONTES_URL;
    document.head.appendChild(link);
  }, []);
}

type Ordem = 'custo' | 'ctr' | 'cpc' | 'investimento';

const ORDENS: Array<{ id: Ordem; rotulo: string }> = [
  { id: 'custo', rotulo: 'Custo por resultado' },
  { id: 'ctr', rotulo: 'CTR' },
  { id: 'cpc', rotulo: 'CPC' },
  { id: 'investimento', rotulo: 'Investimento' },
];

/* Com janela de julgamento (conta pequena), o ranking segue os números da janela, os
   mesmos que decidiram "dado suficiente"; a semana continua visível em cada linha. */
function valorParaOrdem(peca: PecaCriativa, ordem: Ordem): number | null {
  const m = (peca.metricas_janela ?? peca.metricas ?? {}) as Partial<PecaCriativa['metricas']>;
  const v = ordem === 'custo' ? m.custo_por_resultado : ordem === 'ctr' ? m.ctr : ordem === 'cpc' ? m.cpc : m.investimento;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** Custo e CPC: menor primeiro. CTR e investimento: maior primeiro. Ausente sempre no fim. */
export function ordenarPecas(pecas: PecaCriativa[], ordem: Ordem) {
  const crescente = ordem === 'custo' || ordem === 'cpc';
  return [...pecas].sort((a, b) => {
    const va = valorParaOrdem(a, ordem);
    const vb = valorParaOrdem(b, ordem);
    if (va === null && vb === null) return 0;
    if (va === null) return 1;
    if (vb === null) return -1;
    return crescente ? va - vb : vb - va;
  });
}

/** Receita e retorno só no grupo de vendas, decidido pela categoria (o id é opaco). */
const ehVendas = (grupo: GrupoCriativos | undefined) => (grupo?.categoria ?? grupo?.id) === 'vendas';

function retornoDoGrupo(grupo: GrupoCriativos) {
  const { receita, investimento } = grupo;
  if (typeof receita !== 'number' || typeof investimento !== 'number' || investimento <= 0) return null;
  return receita / investimento;
}

export interface PainelCriativosProps {
  resposta: RespostaPainelCriativos;
  aoTrocarSemana: (semanaInicio: string) => void;
  trocandoSemana?: boolean;
  demonstracao?: boolean;
}

export default function PainelCriativos({ resposta, aoTrocarSemana, trocandoSemana = false, demonstracao = false }: PainelCriativosProps) {
  useFontesBocaDoPovo();
  const { versao, cliente, semanas, semana } = resposta;
  const { dados, analise } = semana;
  const interna = versao === 'interna';
  /* Maior investimento primeiro: grupos com pouco gasto vão para o fim das abas. Com janela
     de julgamento (conta pequena), vale o investimento da janela: uma semana de R$ 40 por
     grupo não diz qual é o principal. */
  const grupos = useMemo(
    () => (Array.isArray(dados.grupos) ? [...dados.grupos] : [])
      .sort((a, b) => ((b.janela?.investimento ?? b.investimento) ?? -1) - ((a.janela?.investimento ?? a.investimento) ?? -1)),
    [dados.grupos],
  );
  const pecas = Array.isArray(dados.pecas) ? dados.pecas : [];

  const principal = grupos[0];
  const [grupoAtivo, setGrupoAtivo] = useState<string>(principal?.id ?? '');
  const [ordem, setOrdem] = useState<Ordem>('custo');

  useEffect(() => {
    if (!grupos.some(g => g.id === grupoAtivo)) setGrupoAtivo(principal?.id ?? '');
  }, [grupos, grupoAtivo, principal]);

  const grupo = grupos.find(g => g.id === grupoAtivo) ?? principal;
  const pecasDoGrupo = pecas.filter(p => p.grupo === grupo?.id);
  const comDado = ordenarPecas(pecasDoGrupo.filter(p => p.situacao === 'com_dado'), ordem);
  const semDado = [...pecasDoGrupo.filter(p => p.situacao !== 'com_dado')]
    .sort((a, b) => (b.metricas?.investimento ?? -1) - (a.metricas?.investimento ?? -1));
  const porId = new Map(pecas.map(p => [p.anuncio_id, p]));
  /* Mesma peça em públicos diferentes (frio × remarketing) aparece duas vezes no grupo:
     só nesse caso a linha ganha o nome do conjunto, para não parecer repetida. */
  const nomesRepetidos = new Set(pecasDoGrupo.map(p => p.nome).filter((n, i, todos) => todos.indexOf(n) !== i));
  const rotuloDoPublico = new Map((grupo?.publicos ?? []).map(l => [l.id, l.rotulo]));
  const metaDaPeca = (peca: PecaCriativa) => [
    peca.pausado ? 'Já pausado' : null,
    FORMATOS[peca.formato] ?? FORMATOS.desconhecido,
    rotuloIdade(peca.idade),
    peca.publico ? rotuloDoPublico.get(peca.publico) ?? null : null,
    nomesRepetidos.has(peca.nome) && peca.conjunto ? peca.conjunto : null,
  ].filter(Boolean).join(' · ');
  const destaques = (analise?.destaques ?? [])
    .map(d => ({ ...d, peca: porId.get(d.anuncio_id) }))
    .filter((d): d is typeof d & { peca: PecaCriativa } => Boolean(d.peca) && d.peca!.grupo === grupo?.id);

  /* O número de cada sugestão vem GRAVADO pelo OpenClaw (`sugestao.numero`, fase 2,
     11/12/2026): é o número que a Fernanda responde no grupo e que o código resolve
     para pausar. A página só mostra. Semana gravada antes da fase 2 não tem o campo;
     aí vale a ordem antiga (maior investimento), que é a mesma regra. */
  const pausas = interna
    ? pecas
      .filter(p => p.sugestao && p.sugestao.acao === 'pausar')
      .sort((a, b) => (b.metricas?.investimento ?? -1) - (a.metricas?.investimento ?? -1))
      .map((peca, i) => ({ peca, numero: peca.sugestao?.numero ?? i + 1 }))
      .sort((a, b) => a.numero - b.numero)
    : [];
  const explicacaoPausa = new Map((analise?.pausar_substituir ?? []).map(p => [p.anuncio_id, p]));
  const grupoPorId = new Map(grupos.map(g => [g.id, g]));

  return (
    <div className={`cp-raiz${interna ? ' cp-raiz--interna' : ''}`}>
      <header className="cp-topo">
        <div className="cp-envolve">
          <div className="cp-linha-marca">
            <span className="cp-rotulo">Dácora · Painel de criativos</span>
            {demonstracao && <span className="cp-selo cp-selo--demo">Dados de exemplo</span>}
          </div>
          {interna && (
            <p className="cp-selo cp-selo--interno" role="note">
              <strong>Versão interna</strong>
              <span>tem sugestões de pausa · não encaminhe ao cliente</span>
            </p>
          )}
          <h1 className="cp-disp cp-titulo">{cliente.nome}</h1>
          <div className="cp-periodo">
            <p className="cp-periodo-texto">
              Semana de <strong>{dados.periodo?.rotulo || rotuloSemana(semana.semana_inicio, semana.semana_fim)}</strong>
            </p>
            {semanas.length > 1 && (
              <label className="cp-seletor">
                <span className="cp-rotulo">Ver outra semana</span>
                <select
                  value={semana.semana_inicio}
                  disabled={trocandoSemana}
                  onChange={evento => aoTrocarSemana(evento.target.value)}
                >
                  {semanas.map((s, i) => (
                    <option key={s.semana_inicio} value={s.semana_inicio}>
                      {rotuloSemana(s.semana_inicio, s.semana_fim)}{i === 0 ? ' (mais recente)' : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className="cp-balao" aria-live="polite">
            {analise?.resumo_semana
              ? <p>{analise.resumo_semana}</p>
              : <p>A análise escrita não saiu nesta semana. Os números abaixo estão conferidos e valem normalmente.</p>}
          </div>

          {principal && (
            <section className="cp-numeros" aria-label={`A semana em números: ${principal.rotulo}`}>
              <p className="cp-rotulo cp-numeros-rotulo">{principal.rotulo} · a semana em números</p>
              <dl className="cp-numeros-grade">
                <Numero rotulo="Investimento" valor={fmtMoeda(principal.investimento)} />
                <Numero rotulo={principal.resultado?.rotulo || 'Resultados'} valor={fmtInteiro(principal.resultados)} />
                <Numero rotulo={principal.resultado?.custo_rotulo || 'Custo por resultado'} valor={fmtMoeda(principal.custo_medio_por_resultado)} />
                {ehVendas(principal) && (
                  <Numero
                    rotulo="Retorno"
                    valor={fmtRetorno(retornoDoGrupo(principal))}
                    detalhe={`Receita ${fmtMoeda(principal.receita)}`}
                  />
                )}
              </dl>
              <p className="cp-miudo">
                Em todos os grupos: {fmtMoeda(dados.resumo?.investimento)} investidos em {fmtInteiro(dados.resumo?.anuncios)} anúncios,
                {' '}{fmtInteiro(dados.resumo?.com_dado)} com dado suficiente.
              </p>
            </section>
          )}
        </div>
      </header>

      {grupos.length > 1 && (
        <nav className="cp-abas" aria-label="Grupos de campanha">
          <div className="cp-envolve cp-abas-trilho" role="tablist">
            {grupos.map(g => (
              <button
                key={g.id}
                type="button"
                role="tab"
                id={`cp-aba-${g.id}`}
                aria-selected={g.id === grupo?.id}
                aria-controls="cp-painel-grupo"
                className="cp-pilula"
                onClick={evento => {
                  setGrupoAtivo(g.id);
                  evento.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }}
              >
                {g.rotulo}
                <span className="cp-pilula-conta">{pecas.filter(p => p.grupo === g.id).length}</span>
              </button>
            ))}
          </div>
        </nav>
      )}

      <main className="cp-envolve cp-corpo">
        {grupo && (
          <div id="cp-painel-grupo" role={grupos.length > 1 ? 'tabpanel' : undefined} aria-labelledby={grupos.length > 1 ? `cp-aba-${grupo.id}` : undefined}>
            {grupo.id !== principal?.id && (
              <dl className="cp-numeros-grade cp-numeros-grade--compacta" aria-label={`Números de ${grupo.rotulo}`}>
                <Numero rotulo="Investimento" valor={fmtMoeda(grupo.investimento)} />
                <Numero rotulo={grupo.resultado?.rotulo || 'Resultados'} valor={fmtInteiro(grupo.resultados)} />
                <Numero rotulo={grupo.resultado?.custo_rotulo || 'Custo por resultado'} valor={fmtMoeda(grupo.custo_medio_por_resultado)} />
                {ehVendas(grupo) && <Numero rotulo="Retorno" valor={fmtRetorno(retornoDoGrupo(grupo))} detalhe={`Receita ${fmtMoeda(grupo.receita)}`} />}
              </dl>
            )}
            {grupo.janela && (
              <p className="cp-miudo cp-janela-grupo">
                Nos últimos {grupo.janela.dias} dias: {fmtMoeda(grupo.janela.investimento)} investidos,
                {' '}{fmtInteiro(grupo.janela.resultados)} {(grupo.resultado?.rotulo || 'resultados').toLowerCase()} e
                {' '}{(grupo.resultado?.custo_rotulo || 'custo por resultado').toLowerCase()} de {fmtMoeda(grupo.janela.custo_medio_por_resultado)}.
              </p>
            )}

            {Array.isArray(grupo.publicos) && grupo.publicos.length > 0 && (
              <Publicos grupo={grupo} lados={grupo.publicos} />
            )}

            <section className="cp-secao" aria-labelledby="cp-t-destaques">
              <h2 id="cp-t-destaques" className="cp-disp cp-h2">O que mais funcionou</h2>
              {!analise ? (
                <p className="cp-vazio">Sem análise nesta semana, então não há destaques escritos. O ranking abaixo mostra os números de cada peça.</p>
              ) : destaques.length === 0 ? (
                <p className="cp-vazio">Nenhum destaque neste grupo nesta semana.</p>
              ) : (
                <ul className="cp-destaques">
                  {destaques.map(d => (
                    <li key={d.anuncio_id} className="cp-cartao">
                      <Miniatura peca={d.peca} grande />
                      <div className="cp-cartao-corpo">
                        <h3 className="cp-cartao-nome">{d.peca.nome}</h3>
                        <p className="cp-meta">{metaDaPeca(d.peca)}</p>
                        <Sinais peca={d.peca} />
                        <Metricas peca={d.peca} grupo={grupo} />
                        <Janela peca={d.peca} grupo={grupo} />
                        <p className="cp-porque"><span className="cp-porque-rotulo">Por que funcionou</span>{d.por_que}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="cp-secao" aria-labelledby="cp-t-ranking">
              <h2 id="cp-t-ranking" className="cp-disp cp-h2">Ranking dos anúncios</h2>
              <p className="cp-sub">
                Só os anúncios com dado suficiente, comparados dentro de {dados.criterios?.cidade ? grupo.rotulo : grupo.rotulo.toLowerCase()}.
                {grupo.janela ? ` A ordem segue os últimos ${grupo.janela.dias} dias; cada linha mostra a semana e, embaixo, os ${grupo.janela.dias} dias.` : ''}
              </p>
              {comDado.length === 0 ? (
                <p className="cp-vazio">Nenhum anúncio deste grupo teve dado suficiente nesta semana.</p>
              ) : (
                <>
                  <div className="cp-ordem" role="group" aria-label="Ordenar o ranking por">
                    <span className="cp-rotulo">Ordenar por</span>
                    {ORDENS.map(o => (
                      <button
                        key={o.id}
                        type="button"
                        className="cp-pilula cp-pilula--peq"
                        aria-pressed={ordem === o.id}
                        onClick={() => setOrdem(o.id)}
                      >
                        {o.id === 'custo' ? (grupo.resultado?.custo_rotulo || o.rotulo) : o.rotulo}
                      </button>
                    ))}
                  </div>
                  <ol className="cp-ranking">
                    {comDado.map((peca, i) => (
                      <li key={peca.anuncio_id} className="cp-linha">
                        <span className="cp-posicao" aria-label={`${i + 1}º lugar`}>{i + 1}</span>
                        <Miniatura peca={peca} />
                        <div className="cp-linha-corpo">
                          <p className="cp-linha-nome">{peca.nome}</p>
                          <p className="cp-meta">{metaDaPeca(peca)}</p>
                          <Sinais peca={peca} />
                        </div>
                        <Metricas peca={peca} grupo={grupo} realce={ordem} />
                        <Janela peca={peca} grupo={grupo} />
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </section>

            {semDado.length > 0 && (
              <section className="cp-secao cp-secao--sem-dado" aria-labelledby="cp-t-sem-dado">
                <h2 id="cp-t-sem-dado" className="cp-disp cp-h3">Ainda sem dado suficiente <span className="cp-conta">{semDado.length}</span></h2>
                <p className="cp-sub">
                  {analise?.sem_dado
                    || 'Estas peças gastaram pouco nesta semana para dar um veredito. Não quer dizer que sejam ruins: ainda não rodaram o bastante para comparar.'}
                </p>
                <ul className="cp-compacta">
                  {semDado.map(peca => (
                    <li key={peca.anuncio_id}>
                      <Miniatura peca={peca} mini />
                      <span className="cp-compacta-nome">{peca.nome}{peca.pausado ? ' · já pausado' : ''}</span>
                      <span className="cp-compacta-valor">{fmtMoeda(peca.metricas?.investimento)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {interna && (
          <section className="cp-secao cp-secao--interna" aria-labelledby="cp-t-pausas">
            <p className="cp-selo cp-selo--interno cp-selo--linha"><strong>Só na versão interna</strong></p>
            <h2 id="cp-t-pausas" className="cp-disp cp-h2">Sugestões de pausa</h2>
            {dados.criterios?.provisorio && (
              <p className="cp-aviso"><strong>Critério provisório.</strong> {dados.criterios?.pausa || 'A regra definitiva de pausa ainda vai ser combinada.'}</p>
            )}
            {!dados.criterios?.provisorio && dados.criterios?.pausa && <p className="cp-sub">{dados.criterios.pausa}</p>}
            {pausas.length === 0 ? (
              <p className="cp-vazio">Nenhuma sugestão de pausa nesta semana.</p>
            ) : (
              <ol className="cp-pausas">
                {pausas.map(({ peca, numero }) => {
                  const explicacao = explicacaoPausa.get(peca.anuncio_id);
                  return (
                    <li key={peca.anuncio_id} className="cp-pausa">
                      <span className="cp-pausa-numero" aria-label={`Sugestão ${numero}`}>{numero}</span>
                      <div className="cp-pausa-corpo">
                        <div className="cp-pausa-cabeca">
                          <Miniatura peca={peca} mini />
                          <div>
                            <p className="cp-linha-nome">{peca.nome}</p>
                            <p className="cp-meta">{grupoPorId.get(peca.grupo)?.rotulo ?? peca.grupo} · {fmtMoeda(peca.metricas?.investimento)} investidos{dados.janela ? ' na semana' : ''}</p>
                          </div>
                        </div>
                        <p className="cp-pausa-motivo">{peca.sugestao?.motivo}</p>
                        {explicacao?.por_que && <p className="cp-pausa-texto"><span className="cp-porque-rotulo">Por quê</span>{explicacao.por_que}</p>}
                        {explicacao?.substituir_por && <p className="cp-pausa-texto"><span className="cp-porque-rotulo">Substituir por</span>{explicacao.substituir_por}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            {analise?.notas_internas && <p className="cp-nota"><span className="cp-porque-rotulo">Nota interna</span>{analise.notas_internas}</p>}
          </section>
        )}

        {analise && Array.isArray(analise.o_que_produzir) && analise.o_que_produzir.length > 0 && (
          <section className="cp-secao cp-secao--produzir" aria-labelledby="cp-t-produzir">
            <h2 id="cp-t-produzir" className="cp-disp cp-h2">O que produzir mais</h2>
            <ul className="cp-produzir">
              {analise.o_que_produzir.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </section>
        )}

        {dados.anotacoes && <Anotacoes anotacoes={dados.anotacoes} />}

        <section className="cp-secao cp-como-ler" aria-labelledby="cp-t-como-ler">
          <h2 id="cp-t-como-ler" className="cp-disp cp-h3">Como ler este painel</h2>
          <dl className="cp-glossario">
            <div><dt>Custo por resultado</dt><dd>Quanto custou, em média, cada resultado do grupo: cada compra (custo por compra, ou CPA), cada cadastro (CPL, custo por lead) ou cada visita. Quanto menor, melhor.</dd></div>
            <div><dt>CTR</dt><dd>De cada 100 pessoas que viram o anúncio, quantas clicaram. 2% quer dizer 2 cliques a cada 100 visualizações. Quanto maior, mais a peça chama atenção.</dd></div>
            <div><dt>CPC</dt><dd>Quanto custou, em média, cada clique no anúncio. Quanto menor, melhor.</dd></div>
            <div><dt>CPL</dt><dd>Custo por lead: quanto custou cada pessoa que deixou o contato.</dd></div>
            {dados.criterios?.finalizacao && (
              <div><dt>Finalização de compra iniciada</dt><dd>{dados.criterios.finalizacao}</dd></div>
            )}
            {pecas.some(p => Array.isArray(p.sinais)) && (
              <div><dt>Frequência</dt><dd>Quantas vezes, em média, cada pessoa viu o anúncio na semana. Muito alta indica que o público já cansou da peça.</dd></div>
            )}
            {dados.criterios?.cidade && (
              <div><dt>Cidades</dt><dd>{dados.criterios.cidade}</dd></div>
            )}
            {dados.criterios?.anotacoes && (
              <div><dt>Anotações sobre os contatos</dt><dd>{dados.criterios.anotacoes}</dd></div>
            )}
            {dados.criterios?.verba_concentrada && (
              <div><dt>Verba concentrada</dt><dd>{dados.criterios.verba_concentrada}</dd></div>
            )}
            {dados.criterios?.publicos && (
              <div><dt>Público novo × quem já conhece a marca</dt><dd>{dados.criterios.publicos}</dd></div>
            )}
            {dados.criterios?.cansaco && (
              <div><dt>Cansaço</dt><dd>{dados.criterios.cansaco}</dd></div>
            )}
            <div><dt>Retorno</dt><dd>Quanto voltou em vendas para cada R$ 1 investido. 4,0x quer dizer R$ 4 em vendas para cada R$ 1 em anúncio.</dd></div>
            <div><dt>Dado suficiente</dt><dd>{dados.criterios?.dado_suficiente || VAZIO}</dd></div>
            <div><dt>Grupos</dt><dd>Anúncios de objetivos diferentes (vender, levar ao Instagram) não se comparam: cada grupo tem o próprio ranking.</dd></div>
            <div><dt>Traço (—)</dt><dd>O dado não veio da plataforma. Não é zero.</dd></div>
          </dl>
          {Array.isArray(dados.avisos) && dados.avisos.length > 0 && (
            <div className="cp-avisos">
              <p className="cp-rotulo">Avisos desta semana</p>
              <ul>{dados.avisos.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </div>
          )}
          <p className="cp-miudo">
            Fonte: {dados.fonte || VAZIO}. Período de {diaMes(dados.periodo?.inicio)} a {diaMes(dados.periodo?.fim)}.
            {analise?.gerada_em ? ` Análise escrita com apoio de IA em ${diaMes(analise.gerada_em.slice(0, 10))}.` : ''}
          </p>
        </section>
      </main>
    </div>
  );
}

/** Público novo × quem já conhece a marca, com os números que o OpenClaw calculou. */
function Publicos({ grupo, lados }: { grupo: GrupoCriativos; lados: LadoDoPublico[] }) {
  const vendas = ehVendas(grupo);
  return (
    <section className="cp-publicos" aria-labelledby={`cp-t-publicos-${grupo.id}`}>
      <h2 id={`cp-t-publicos-${grupo.id}`} className="cp-disp cp-h3">Público novo × quem já conhece a marca</h2>
      <ul className="cp-publicos-lista">
        {lados.map(lado => (
          <li key={lado.id} className={`cp-publico cp-publico--${lado.id}`}>
            <p className="cp-publico-nome">{lado.rotulo} <span className="cp-publico-conta">{fmtInteiro(lado.anuncios)} anúncios</span></p>
            <dl className="cp-metricas">
              <div className="cp-metrica"><dt>Investimento</dt><dd>{fmtMoeda(lado.investimento)}</dd></div>
              <div className="cp-metrica"><dt>{grupo.resultado?.rotulo || 'Resultados'}</dt><dd>{fmtInteiro(lado.resultados)}</dd></div>
              <div className="cp-metrica"><dt>{grupo.resultado?.custo_rotulo || 'Custo por resultado'}</dt><dd>{fmtMoeda(lado.custo_por_resultado)}</dd></div>
              {vendas && <div className="cp-metrica"><dt>Receita</dt><dd>{fmtMoeda(lado.receita)}</dd></div>}
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}

const NOMES_DOS_SINAIS: Record<string, string> = {
  verba_concentrada: 'Verba concentrada',
  cansaco: 'Sinal de cansaço',
};

/** Sinais decididos pelo OpenClaw; a página só mostra. */
function Sinais({ peca }: { peca: PecaCriativa }) {
  const sinais = Array.isArray(peca.sinais) ? peca.sinais.filter(s => s && s.texto) : [];
  if (sinais.length === 0) return null;
  return (
    <ul className="cp-sinais">
      {sinais.map((s, i) => (
        <li key={i} className={`cp-sinal cp-sinal--${s.tipo}`}>
          <span className="cp-sinal-nome">{NOMES_DOS_SINAIS[s.tipo] ?? 'Atenção'}</span> {s.texto}
        </li>
      ))}
    </ul>
  );
}

/** Os números da janela de julgamento, embaixo dos da semana. */
function Janela({ peca, grupo }: { peca: PecaCriativa; grupo: GrupoCriativos }) {
  const j = peca.metricas_janela;
  if (!j || !grupo.janela) return null;
  return (
    <p className="cp-janela">
      <span className="cp-porque-rotulo">Últimos {grupo.janela.dias} dias</span>
      {fmtMoeda(j.investimento)} investidos · {fmtInteiro(j.resultados)} {(grupo.resultado?.rotulo || 'resultados').toLowerCase()} · {(grupo.resultado?.custo_rotulo || 'custo por resultado').toLowerCase()} de {fmtMoeda(j.custo_por_resultado)}
    </p>
  );
}

/* A coluna "Contatos" vem sempre primeiro, fora desta lista. */
const COLUNAS_DAS_ANOTACOES: Array<{ id: 'agendou' | 'agendou_nao_veio' | 'conversou_sem_agendar' | 'nao_respondeu' | 'numero_errado' | 'outra' | 'sem_anotacao'; rotulo: string }> = [
  { id: 'agendou', rotulo: 'Agendaram' },
  { id: 'agendou_nao_veio', rotulo: 'Agendaram e faltaram' },
  { id: 'conversou_sem_agendar', rotulo: 'Conversaram, sem agendar' },
  { id: 'nao_respondeu', rotulo: 'Não responderam' },
  { id: 'numero_errado', rotulo: 'Número errado' },
  { id: 'outra', rotulo: 'Outra anotação' },
  { id: 'sem_anotacao', rotulo: 'Sem anotação' },
];

/** O que o cliente anotou sobre os contatos. Retorno dele: separado dos números da Meta. */
function Anotacoes({ anotacoes }: { anotacoes: AnotacoesDeLeads }) {
  const linhas = (Array.isArray(anotacoes.pecas) ? anotacoes.pecas : [])
    .flatMap(p => (Array.isArray(p.cidades) ? p.cidades : []).map((c, i) => ({ peca: p.nome, primeira: i === 0, total: p.cidades.length, c })));
  /* Coluna toda zerada (ex.: "outra anotação") não entra; "agendaram" e "sem anotação" ficam sempre. */
  const colunas = COLUNAS_DAS_ANOTACOES.filter(col => col.id === 'agendou' || col.id === 'sem_anotacao'
    || linhas.some(l => typeof l.c[col.id] === 'number' && (l.c[col.id] as number) > 0));
  return (
    <section className="cp-secao cp-secao--anotacoes" aria-labelledby="cp-t-anotacoes">
      <h2 id="cp-t-anotacoes" className="cp-disp cp-h2">O que aconteceu com os contatos</h2>
      <p className="cp-sub">
        {anotacoes.fonte}. Contatos de {diaMes(anotacoes.periodo?.inicio)} a {diaMes(anotacoes.periodo?.fim)}, pela cidade escolhida no formulário.
        {' '}{fmtInteiro(anotacoes.anotados)} de {fmtInteiro(anotacoes.leads)} com anotação.
        {' '}Não é número da Meta e não entra no julgamento das peças.
      </p>
      {linhas.length === 0 ? (
        <p className="cp-vazio">Nenhum contato pelo formulário neste período.</p>
      ) : (
        <div className="cp-tabela-rolagem">
          <table className="cp-tabela">
            <thead>
              <tr>
                <th scope="col">Peça</th>
                <th scope="col">Cidade</th>
                <th scope="col">Contatos</th>
                {colunas.map(col => <th key={col.id} scope="col">{col.rotulo}</th>)}
              </tr>
            </thead>
            <tbody>
              {linhas.map(({ peca, primeira, total, c }) => (
                <tr key={`${peca}|${c.cidade}`}>
                  {primeira && <th scope="row" rowSpan={total}>{peca}</th>}
                  <td>{c.cidade}</td>
                  <td>{fmtInteiro(c.leads)}</td>
                  {colunas.map(col => <td key={col.id}>{fmtInteiro(c[col.id])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {Array.isArray(anotacoes.avisos) && anotacoes.avisos.length > 0 && (
        <ul className="cp-avisos-anotacoes">{anotacoes.avisos.map((a, i) => <li key={i}>{a}</li>)}</ul>
      )}
    </section>
  );
}

function Numero({ rotulo, valor, detalhe }: { rotulo: string; valor: string; detalhe?: string }) {
  return (
    <div className="cp-numero">
      <dt>{rotulo}</dt>
      <dd>
        <span className="cp-numero-valor">{valor}</span>
        {detalhe && <span className="cp-numero-detalhe">{detalhe}</span>}
      </dd>
    </div>
  );
}

function Metricas({ peca, grupo, realce }: { peca: PecaCriativa; grupo: GrupoCriativos; realce?: Ordem }) {
  const m = peca.metricas ?? ({} as PecaCriativa['metricas']);
  const itens: Array<{ id: string; rotulo: string; valor: string }> = [
    { id: 'custo', rotulo: grupo.resultado?.custo_rotulo || 'Custo por resultado', valor: fmtMoeda(m.custo_por_resultado) },
    { id: 'resultados', rotulo: grupo.resultado?.rotulo || 'Resultados', valor: fmtInteiro(m.resultados) },
    { id: 'investimento', rotulo: 'Investimento', valor: fmtMoeda(m.investimento) },
    ...(ehVendas(grupo)
      ? [
        { id: 'receita', rotulo: 'Receita', valor: fmtMoeda(m.receita) },
        { id: 'roas', rotulo: 'Retorno', valor: fmtRetorno(m.roas) },
      ]
      : []),
    { id: 'ctr', rotulo: 'CTR', valor: fmtPercentual(m.ctr) },
    { id: 'cpc', rotulo: 'CPC', valor: fmtMoeda(m.cpc) },
    ...(Array.isArray(peca.sinais)
      ? [{ id: 'frequencia', rotulo: 'Frequência', valor: m.frequencia == null ? VAZIO : m.frequencia.toFixed(1).replace('.', ',') }]
      : []),
  ];
  return (
    <dl className="cp-metricas">
      {itens.map(item => (
        <div key={item.id} className={item.id === realce ? 'cp-metrica cp-metrica--realce' : 'cp-metrica'}>
          <dt>{item.rotulo}</dt>
          <dd>{item.valor}</dd>
        </div>
      ))}
    </dl>
  );
}

function Miniatura({ peca, grande = false, mini = false }: { peca: PecaCriativa; grande?: boolean; mini?: boolean }) {
  const classe = `cp-mini${grande ? ' cp-mini--grande' : ''}${mini ? ' cp-mini--peq' : ''}`;
  if (!peca.miniatura?.src) {
    return (
      <div className={`${classe} cp-mini--vazia`} role="img" aria-label={peca.motivo_sem_miniatura || 'Sem miniatura'}>
        <span>{grande ? (peca.motivo_sem_miniatura || 'Sem miniatura') : 'sem imagem'}</span>
      </div>
    );
  }
  return (
    <img
      className={classe}
      src={peca.miniatura.src}
      alt={peca.miniatura.alt || `Miniatura de ${peca.nome}`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );
}
