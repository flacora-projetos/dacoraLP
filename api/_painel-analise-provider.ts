export type ProvedorAnalise = 'deepseek' | 'sonnet' | 'haiku';
export type ModoAnalise = 'automatico' | 'deepseek_flash' | 'deepseek_pro' | 'sonnet' | 'haiku';
type ModeloDeepSeek = 'flash' | 'pro';
type ModeloAnthropic = 'sonnet' | 'haiku';
type EtapaRoteamento = ModeloDeepSeek | ModeloAnthropic;

type UsoModelo = {
  entrada?: number;
  saida?: number;
  total?: number;
  cacheEntrada?: number;
  raciocinio?: number;
  custoUsd?: number;
};

type FalhaProvider = {
  motivo: string;
  finishReason?: string;
  statusHttp?: number;
};

type RespostaProvider =
  | { ok: true; provider: ProvedorAnalise; modelo: string; texto: string; finishReason: string; uso?: UsoModelo }
  | { ok: false; provider: ProvedorAnalise; modelo: string; falha: FalhaProvider; uso?: UsoModelo };

export type PedidoAnaliseAssistida<T> = {
  operacao: 'introducao' | 'secoes';
  modo?: ModoAnalise;
  system: string;
  conteudo: string;
  interpretar: (texto: string) => T | null;
};

export type ResultadoAnaliseAssistida<T> =
  | { ok: true; provider: ProvedorAnalise; modelo: string; modeloAuditavel: string; resultado: T; finishReason: string; uso?: UsoModelo }
  | { ok: false; status: number; erro: string; mensagem: string };

type Dependencias = {
  fetch?: typeof fetch;
  timeoutMs?: number;
  agora?: () => number;
  telemetria?: (evento: Record<string, unknown>) => void;
};

const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';
const SONNET_URL = 'https://api.anthropic.com/v1/messages';
const DEEPSEEK_MAX_TOKENS_PADRAO = 16_384;
const SONNET_MAX_TOKENS_PADRAO = 16_000;
/**
 * Haiku 5.5 — primeiro degrau desde 10/10/2026, por decisão do PO ("ja troca sem o
 * teste, confio no Haiku 5.5"; registro em OpenClaw-Dacora/cerebro/decisoes/
 * 2026-10-10-haiku-5-5-nos-agentes.md). Custa US$ 0,10 / 0,50 por milhão de tokens
 * até 100 mil de entrada.
 *
 * ⚠️ Ele PENSA por padrão e o pensamento conta no teto de saída: o teto é largo e o
 * `effort` vai baixo, pela mesma razão que a redação do DeepSeek roda sem thinking
 * (latência dentro do prazo da função). O texto se lê pelo tipo do bloco, porque o
 * primeiro bloco pode ser pensamento.
 */
const HAIKU_MODELO_PADRAO = 'claude-haiku-5-5';
const HAIKU_MAX_TOKENS_PADRAO = 16_000;
const HAIKU_EFFORT_PADRAO = 'low';
const NIVEIS_EFFORT = new Set(['low', 'medium', 'high']);
const TIMEOUT_MS_PADRAO = 50_000;
/**
 * Etapas que a cadeia SABE executar. Separada da ordem padrão de propósito: sem
 * essa separação, uma etapa fora do padrão declarada em
 * `MONTHLY_REPORT_ANALYSIS_PROVIDER_ORDER` seria tratada como nome inválido e a
 * ordem inteira cairia no padrão EM SILÊNCIO.
 */
const ETAPAS_SUPORTADAS: EtapaRoteamento[] = ['haiku', 'flash', 'pro', 'sonnet'];

