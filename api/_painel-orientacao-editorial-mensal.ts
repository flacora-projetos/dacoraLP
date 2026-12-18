/**
 * Orientação de redação dos mensais (introdução e seções).
 *
 * 18/12/2026 — substitui a orientação de 08/12 a pedido da Fernanda, transmitido e
 * aprovado pelo PO: "resumir os números de uma forma que uma pessoa leiga entenda, e se
 * tiver alguma coisa relevante no contexto do que veio de registros da equipe ou de
 * grandes mudanças em campanhas, ele correlacionar com os números". Depois do ajuste do
 * Sonnet (teto largo), a orientação anterior, que pedia sazonalidade, concorrência e
 * oportunidades sem limite de tamanho, gerava introduções de 1.200 a 1.400 letras. O tom
 * otimista, construtivo e estratégico de 08/12 fica (PO, 18/12: "tem como deixar isso não?").
 *
 * O tamanho não depende só deste texto: `limitarFrases` corta no código o que passar
 * do máximo de frases, sem nova chamada à IA (pedido do PO: não gastar API com refação).
 */
export const MAX_FRASES_INTRODUCAO_MENSAL = 4;
export const MAX_FRASES_SECAO_MENSAL = 2;

export const ORIENTACAO_EDITORIAL_MENSAL = `Escreva para o dono do negócio, uma pessoa leiga em marketing digital. O trabalho é resumir os números do período de um jeito que ela entenda: o que aconteceu e o que isso significa para o negócio, em palavras simples. Evite jargão; se precisar citar uma métrica técnica (CPM, CTR, ROAS), diga em palavras o que ela mede. Mantenha o tom otimista, construtivo e estratégico da Dácora: valorize os avanços comprovados mesmo quando o resultado geral ficar abaixo do esperado e, ao tratar uma queda, diga o que está sendo acompanhado ou ajustado quando houver registro, sem esconder o problema.

Quando os registros da equipe ou uma grande mudança nas campanhas (campanha criada ou pausada, troca de criativo, mudança de investimento ou de público) ajudarem a explicar um número, faça essa ligação de forma explícita. Sem registro ou mudança que explique, não invente causa: descreva o resultado e, se houver só uma hipótese plausível, apresente-a como possibilidade. Quando uma queda vier de uma decisão registrada (corte de verba, pausa de campanha, mudança combinada com o cliente), diga que foi escolha e qual, e não a trate como perda de desempenho. Não atribua resultado a sazonalidade, concorrência, leilão ou condições do setor sem evidência no próprio relatório. Seja fiel aos dados e não repita números que a tabela já mostra sem acrescentar o que eles significam.

Comece pelo que mais importou para o negócio. Na introdução, escreva no máximo ${MAX_FRASES_INTRODUCAO_MENSAL} frases curtas, em um ou dois parágrafos. Em cada seção, escreva no máximo ${MAX_FRASES_SECAO_MENSAL} frases curtas, sem repetir a introdução. Frases além desse limite são descartadas automaticamente, então o essencial precisa vir primeiro.`;

const ABREVIACOES = /(?:^|\s)(?:Dr|Dra|Sr|Sra|Srta|Prof|Profa|Eng|Av|nº|n|p|pág|etc|vs|ex|aprox)\.$/i;

/**
 * Mantém as `maximo` primeiras frases, preservando quebras de parágrafo. Frase termina
 * em . ! ? ou … seguido de espaço e de maiúscula ou número; "R$ 1.284,90", "Dr. Fulano"
 * e ponto dentro de nome entre aspas no meio da frase não cortam.
 */
export function limitarFrases(texto: string, maximo: number): string {
  const limpo = texto.trim();
  let frases = 0;
  let inicio = 0;
  const fim = /[.!?…]["”')]*(\s+)(?=[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ0-9"“'(])/g;
  let achado: RegExpExecArray | null;
  while ((achado = fim.exec(limpo))) {
    const ate = achado.index + achado[0].length - achado[1].length;
    if (ABREVIACOES.test(limpo.slice(inicio, ate))) continue;
    frases += 1;
    if (frases >= maximo) return limpo.slice(0, ate).trim();
    inicio = achado.index + achado[0].length;
  }
  return limpo;
}
