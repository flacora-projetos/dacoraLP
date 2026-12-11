/**
 * Tipos do painel semanal de criativos — espelho do contrato v1 em
 * `OpenClaw-Dacora/docs/FRENTE_PAINEL_CRIATIVOS_2026-12-10.md`.
 *
 * O OpenClaw grava `dados` e `analise`; o portal só lê. Ausência de métrica é
 * `null` (nunca 0) e a página mostra "—".
 */

/**
 * `id` é texto OPACO (ex.: `vendas`, `checkout`, `trafego_site__link_click`):
 * a página nunca tem lista fixa de grupos e usa sempre os rótulos do próprio
 * grupo. `categoria` diz a família (vendas, leads, checkout, engajamento,
 * mensagens, trafego_perfil, trafego_site, outros).
 */
export interface GrupoCriativos {
  id: string;
  categoria?: string;
  rotulo: string;
  resultado: { chave: string; rotulo: string; custo_rotulo: string };
  investimento: number | null;
  resultados: number | null;
  receita?: number | null;
  custo_medio_por_resultado: number | null;
  ctr_medio: number | null;
  cpc_medio: number | null;
}

export interface MetricasPeca {
  investimento: number | null;
  impressoes: number | null;
  cliques: number | null;
  ctr: number | null;
  cpc: number | null;
  resultados: number | null;
  custo_por_resultado: number | null;
  receita?: number | null;
  roas?: number | null;
}

export interface SugestaoPeca {
  acao: 'pausar' | string;
  motivo: string;
  criterio: string;
  /** Gravado pelo OpenClaw desde a fase 2 (11/12/2026); ausente em semanas anteriores. */
  numero?: number;
}

export interface PecaCriativa {
  anuncio_id: string;
  nome: string;
  campanha: string;
  conjunto: string;
  grupo: string;
  formato: 'imagem' | 'video' | 'carrossel' | 'desconhecido' | string;
  miniatura: { src: string; alt: string } | null;
  motivo_sem_miniatura: string | null;
  idade: { dias: number | null; faixa: string | null } | null;
  metricas: MetricasPeca;
  situacao: 'com_dado' | 'sem_dado';
  /** Só na versão interna: a rota do portal remove na versão do cliente. */
  sugestao?: SugestaoPeca | null;
}

export interface DadosCriativos {
  versao: 1;
  cliente: { slug: string; nome: string };
  periodo: { inicio: string; fim: string; rotulo: string };
  moeda: string;
  fonte: string;
  resumo: { investimento: number | null; anuncios: number; com_dado: number; sem_dado: number };
  grupos: GrupoCriativos[];
  pecas: PecaCriativa[];
  criterios: {
    dado_suficiente: string;
    /** Só na versão interna. */
    pausa?: string;
    provisorio: boolean;
  };
  avisos: string[];
}

export interface AnaliseCriativos {
  modelo: string;
  gerada_em: string;
  resumo_semana: string;
  destaques: Array<{ anuncio_id: string; por_que: string }>;
  o_que_produzir: string[];
  sem_dado: string;
  /** Só na versão interna. */
  pausar_substituir?: Array<{ anuncio_id: string; por_que: string; substituir_por: string }>;
  /** Só na versão interna. */
  notas_internas?: string;
  /** Texto do grupo interno do WhatsApp: não sai na versão do cliente. */
  resumo_whatsapp?: string;
  /** Custo e tokens da chamada. Interno: não sai na versão do cliente. */
  uso?: Record<string, unknown>;
}

export type VersaoPainel = 'interna' | 'cliente';

export interface SemanaListada {
  semana_inicio: string;
  semana_fim: string;
}

/** O que a rota `/api/criativos-painel` devolve com status 200. */
export interface RespostaPainelCriativos {
  versao: VersaoPainel;
  cliente: { slug: string; nome: string };
  semanas: SemanaListada[];
  semana: {
    semana_inicio: string;
    semana_fim: string;
    dados: DadosCriativos;
    analise: AnaliseCriativos | null;
  };
}