/**
 * ⚠️ **O `pro` SAIU DO PADRÃO EM 10/09/2026 porque deixou de ser um modelo
 * diferente do `flash`, não por custo nem por qualidade.** A DeepSeek anunciou
 * o fim do V4 Pro para 14/09/2026 12:00 (Pequim): toda requisição ao Pro passa
 * a ser atendida pelo V4.1 Flash e cobrada como Flash. A cadeia viraria
 * `flash -> flash -> sonnet` — o degrau do meio gastando uma tentativa para
 * repetir o MESMO modelo com o MESMO pedido, e a auditoria registrando
 * `deepseek-v4-pro` para uma resposta que não veio do Pro.
 *
 * ⚠️ **A consequência de manter era a pior das duas:** repetição não é segunda
 * chance, então a subida ao Sonnet aconteceria com a mesma frequência, só mais
 * devagar e pagando uma chamada a mais no caminho.
 *
 * ⚠️ **MEDIDO em 10/09/2026 contra a API viva:** `api.deepseek.com/models`
 * devolve apenas `deepseek-flash` e `deepseek-v4-pro`; o id `deepseek-v4-flash`
 * ainda responde mas se identifica como `deepseek-flash`, um nome SEM VERSÃO, e
 * `deepseek-v4.1-flash` é RECUSADO. Não existe id versionado do Flash para
 * fixar — a etapa rápida troca de modelo sem ninguém declarar, e o campo
 * auditável guarda o nome pedido, nunca a versão que atendeu.
 *
 * O `pro` continua SUPORTADO: volta pela ordem no ambiente, e o modo manual
 * `deepseek_pro` continua alcançando-o direto para comparação isolada.
 */
/**
 * Desde 10/10/2026 o Haiku 5.5 abre a cadeia e o DeepSeek Flash vira a reserva — de
 * OUTRO fornecedor, que é o único jeito de o segundo degrau significar alguma coisa.
 * O Sonnet continua suportado pela ordem no ambiente e pelo modo manual.
 */
const ORDEM_PADRAO: EtapaRoteamento[] = ['haiku', 'flash'];

function inteiroDoEnv(nome: string, padrao: number, minimo: number, maximo: number): number {
  const valor = Number(process.env[nome]);
  return Number.isInteger(valor) && valor >= minimo && valor <= maximo ? valor : padrao;
}

function provedorPrimario(): ProvedorAnalise {
  return String(process.env.MONTHLY_REPORT_ANALYSIS_PRIMARY_PROVIDER ?? 'deepseek').trim().toLowerCase() === 'sonnet'
    ? 'sonnet'
    : 'deepseek';
}

function ordemConfigurada(): EtapaRoteamento[] {
  if (provedorPrimario() === 'sonnet') return ['sonnet'];
  const configurada = String(process.env.MONTHLY_REPORT_ANALYSIS_PROVIDER_ORDER ?? '').trim();
  if (!configurada) return ORDEM_PADRAO;
  const permitidas = new Set<EtapaRoteamento>(ETAPAS_SUPORTADAS);
  const etapas = configurada.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean) as EtapaRoteamento[];
  if (etapas.length === 0 || etapas.some((etapa) => !permitidas.has(etapa)) || new Set(etapas).size !== etapas.length) return ORDEM_PADRAO;
  return etapas;
}

const ROTULOS_DA_ORDEM: Record<EtapaRoteamento, string> = {
  sonnet: 'Claude Sonnet',
  haiku: 'Claude Haiku 5.5',
  flash: 'DeepSeek Flash',
  pro: 'DeepSeek Pro',
};

export function rotuloModoAutomatico(): string {
  return `Automático (${ordemConfigurada().map((etapa) => ROTULOS_DA_ORDEM[etapa]).join(' → ')})`;
}

function ordemDoModo(modo: ModoAnalise): EtapaRoteamento[] {
  if (modo === 'deepseek_flash') return ['flash'];
  if (modo === 'deepseek_pro') return ['pro'];
  if (modo === 'sonnet') return ['sonnet'];
  if (modo === 'haiku') return ['haiku'];
  return ordemConfigurada();
}

function configuracaoDeepSeek(etapa: ModeloDeepSeek) {
  const prefixo = etapa === 'flash' ? 'FLASH' : 'PRO';
  return {
    modelo: String(process.env[`MONTHLY_REPORT_ANALYSIS_DEEPSEEK_${prefixo}_MODEL`] ?? '').trim(),
    maxTokens: inteiroDoEnv(`MONTHLY_REPORT_ANALYSIS_DEEPSEEK_${prefixo}_MAX_TOKENS`, DEEPSEEK_MAX_TOKENS_PADRAO, 4_096, 65_536),
  };
}

function modeloSonnet(operacao: PedidoAnaliseAssistida<unknown>['operacao']): string {
  return String(
    operacao === 'secoes'
      ? process.env.ANTHROPIC_MODEL_RA3 ?? process.env.ANTHROPIC_MODEL_RA2 ?? ''
      : process.env.ANTHROPIC_MODEL_RA2 ?? '',
  ).trim();
}

