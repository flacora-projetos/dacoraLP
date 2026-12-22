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
  /** Números da janela de julgamento (cliente com `janela_dias`; Dr. Lucas, 11/12/2026). */
  janela?: { dias: number; investimento: number | null; resultados: number | null; custo_medio_por_resultado: number | null };
  /** Público novo × quem já conhece a marca, calculado pelo OpenClaw (11/12/2026, Aphase). Opcional. */
  publicos?: LadoDoPublico[];
}

export interface LadoDoPublico {
  id: 'novo' | 'base' | 'nao_identificado' | string;
  rotulo: string;
  anuncios: number;
  investimento: number | null;
  resultados: number | null;
  custo_por_resultado: number | null;
  receita?: number | null;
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
  /** Impressões ÷ pessoas alcançadas na semana (11/12/2026). */
  frequencia?: number | null;
  /** Fatia da verba do grupo (0 a 1), só em cliente com sinais ligados. */
  fatia_da_verba?: number | null;
}

/**
 * Sinal decidido pelo OpenClaw (11/12/2026, Hannover). `verba_concentrada` é só da
 * versão interna: a rota remove na versão do cliente. `cansaco` aparece nas duas.
 */
export interface SinalPeca {
  tipo: 'verba_concentrada' | 'cansaco' | string;
  texto: string;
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
  /** Só em cliente com sinais ligados (config/painel-criativos.json do OpenClaw). */
  sinais?: SinalPeca[];
  /** Só na versão interna: a rota do portal remove na versão do cliente. */
  sugestao?: SugestaoPeca | null;
  /** Peça no ar há poucos dias (Avlon, 11/12/2026): não é julgada. */
  estreante?: boolean;
  /** Linha de produto achada pelo nome (Avlon). */
  linha?: string | null;
  /** A mesma peça em vários públicos, juntada numa linha (Avlon). */
  publicos?: Array<{ anuncio_id: string; conjunto: string | null; investimento: number | null; resultados: number | null }>;
  /** Público do conjunto (cliente com públicos ligados). */
  publico?: 'novo' | 'base' | 'nao_identificado' | string;
  /** Pausado durante a semana (lido na Meta). Só na versão interna. */
  pausado?: boolean;
  /** Os mesmos números nos últimos N dias: é por eles que a peça foi julgada (cliente com janela). */
  metricas_janela?: Pick<MetricasPeca, 'investimento' | 'impressoes' | 'cliques' | 'ctr' | 'cpc' | 'resultados' | 'custo_por_resultado'>;
}

/** Contagem do que o cliente anotou sobre os contatos (retorno dele, nunca número da Meta). */
export interface CelulaAnotacoes {
  cidade: string;
  leads: number;
  anotados: number;
  agendou: number;
  agendou_nao_veio: number;
  conversou_sem_agendar: number;
  nao_respondeu: number;
  numero_errado: number;
  outra: number;
  /** null quando as abas da planilha não batem: nunca vira zero. */
  sem_anotacao: number | null;
}

export interface AnotacoesDeLeads {
  fonte: string;
  periodo: { inicio: string; fim: string };
  leads: number;
  anotados: number;
  ultima_anotacao: string | null;
  pecas: Array<{ nome: string; cidades: CelulaAnotacoes[] }>;
  avisos: string[];
}

/** Resumo por linha de produto (Avlon, 11/12/2026). */
export interface LinhaDeProduto {
  nome: string;
  investimento: number | null;
  anuncios: number;
  por_grupo: Array<{ grupo: string; rotulo: string | null; resultado_rotulo: string | null; investimento: number | null; resultados: number | null }>;
  lider_anuncio_id: string | null;
}

/** Instagram orgânico da semana (Avlon, 11/12/2026). */
export interface PostOrganico {
  id: string;
  tipo: string;
  data: string;
  titulo: string;
  link: string | null;
  miniatura: { src: string; alt: string } | null;
  metricas: {
    visualizacoes: number | null; alcance: number | null; interacoes: number | null; curtidas: number | null;
    comentarios: number | null; salvamentos: number | null; compartilhamentos: number | null;
  };
}

export interface DadosCriativos {
  versao: 1;
  cliente: { slug: string; nome: string };
  /** `tipo: 'mes'` no mês fechado (15/12/2026); ausente na semana. */
  periodo: { inicio: string; fim: string; rotulo: string; tipo?: 'semana' | 'mes' };
  moeda: string;
  fonte: string;
  resumo: { investimento: number | null; anuncios: number; com_dado: number; sem_dado: number; estreantes?: number };
  grupos: GrupoCriativos[];
  pecas: PecaCriativa[];
  criterios: {
    dado_suficiente: string;
    /** Só na versão interna. */
    pausa?: string;
    provisorio: boolean;
    /** Só na versão interna. */
    verba_concentrada?: string;
    cansaco?: string;
    /** Explicação de público novo × quem já conhece a marca. */
    publicos?: string;
    /** Explicação de finalização de compra, quando algum grupo mede isso. */
    finalizacao?: string;
    estreantes?: string;
    mesma_peca?: string;
    /** Grupos por cidade (Dr. Lucas). */
    cidade?: string;
    /** O que é o bloco de anotações. */
    anotacoes?: string;
  };
  /** O que o cliente decidiu ver além do padrão (Osiris, 22/12/2026: verba concentrada). Sai da cópia do cliente depois de lido. */
  versao_do_cliente?: { verba_concentrada?: boolean };
  linhas?: LinhaDeProduto[];
  organico?: { fonte: string; publicacoes: number; completo: boolean; criterio: string; posts: PostOrganico[] };
  /** Total da loja pelo Google Analytics: nunca se soma às compras da Meta. */
  loja?: { fonte: string; compras: number | null; receita: number | null; origem_facebook_instagram: { compras: number; receita: number } | null; explicacao: string };
  /** Janela de julgamento, quando o cliente tem uma (Dr. Lucas: 28 dias). */
  janela?: { dias: number; inicio: string | null; fim: string };
  /** O que o cliente anotou sobre os contatos do formulário. */
  anotacoes?: AnotacoesDeLeads;
  /** Conferência da medição dia a dia (11/12/2026). Os avisos já trazem o texto. */
  medicao?: { conferida: boolean; dias_com_falha: Array<{ dia: string; rotulo: string; gasto: number; registrados: number; esperado: number }> };
  avisos: string[];
}

export interface AnaliseCriativos {
  modelo: string;
  /* Os textos escritos pela análise só saem na versão interna (Fernanda, via Flávio,
     11/12/2026): na versão do cliente chegam ausentes; ver versao-cliente.ts. */
  gerada_em?: string;
  resumo_semana?: string;
  destaques: Array<{ anuncio_id: string; por_que?: string }>;
  o_que_produzir?: string[];
  sem_dado?: string;
  /** Posts orgânicos que valem virar anúncio (Avlon); o cliente vê. */
  organico_para_anuncio?: Array<{ post_id: string; por_que: string }>;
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
  /** Meses fechados (15/12/2026), mais recente primeiro; ausente em respostas antigas. */
  meses?: SemanaListada[];
  semana: {
    /** 'mes' quando o período aberto é um mês fechado. */
    tipo?: 'semana' | 'mes';
    semana_inicio: string;
    semana_fim: string;
    dados: DadosCriativos;
    analise: AnaliseCriativos | null;
  };
}
