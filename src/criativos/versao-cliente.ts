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
 * Desde 11/12/2026 a versão do cliente não leva NENHUM texto da análise escrita
 * (resumo, "por que funcionou", "o que produzir", peças sem dado, orgânico que
 * vale virar anúncio): Fernanda, transmitida pelo Flávio — "retirar essas
 * análises genéricas do relatório para o cliente", "manter isso só no relatório
 * interno", "para o cliente, mantém o básico". O cliente vê só os números.
 * O glossário de públicos vai sem a ressalva interna e o aviso técnico de
 * miniatura também é interno.
 */
import type { AnaliseCriativos, DadosCriativos } from './tipos';

export const CAMPOS_INTERNOS = ['sugestao', 'pausar_substituir', 'notas_internas', 'pausa', 'resumo_whatsapp', 'uso', 'verba_concentrada', 'pausado'] as const;

/** Sinais que só a equipe vê (11/12/2026): "verba concentrada" fala do que a Dácora ajusta. */
export const SINAIS_INTERNOS = ['verba_concentrada'] as const;

export const PUBLICOS_PARA_O_CLIENTE =
  'Público novo: conjuntos que buscam quem ainda não conhece a marca. Quem já conhece a marca: quem visitou o perfil ou o site ou já comprou.';

/** Marcações que a equipe põe nos nomes dos anúncios ("[03/12] ❌"): o cliente não as vê (11/12/2026). */
const MARCAS_INTERNAS = /[\u274C\u2705\u2714\u2716\u26D4\u26A0\u{1F6AB}\u{1F534}\u{1F7E2}\u{1F7E1}\u{1F7E0}\u{1F535}]\uFE0F?/gu;

export function semMarcasInternas(nome: string): string {
  if (typeof nome !== 'string') return nome;
  const limpo = nome.replace(MARCAS_INTERNAS, '').replace(/\s{2,}/g, ' ').trim();
  return limpo || nome;
}

export function dadosDoCliente(dados: DadosCriativos): DadosCriativos {
  const copia = structuredClone(dados);
  /* Cliente que decidiu ver a verba concentrada (Osiris, 22/12/2026, GO do PO: é a pergunta do
     Melko, "não consegue saber como performa"): o sinal e a explicação ficam. Só o valor `true`
     libera; a marca em si não vai ao cliente. */
  const veVerbaConcentrada = copia.versao_do_cliente?.verba_concentrada === true;
  delete copia.versao_do_cliente;
  const sinaisInternos = (SINAIS_INTERNOS as readonly string[]).filter(s => !(veVerbaConcentrada && s === 'verba_concentrada'));
  if (Array.isArray(copia.pecas)) {
    for (const peca of copia.pecas) {
      if (!peca || typeof peca !== 'object') continue;
      delete peca.sugestao;
      peca.nome = semMarcasInternas(peca.nome);
      if (peca.miniatura && typeof peca.miniatura.alt === 'string') peca.miniatura.alt = semMarcasInternas(peca.miniatura.alt);
      if (typeof peca.conjunto === 'string') peca.conjunto = semMarcasInternas(peca.conjunto);
      if (Array.isArray(peca.publicos)) for (const p of peca.publicos) if (p && typeof p.conjunto === 'string') p.conjunto = semMarcasInternas(p.conjunto);
      /* "Pausado" fala do que a Dácora operou na conta (11/12/2026): só a equipe vê. */
      delete peca.pausado;
      /* Motivo técnico ("a imagem da Meta não pôde ser guardada"): o cliente vê só "sem imagem". */
      delete peca.motivo_sem_miniatura;
      if (Array.isArray(peca.sinais)) {
        peca.sinais = peca.sinais.filter(s => !sinaisInternos.includes(s?.tipo));
      }
    }
  }
  if (copia.anotacoes && Array.isArray(copia.anotacoes.pecas)) {
    for (const item of copia.anotacoes.pecas) if (item) item.nome = semMarcasInternas(item.nome);
  }
  if (copia.criterios && typeof copia.criterios === 'object') {
    delete copia.criterios.pausa;
    if (!veVerbaConcentrada) delete copia.criterios.verba_concentrada;
    /* A explicação interna dos públicos traz ressalvas que diminuem o resultado
       ("inclui gente que compraria de qualquer jeito"): o cliente lê só a definição. */
    if (copia.criterios.publicos) copia.criterios.publicos = PUBLICOS_PARA_O_CLIENTE;
  }
  return copia;
}

/** A análise escrita é só da equipe (11/12/2026): o cliente recebe sempre `null`. */
export function analiseDoCliente(_analise: AnaliseCriativos | null): AnaliseCriativos | null {
  return null;
}