function configuracaoHaiku() {
  const modelo = String(process.env.MONTHLY_REPORT_ANALYSIS_HAIKU_MODEL ?? '').trim() || HAIKU_MODELO_PADRAO;
  const effortBruto = String(process.env.MONTHLY_REPORT_ANALYSIS_HAIKU_EFFORT ?? '').trim().toLowerCase();
  return {
    modelo,
    maxTokens: inteiroDoEnv('MONTHLY_REPORT_ANALYSIS_HAIKU_MAX_TOKENS', HAIKU_MAX_TOKENS_PADRAO, 4_096, 64_000),
    effort: NIVEIS_EFFORT.has(effortBruto) ? effortBruto : HAIKU_EFFORT_PADRAO,
  };
}

function usoDeepSeek(bruto: any): UsoModelo | undefined {
  if (!bruto || typeof bruto !== 'object') return undefined;
  const uso: UsoModelo = {};
  if (Number.isFinite(bruto.prompt_tokens)) uso.entrada = bruto.prompt_tokens;
  if (Number.isFinite(bruto.completion_tokens)) uso.saida = bruto.completion_tokens;
  if (Number.isFinite(bruto.total_tokens)) uso.total = bruto.total_tokens;
  if (Number.isFinite(bruto.prompt_cache_hit_tokens)) uso.cacheEntrada = bruto.prompt_cache_hit_tokens;
  if (Number.isFinite(bruto.completion_tokens_details?.reasoning_tokens)) uso.raciocinio = bruto.completion_tokens_details.reasoning_tokens;
  if (Number.isFinite(bruto.cost)) uso.custoUsd = bruto.cost;
  else if (Number.isFinite(bruto.total_cost)) uso.custoUsd = bruto.total_cost;
  return Object.keys(uso).length > 0 ? uso : undefined;
}

function usoSonnet(bruto: any): UsoModelo | undefined {
  if (!bruto || typeof bruto !== 'object') return undefined;
  const uso: UsoModelo = {};
  if (Number.isFinite(bruto.input_tokens)) uso.entrada = bruto.input_tokens;
  if (Number.isFinite(bruto.output_tokens)) uso.saida = bruto.output_tokens;
  if (Number.isFinite(uso.entrada) && Number.isFinite(uso.saida)) uso.total = uso.entrada! + uso.saida!;
  if (Number.isFinite(bruto.cache_read_input_tokens)) uso.cacheEntrada = bruto.cache_read_input_tokens;
  return Object.keys(uso).length > 0 ? uso : undefined;
}

async function comTimeout(
  fetchFn: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchFn(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function chamarDeepSeek(
  pedido: PedidoAnaliseAssistida<unknown>,
  etapa: ModeloDeepSeek,
  condensar: boolean,
  deps: Required<Pick<Dependencias, 'fetch' | 'timeoutMs'>>,
): Promise<RespostaProvider> {
  const apiKey = String(process.env.MONTHLY_REPORT_ANALYSIS_DEEPSEEK_API_KEY ?? '').trim();
  const { modelo, maxTokens } = configuracaoDeepSeek(etapa);
  if (!apiKey || !modelo) return { ok: false, provider: 'deepseek', modelo: modelo || 'nao_configurado', falha: { motivo: 'configuracao_indisponivel' } };
  const system = condensar
    ? `${pedido.system}\n\nA tentativa anterior alcançou o limite de saída. Refaça desde o início de forma mais condensada, preserve todos os itens obrigatórios e encerre a resposta completa.`
    : pedido.system;
  try {
    const resposta = await comTimeout(deps.fetch, DEEPSEEK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: modelo,
        max_tokens: maxTokens,
        thinking: { type: 'disabled' },
        messages: [{ role: 'system', content: system }, { role: 'user', content: pedido.conteudo }],
      }),
    }, deps.timeoutMs);
    if (!resposta.ok) return { ok: false, provider: 'deepseek', modelo, falha: { motivo: 'http', statusHttp: resposta.status } };
    const corpo = await resposta.json() as any;
    const escolha = Array.isArray(corpo?.choices) ? corpo.choices[0] : null;
    const finishReason = typeof escolha?.finish_reason === 'string' ? escolha.finish_reason : 'desconhecido';
    const texto = typeof escolha?.message?.content === 'string' ? escolha.message.content.trim() : '';
    const uso = usoDeepSeek(corpo?.usage);
    if (finishReason !== 'stop') return { ok: false, provider: 'deepseek', modelo, falha: { motivo: 'finish_reason', finishReason }, uso };
    if (!texto) return { ok: false, provider: 'deepseek', modelo, falha: { motivo: 'resposta_vazia', finishReason }, uso };
    return { ok: true, provider: 'deepseek', modelo, texto, finishReason, uso };
  } catch (erro) {
    return { ok: false, provider: 'deepseek', modelo, falha: { motivo: erro instanceof Error && erro.name === 'AbortError' ? 'timeout' : 'rede_ou_resposta_invalida' } };
  }
}

