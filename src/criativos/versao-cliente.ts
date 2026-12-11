/**
 * O que é interno no painel de criativos e sai da versão do cliente.
 *
 * Contrato v1: a rota do portal remove, NO SERVIDOR, `pecas[].sugestao`,
 * `analise.pausar_substituir`, `analise.notas_internas` e `criterios.pausa`
 * antes de responder ao token do cliente. A página de demonstração usa esta
 * MESMA função, para que a demo do cliente mostre exatamente o que o cliente
 * veria.
 *
 * Além dos quatro campos do contrato, saem também `analise.uso` (custo e
 * tokens da chamada, interno por definição do contrato revisto em 10/12) e
 * `analise.resumo_whatsapp`: é o texto da mensagem do grupo interno e pode
 * citar as pausas sugeridas; a página não o usa em nenhuma versão.
 *
 * Desde 11/12/2026 (Fernanda, transmitida pelo Flávio: "retirar essas análises
 * genéricas do relatório para o cliente... manter isso só no relatório interno"),
 * NENHUM texto escrito pela análise sai na versão do cliente: resumo da semana,
 * "por que funcionou", "o que produzir", texto das peças sem dado e a data da
 * análise (o post orgânico que vale virar anúncio fica, decisão do PO para a Avlon). O cliente vê os números, os destaques (só as
 * peças) e o glossário. O aviso técnico de miniatura também é interno.
 */
import type { AnaliseCriativos, DadosCriativos } from './tipos';

export const CAMPOS_INTERNOS = ['sugestao', 'pausar_substituir', 'notas_internas', 'pausa', 'resumo_whatsapp', 'uso', 'verba_concentrada', 'pausado'] as const;

/** Sinais que só a equipe vê (11/12/2026): "verba concentrada" fala do que a Dácora ajusta. */
export const SINAIS_INTERNOS = ['verba_concentrada'] as const;

export const PUBLICOS_PARA_O_CLIENTE =
  'Público novo: conjuntos que buscam quem ainda não conhece a marca. Quem já conhece a marca: quem visitou o perfil ou o site ou já comprou.';

/** Textos escritos pela análise: só a equipe lê (11/12/2026). */
/* O post orgânico que vale virar anúncio continua chegando ao cliente: decisão própria do PO
   para a Avlon ("o cliente também precisa", 11/12/2026). */
export const TEXTOS_DA_ANALISE = ['resumo_semana', 'o_que_produzir', 'sem_dado', 'gerada_em'] as const;

export function dadosDoCliente(dados: DadosCriativos): DadosCriativos {
  const copia = structuredClone(dados);
  if (Array.isArray(copia.pecas)) {
    for (const peca of copia.pecas) {
      if (!peca || typeof peca !== 'object') continue;
      delete peca.sugestao;
      /* "Pausado" fala do que a Dácora operou na conta (11/12/2026): só a equipe vê. */
      delete peca.pausado;
      /* Motivo técnico ("a imagem da Meta não pôde ser guardada"): o cliente vê só "sem imagem". */
      delete peca.motivo_sem_miniatura;
      if (Array.isArray(peca.sinais)) {
        peca.sinais = peca.sinais.filter(s => !(SINAIS_INTERNOS as readonly string[]).includes(s?.tipo));
      }
    }
  }
  if (copia.criterios && typeof copia.criterios === 'object') {
    delete copia.criterios.pausa;
    delete copia.criterios.verba_concentrada;
    /* A explicação interna dos públicos traz ressalvas que diminuem o resultado
       ("inclui gente que compraria de qualquer jeito"): o cliente lê só a definição. */
    if (copia.criterios.publicos) copia.criterios.publicos = PUBLICOS_PARA_O_CLIENTE;
  }
  return copia;
}

export function analiseDoCliente(analise: AnaliseCriativos | null): AnaliseCriativos | null {
  if (!analise || typeof analise !== 'object') return null;
  const copia = structuredClone(analise);
  delete copia.pausar_substituir;
  delete copia.notas_internas;
  delete copia.resumo_whatsapp;
  delete copia.uso;
  for (const campo of TEXTOS_DA_ANALISE) delete copia[campo];
  copia.destaques = Array.isArray(copia.destaques)
    ? copia.destaques.map(d => ({ anuncio_id: d?.anuncio_id }))
    : [];
  return copia;
}
