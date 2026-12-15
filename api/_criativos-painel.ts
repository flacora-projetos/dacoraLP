/**
 * `GET /api/criativos-painel?chave=<cliente_slug>-<token>[&semana=AAAA-MM-DD | &mes=AAAA-MM]`
 * — painel semanal de criativos, leitura sem login. Desde 15/12/2026 a mesma tabela guarda
 * também o mês fechado (`tipo = 'mes'`); sem parâmetro abre a SEMANA mais recente.
 *
 * Contrato v1: `OpenClaw-Dacora/docs/FRENTE_PAINEL_CRIATIVOS_2026-12-10.md`.
 *
 * ⚠️ Mora em arquivo com `_` porque o plano da Vercel aceita no máximo 12
 * funções e já são 12 (ver AGENTS.md). Quem atende o endereço é a função
 * `relatorio-publico`, pelo encaminhamento `?formato=criativos` no
 * `vercel.json` (o mesmo caminho do PDF), e carrega este arquivo sob demanda.
 *
 * O token é credencial: só é lido aqui, nunca volta no JSON. Token do cliente
 * abre a versão do cliente, da qual se remove NO SERVIDOR tudo o que é interno
 * (`src/criativos/versao-cliente.ts`). Qualquer falha de identificação —
 * formato, token inexistente, slug que não bate, semana que não existe —
 * responde o MESMO 404, sem dizer por quê.
 */
import type { Request, Response } from 'express';
import { analiseDoCliente, dadosDoCliente } from '../src/criativos/versao-cliente.js';
import { criarAssinadorStoragePrivado } from './_storage-privado.js';

const TOKEN_VALIDO = /^[A-Za-z0-9_-]{32,128}$/;
/* O slug pode ter "_" mas nunca "-": o último "-" da chave separa slug e token. */
const SLUG_VALIDO = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const SEMANA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
const MES_VALIDO = /^\d{4}-(?:0[1-9]|1[0-2])$/;
const BUCKET = 'criativos-miniaturas';
const PREFIXO = `storage://${BUCKET}/`;
const VALIDADE_SEGUNDOS = 60 * 60;
const MAX_SEMANAS = 52;
const MAX_MESES = 24;

type Assinar = (caminhos: string[]) => Promise<Array<{ path?: string | null; signedUrl?: string | null; error?: string | null }>>;

export interface LeituraCriativos {
  status: number;
  corpo: Record<string, unknown>;
}

const INDISPONIVEL: LeituraCriativos = {
  status: 404,
  corpo: {
    erro: 'painel_indisponivel',
    mensagem: 'Este painel não está disponível. Peça um novo link à Dácora.',
  },
};

const FALHA: LeituraCriativos = {
  status: 502,
  corpo: {
    erro: 'leitura_indisponivel',
    mensagem: 'O painel está temporariamente indisponível. Tente novamente em instantes.',
  },
};

interface LinhaPainel {
  id: string;
  cliente_slug: string;
  cliente_nome: string;
  token_interno: string;
  token_cliente: string;
}

interface LinhaSemana {
  semana_inicio: string;
  semana_fim: string;
  tipo?: 'semana' | 'mes';
  dados?: any;
  analise?: any;
}

/**
 * `<slug>-<token>` cortado no ÚLTIMO "-" (contrato revisto em 10/12: token de
 * 64 hexadecimais, slug sem "-"). Formato inválido devolve null. A regex do
 * token continua a dos mensais, mais larga que o hexadecimal.
 */
export function separarChave(chave: string): { slug: string; token: string } | null {
  if (typeof chave !== 'string' || chave.length > 260) return null;
  const corte = chave.lastIndexOf('-');
  if (corte <= 0) return null;
  const slug = chave.slice(0, corte);
  const token = chave.slice(corte + 1);
  return SLUG_VALIDO.test(slug) && TOKEN_VALIDO.test(token) ? { slug, token } : null;
}

export async function atenderPainelCriativos(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET') return res.status(405).json({ erro: 'metodo_nao_permitido' });

  const parametros = new URL(req.url, 'https://criativos.dacora.local').searchParams;
  const chaves = parametros.getAll('chave');
  const semanas = parametros.getAll('semana');
  const meses = parametros.getAll('mes');
  if (chaves.length !== 1 || semanas.length > 1 || meses.length > 1 || (semanas.length && meses.length)) {
    return res.status(INDISPONIVEL.status).json(INDISPONIVEL.corpo);
  }
  const leitura = await lerPainelCriativos(chaves[0], semanas[0] ?? null, { mes: meses[0] ?? null });
  return res.status(leitura.status).json(leitura.corpo);
}