async function chamarAnthropic(
  pedido: PedidoAnaliseAssistida<unknown>,
  etapa: ModeloAnthropic,
  condensar: boolean,
  deps: Required<Pick<Dependencias, 'fetch' | 'timeoutMs'>>,
): Promise<RespostaProvider> {
  const apiKey = String(process.env.ANTHROPIC_API_KEY ?? '').trim();
  const haiku = etapa === 'haiku' ? configuracaoHaiku() : null;
  const modelo = haiku ? haiku.modelo : modeloSonnet(pedido.operacao);
  const familia = haiku ? /^claude-haiku-/i : /^claude-sonnet-/i;
  const provider: ProvedorAnalise = etapa;
  if (!apiKey || !familia.test(modelo)) return { ok: false, provider, modelo: modelo || 'nao_configurado', falha: { motivo: 'configuracao_indisponivel' } };
  const maxTokens = haiku
    ? haiku.maxTokens
    // Piso de 8.000 (18/12/2026): o Sonnet 5 pensa e o pensamento gasta o teto. A Vercel
    // tinha a variável em 4.000, e com ela as seções batiam no teto sem salvar nada;
    // valor abaixo do piso é ignorado e vale o padrão.
    : inteiroDoEnv('MONTHLY_REPORT_ANALYSIS_SONNET_MAX_TOKENS', SONNET_MAX_TOKENS_PADRAO, 8_000, 16_384);
  const system = condensar
    ? `${pedido.system}\n\nA tentativa anterior alcançou o limite de saída. Refaça desde o início de forma mais condensada, preserve todos os itens obrigatórios e encerre a resposta completa.`
    : pedido.system;
  const corpoPedido: Record<string, unknown> = { model: modelo, max_tokens: maxTokens, system, messages: [{ role: 'user', content: pedido.conteudo }] };
  corpoPedido.output_config = { effort: haiku ? haiku.effort : 'low' };
  try {
    const resposta = await comTimeout(deps.fetch, SONNET_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(corpoPedido),
    }, deps.timeoutMs);
    if (!resposta.ok) return { ok: false, provider, modelo, falha: { motivo: 'http', statusHttp: resposta.status } };
    const corpo = await resposta.json() as any;
    const finishReason = typeof corpo?.stop_reason === 'string' ? corpo.stop_reason : 'desconhecido';
    const uso = usoSonnet(corpo?.usage);
    if (finishReason !== 'end_turn') return { ok: false, provider, modelo, falha: { motivo: 'finish_reason', finishReason }, uso };
    const texto = (Array.isArray(corpo?.content) ? corpo.content : [])
      .filter((bloco: any) => bloco?.type === 'text' && typeof bloco.text === 'string')
      .map((bloco: any) => bloco.text.trim())
      .filter(Boolean)
      .join('\n\n');
    if (!texto) return { ok: false, provider, modelo, falha: { motivo: 'resposta_vazia', finishReason }, uso };
    return { ok: true, provider, modelo, texto, finishReason, uso };
  } catch (erro) {
    return { ok: false, provider, modelo, falha: { motivo: erro instanceof Error && erro.name === 'AbortError' ? 'timeout' : 'rede_ou_resposta_invalida' } };
  }
}

function eventoDaTentativa(
  resposta: RespostaProvider,
  pedido: PedidoAnaliseAssistida<unknown>,
  tentativa: number,
  latenciaMs: number,
  fallbackMotivo?: string,
) {
  if (resposta.ok === false) {
    return {
      evento: 'monthly_report_analysis_provider_attempt',
      operacao: pedido.operacao,
      tentativa,
      providerTentado: resposta.provider,
      modelo: resposta.modelo,
      finishReason: resposta.falha.finishReason ?? null,
      latenciaMs,
      uso: resposta.uso ?? null,
      resultado: 'falha',
      motivo: resposta.falha.motivo,
      statusHttp: resposta.falha.statusHttp ?? null,
      fallbackMotivo: fallbackMotivo ?? null,
    };
  }
  return {
    evento: 'monthly_report_analysis_provider_attempt',
    operacao: pedido.operacao,
    tentativa,
    providerTentado: resposta.provider,
    modelo: resposta.modelo,
    finishReason: resposta.finishReason,
    latenciaMs,
    uso: resposta.uso ?? null,
    resultado: 'completo',
    motivo: null,
    statusHttp: null,
    fallbackMotivo: fallbackMotivo ?? null,
  };
}

