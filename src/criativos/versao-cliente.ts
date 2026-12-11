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

export const CAMPOS_INTERNOS = ['sugestao', 'pausar_substituir', 'notas_internas', 'pausa', 'resumo_whatsapp', 'uso'] as const;

export function dadosDoCliente(dados: DadosCriativos): DadosCriativos {
  const copia = structuredClone(dados);
  if (Array.isArray(copia.pecas)) {
    for (const peca of copia.pecas) {
      if (peca && typeof peca === 'object') delete peca.sugestao;
    }
  }
  if (copia.criterios && typeof copia.criterios === 'object') delete copia.criterios.pausa;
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