export async function lerPainelCriativos(
  chave: string,
  semanaPedida: string | null,
  opcoes: { assinar?: Assinar; mes?: string | null } = {},
): Promise<LeituraCriativos> {
  const separada = separarChave(chave);
  if (!separada) return INDISPONIVEL;
  const { slug, token } = separada;
  const mesPedido = opcoes.mes ?? null;
  if (semanaPedida !== null && !SEMANA_VALIDA.test(semanaPedida)) return INDISPONIVEL;
  if (mesPedido !== null && (!MES_VALIDO.test(mesPedido) || semanaPedida !== null)) return INDISPONIVEL;

  const urlSupabase = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const chaveDeServico = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!urlSupabase || !chaveDeServico) {
    console.error('[criativos-painel] Faltam URL ou service role no ambiente.');
    return { status: 503, corpo: FALHA.corpo };
  }
  const cabecalhos = { apikey: chaveDeServico, Authorization: `Bearer ${chaveDeServico}` };

  try {
    /* O token só tem [A-Za-z0-9_-]: seguro dentro do filtro `or=(...)`. */
    const respostaPainel = await fetch(
      `${urlSupabase}/rest/v1/criativos_paineis?or=(token_interno.eq.${token},token_cliente.eq.${token})` +
        '&select=id,cliente_slug,cliente_nome,token_interno,token_cliente&limit=2',
      { headers: cabecalhos },
    );
    if (!respostaPainel.ok) throw new Error(`painel HTTP ${respostaPainel.status}`);
    const linhas = (await respostaPainel.json()) as LinhaPainel[];
    if (!Array.isArray(linhas)) throw new Error('painel_invalido');

    /* O slug da URL tem de ser o do dono do token: um token válido com o slug
       de outro cliente não abre nada. */
    let painel: LinhaPainel | null = null;
    let versao: 'interna' | 'cliente' | null = null;
    for (const linha of linhas) {
      if (linha?.cliente_slug !== slug) continue;
      if (linha.token_interno === token) { painel = linha; versao = 'interna'; }
      else if (linha.token_cliente === token) { painel = linha; versao = 'cliente'; }
      if (painel) break;
    }
    if (!painel || !versao || typeof painel.id !== 'string') return INDISPONIVEL;

    /* Uma lista por tipo: o mês nunca entra na lista das semanas nem vira "a mais recente". */
    const listar = async (tipo: 'semana' | 'mes', limite: number) => {
      const resposta = await fetch(
        `${urlSupabase}/rest/v1/criativos_semanas?painel_id=eq.${encodeURIComponent(painel!.id)}&tipo=eq.${tipo}` +
          `&select=semana_inicio,semana_fim&order=semana_inicio.desc&limit=${limite}`,
        { headers: cabecalhos },
      );
      if (!resposta.ok) throw new Error(`${tipo} HTTP ${resposta.status}`);
      const lista = (await resposta.json()) as LinhaSemana[];
      if (!Array.isArray(lista)) throw new Error(`${tipo}_invalido`);
      return lista;
    };
    const listaSemanas = await listar('semana', MAX_SEMANAS);
    const listaMeses = await listar('mes', MAX_MESES);
    const tipo: 'semana' | 'mes' = mesPedido !== null ? 'mes' : 'semana';
    const escolhida = mesPedido !== null
      ? listaMeses.find(m => m.semana_inicio === `${mesPedido}-01`)
      : semanaPedida === null
        ? listaSemanas[0]
        : listaSemanas.find(s => s.semana_inicio === semanaPedida);
    if (!escolhida) return INDISPONIVEL;

    const respostaSemana = await fetch(
      `${urlSupabase}/rest/v1/criativos_semanas?painel_id=eq.${encodeURIComponent(painel.id)}&tipo=eq.${tipo}` +
        `&semana_inicio=eq.${encodeURIComponent(escolhida.semana_inicio)}` +
        '&select=semana_inicio,semana_fim,dados,analise&limit=1',
      { headers: cabecalhos },
    );
    if (!respostaSemana.ok) throw new Error(`semana HTTP ${respostaSemana.status}`);
    const [semana] = (await respostaSemana.json()) as LinhaSemana[];
    if (!semana || !semana.dados || typeof semana.dados !== 'object') return INDISPONIVEL;

    let dados = structuredClone(semana.dados);
    let analise = semana.analise && typeof semana.analise === 'object' ? structuredClone(semana.analise) : null;
    dados = await assinarMiniaturas(dados, painel.cliente_slug, semana.semana_inicio, {
      assinar: opcoes.assinar,
      urlSupabase,
      chaveDeServico,
    });
    /* Depois da assinatura: ela pode anotar um motivo técnico na peça, que é só da equipe. */
    if (versao === 'cliente') {
      dados = dadosDoCliente(dados);
      analise = analiseDoCliente(analise);
    }

    return {
      status: 200,
      corpo: {
        versao,
        cliente: { slug: painel.cliente_slug, nome: painel.cliente_nome },
        semanas: listaSemanas.map(s => ({ semana_inicio: s.semana_inicio, semana_fim: s.semana_fim })),
        meses: listaMeses.map(m => ({ semana_inicio: m.semana_inicio, semana_fim: m.semana_fim })),
        semana: {
          tipo,
          semana_inicio: semana.semana_inicio,
          semana_fim: semana.semana_fim,
          dados,
          analise,
        },
      },
    };
  } catch (erro) {
    console.error('[criativos-painel] Falha ao ler o painel:', erro instanceof Error ? erro.message : erro);
    return FALHA;
  }
}

