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
 */
import type { AnaliseCriativos, DadosCriativos } from './tipos';

export const CAMPOS_INTERNOS = ['sugestao', 'pausar_substituir', 'notas_internas', 'pausa', 'resumo_whatsapp', 'uso', 'verba_concentrada', 'pausado'] as const;

/** Sinais que só a equipe vê (11/12/2026): "verba concentrada" fala do que a Dácora ajusta. */
export const SINAIS_INTERNOS = ['verba_concentrada'] as const;

export function dadosDoCliente(dados: DadosCriativos): DadosCriativos {
  const copia = structuredClone(dados);
  if (Array.isArray(copia.pecas)) {
    for (const peca of copia.pecas) {
      if (!peca || typeof peca !== 'object') continue;
      delete peca.sugestao;
      /* "Pausado" fala do que a Dácora operou na conta (11/12/2026): só a equipe vê. */
      delete peca.pausado;
      if (Array.isArray(peca.sinais)) {
        peca.sinais = peca.sinais.filter(s => !(SINAIS_INTERNOS as readonly string[]).includes(s?.tipo));
      }
    }
  }
  if (copia.criterios && typeof copia.criterios === 'object') {
    delete copia.criterios.pausa;
    delete copia.criterios.verba_concentrada;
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
  return copia;
}