export async function gerarAnaliseAssistida<T>(
  pedido: PedidoAnaliseAssistida<T>,
  dependencias: Dependencias = {},
): Promise<ResultadoAnaliseAssistida<T>> {
  const fetchFn = dependencias.fetch ?? fetch;
  const timeoutMs = dependencias.timeoutMs ?? inteiroDoEnv('MONTHLY_REPORT_ANALYSIS_PROVIDER_TIMEOUT_MS', TIMEOUT_MS_PADRAO, 5_000, 90_000);
  const agora = dependencias.agora ?? Date.now;
  const telemetria = dependencias.telemetria ?? ((evento: Record<string, unknown>) => console.info(JSON.stringify(evento)));
  const deps = { fetch: fetchFn, timeoutMs };
  const modo = pedido.modo ?? 'automatico';
  const ordem = ordemDoModo(modo);
  let tentativa = 0;
  let motivoFallback: string | undefined;

  for (const etapa of ordem) {
    const provider: ProvedorAnalise = etapa === 'sonnet' || etapa === 'haiku' ? etapa : 'deepseek';
    // Uma condensação para quem bate no teto: DeepSeek e Haiku (o pensamento do
    // Haiku gasta o mesmo teto). O Sonnet segue com uma tentativa só.
    const maxTentativas = provider === 'sonnet' ? 1 : 2;
    for (let indice = 0; indice < maxTentativas; indice += 1) {
      tentativa += 1;
      const inicio = agora();
      const resposta = provider === 'deepseek'
        ? await chamarDeepSeek(pedido, etapa as ModeloDeepSeek, indice === 1, deps)
        : await chamarAnthropic(pedido, etapa as ModeloAnthropic, indice === 1, deps);
      const latenciaMs = Math.max(0, agora() - inicio);
      telemetria({ ...eventoDaTentativa(resposta, pedido, tentativa, latenciaMs, motivoFallback), modoSelecionado: modo });

      if (resposta.ok === true) {
        const resultado = pedido.interpretar(resposta.texto);
        if (resultado !== null) {
          telemetria({
            evento: 'monthly_report_analysis_provider_final',
            operacao: pedido.operacao,
            modoSelecionado: modo,
            providerFinal: resposta.provider,
            modelo: resposta.modelo,
            finishReason: resposta.finishReason,
            latenciaMs,
            uso: resposta.uso ?? null,
            fallbackMotivo: motivoFallback ?? null,
          });
          return { ok: true, provider: resposta.provider, modelo: resposta.modelo, modeloAuditavel: `${modo}/${resposta.provider}/${resposta.modelo}`, resultado, finishReason: resposta.finishReason, uso: resposta.uso };
        }
        motivoFallback = `${provider}:${resposta.modelo}:resposta_incompleta`;
        telemetria({ evento: 'monthly_report_analysis_provider_validation', operacao: pedido.operacao, modoSelecionado: modo, providerTentado: provider, modelo: resposta.modelo, resultado: 'incompleto', fallbackMotivo: motivoFallback });
        break;
      }

      const falha = resposta.falha;
      motivoFallback = `${provider}:${resposta.modelo}:${falha.motivo}${falha.finishReason ? `:${falha.finishReason}` : ''}`;
      const bateuNoTeto = falha.motivo === 'finish_reason'
        && ((provider === 'deepseek' && falha.finishReason === 'length') || (provider === 'haiku' && falha.finishReason === 'max_tokens'));
      const deveCondensar = provider !== 'sonnet' && indice === 0 && bateuNoTeto;
      if (!deveCondensar) break;
    }
  }

  telemetria({ evento: 'monthly_report_analysis_provider_final', operacao: pedido.operacao, modoSelecionado: modo, providerFinal: null, resultado: 'falha_cadeia', fallbackMotivo: motivoFallback ?? null });
  return {
    ok: false,
    status: 502,
    erro: 'analise_indisponivel',
    mensagem: 'Nenhum provedor encerrou uma sugestão completa. Nenhum texto foi salvo; tente novamente.',
  };
}