/**
 * Troca `storage://criativos-miniaturas/<slug>/<semana>/<anuncio>.<ext>` por
 * URL assinada de 1 hora. Caminho que não pertence a este cliente e a esta
 * semana, ou endereço fora do bucket privado, não é servido.
 */
export async function assinarMiniaturas(
  dados: any,
  clienteSlug: string,
  semanaInicio: string,
  opcoes: { assinar?: Assinar; urlSupabase?: string; chaveDeServico?: string },
) {
  // Posts do Instagram orgânico (Avlon, 11/12/2026) usam a mesma pasta e a mesma conferência.
  const pecas: any[] = [
    ...(Array.isArray(dados?.pecas) ? dados.pecas : []),
    ...(Array.isArray(dados?.organico?.posts) ? dados.organico.posts : []),
  ];
  const porCaminho = new Map<string, any[]>();
  for (const peca of pecas) {
    const src = peca?.miniatura?.src;
    if (typeof src !== 'string') {
      if (peca && peca.miniatura !== null && peca.miniatura !== undefined) semMiniatura(peca, 'Miniatura em formato inesperado.');
      continue;
    }
    if (!src.startsWith(PREFIXO)) {
      semMiniatura(peca, 'Miniatura fora do armazenamento privado.');
      continue;
    }
    const caminho = src.slice(PREFIXO.length);
    if (!caminhoValido(caminho, clienteSlug, semanaInicio)) {
      semMiniatura(peca, 'A miniatura guardada não pertence a este painel.');
      continue;
    }
    porCaminho.set(caminho, [...(porCaminho.get(caminho) ?? []), peca]);
  }
  const caminhos = [...porCaminho.keys()];
  if (caminhos.length === 0) return dados;

  try {
    const assinar = opcoes.assinar ?? criarAssinadorStoragePrivado({
      bucket: BUCKET,
      urlSupabase: opcoes.urlSupabase,
      chaveDeServico: opcoes.chaveDeServico,
      validadeSegundos: VALIDADE_SEGUNDOS,
    });
    const assinaturas = await assinar(caminhos);
    const porResultado = new Map(assinaturas.map((a, i) => [a.path ?? caminhos[i], a]));
    for (const caminho of caminhos) {
      const assinatura = porResultado.get(caminho);
      for (const peca of porCaminho.get(caminho) ?? []) {
        if (!assinatura?.signedUrl || assinatura.error) semMiniatura(peca, 'A miniatura não pôde ser aberta agora.');
        else peca.miniatura.src = assinatura.signedUrl;
      }
    }
  } catch (erro) {
    console.error('[criativos-painel] Falha ao assinar miniaturas:', erro instanceof Error ? erro.message : erro);
    for (const lista of porCaminho.values()) {
      for (const peca of lista) semMiniatura(peca, 'As miniaturas estão temporariamente indisponíveis.');
    }
  }
  return dados;
}

function caminhoValido(caminho: string, clienteSlug: string, semanaInicio: string) {
  if (caminho.includes('\\')) return false;
  const segmentos = caminho.split('/');
  return segmentos.length === 3
    && segmentos[0] === clienteSlug
    && segmentos[1] === semanaInicio
    && /^[A-Za-z0-9_-]{1,80}\.(?:jpg|jpeg|png|webp|gif)$/.test(segmentos[2]);
}

function semMiniatura(peca: any, motivo: string) {
  peca.miniatura = null;
  peca.motivo_sem_miniatura = motivo;
}
