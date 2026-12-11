/**
 * `GET /api/relatorio-publico?token=<credencial>` — leitura externa sem login.
 *
 * O token é tratado como credencial: só é aceito no servidor, nunca é
 * devolvido no JSON e só abre a versão final cujo recibo AV4 amarra o
 * documento, o snapshot factual e a aprovação persistida.
 *
 * ---------------------------------------------------------------------------
 * O TOKEN ABRE A VERSÃO CORRENTE, NÃO A VERSÃO EM QUE ELE NASCEU (08/09/2026)
 *
 * Cada versão do relatório tem token próprio, e até aqui este endpoint servia
 * **a linha daquele token**. Consequência, medida quando o PO precisou corrigir
 * três relatórios de agosto já entregues: o link que está no grupo continua
 * mostrando o documento antigo para sempre, e liberar a versão nova deixaria
 * **duas versões liberadas ao mesmo tempo**, com dois links vivos e números
 * diferentes para a mesma competência.
 *
 * ⚠️ E não havia como aposentar um link: `substituido_por` e `revogado_em`
 * existem desde a migration `0001`, são lidos como trava aqui — e **nunca são
 * escritos por lugar nenhum**. Varredura em `api/`, `src/` e `db/migrations/`:
 * zero `UPDATE`. Nos 330 relatórios da base, os dois estão vazios.
 *
 * Decisão do PO em 08/09: o link entregue passa a abrir **a versão liberada
 * corrente daquele cliente e daquela competência** — inclusive quando o token é
 * de uma versão antiga ou recusada. Um link, um cliente, um mês, sempre o
 * documento válido.
 *
 * ⚠️ Isso vale RETROATIVAMENTE para os links já entregues, e é justamente por
 * isso que a mudança é só de leitura: nada é atualizado, nenhum token muda de
 * dono, e o histórico de versões continua intacto para auditoria.
 *
 * ⚠️ O recibo de envio guarda o checksum do que FOI ENVIADO, e o link mostra o
 * que está CORRENTE. A partir daqui as duas coisas podem divergir, de propósito.
 * ---------------------------------------------------------------------------
 */
import type { Request, Response } from 'express';
import { montarRelatorioParaRevisao } from './painel-relatorio.js';
import { snapshotSemOrigemPrivada } from '../src/reports/produto.js';
import { resolverMiniaturasPrivadas } from './_miniaturas-relatorio.js';
import { resolverAudiosPrivados } from './_audios-relatorio.js';

const TOKEN_VALIDO = /^[A-Za-z0-9_-]{32,128}$/;

const COLUNAS = [
  'id',
  'cliente_slug',
  'competencia',
  'versao',
  'estado',
  'gerado_em',
  'checksum',
  'checksum_factual_editorial',
  'aprovado_por',
  'aprovado_em',
  'aprovado_checksum',
  'enviado_em',
  'enviado_para',
  'substituido_por',
  'revogado_em',
  'conteudo',
].join(',');

interface LinhaPublica {
  id: string;
  cliente_slug: string;
  competencia: string;
  versao: number;
  estado: string;
  gerado_em: string;
  checksum: string;
  checksum_factual_editorial: string | null;
  aprovado_por: string | null;
  aprovado_em: string | null;
  aprovado_checksum: string | null;
  enviado_em: string | null;
  enviado_para: string | null;
  substituido_por: string | null;
  revogado_em: string | null;
  conteudo: object;
}

interface FechamentoEditorial {
  relatorio_id: string;
  cliente_slug: string;
  competencia: string;
  relatorio_versao: number;
  checksum_documento: string;
  checksum_factual: string;
  aprovado_checksum: string;
}

interface ObservacaoPublica {
  secao: string;
  texto: string;
}

interface AnalisePublicada {
  secao: string;
  texto: string;
}

function linhaPodeSerPublicada(linha: LinhaPublica) {
  return linha.estado === 'liberado'
    && linha.revogado_em === null
    && linha.substituido_por === null
    && Boolean(linha.aprovado_por)
    && Boolean(linha.aprovado_em)
    && linha.aprovado_checksum === linha.checksum
    && Boolean(linha.checksum_factual_editorial);
}

function fechamentoConfere(linha: LinhaPublica, fechamento: FechamentoEditorial | undefined) {
  return Boolean(fechamento)
    && fechamento.relatorio_id === linha.id
    && fechamento.cliente_slug === linha.cliente_slug
    && fechamento.competencia === linha.competencia
    && fechamento.relatorio_versao === linha.versao
    && fechamento.checksum_documento === linha.checksum
    && fechamento.checksum_factual === linha.checksum_factual_editorial
    && fechamento.aprovado_checksum === linha.aprovado_checksum;
}

export interface LeituraPublica {
  status: number;
  corpo: Record<string, unknown>;
}

const INDISPONIVEL: LeituraPublica = {
  status: 404,
  corpo: {
    erro: 'relatorio_indisponivel',
    mensagem: 'Este relatório não está disponível. Peça um novo link à Dácora.',
  },
};

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Referrer-Policy', 'no-referrer');

  if (req.method !== 'GET') {
    return res.status(405).json({ erro: 'metodo_nao_permitido' });
  }

  /* O PDF mora nesta mesma função (limite de 12 funções do plano) e só é
     carregado quando pedido — ver `api/_relatorio-pdf.ts`. */
  if (new URL(req.url, 'https://relatorio.dacora.local').searchParams.get('formato') === 'pdf') {
    const { atenderPdfDoRelatorio } = await import('./_relatorio-pdf.js');
    return atenderPdfDoRelatorio(req, res);
  }

  /* O painel semanal de criativos também mora nesta função, pelo mesmo motivo
     (encaminhamento `/api/criativos-painel` no `vercel.json`). */
  if (new URL(req.url, 'https://relatorio.dacora.local').searchParams.get('formato') === 'criativos') {
    const { atenderPainelCriativos } = await import('./_criativos-painel.js');
    return atenderPainelCriativos(req, res);
  }

  const leitura = await lerRelatorioPublico(tokenDaRequisicao(req));
  return res.status(leitura.status).json(leitura.corpo);
}

/** O token da URL, só quando vier exatamente um. */
export function tokenDaRequisicao(req: Request): string {
  const parametros = new URL(req.url, 'https://relatorio.dacora.local').searchParams;
  const tokens = parametros.getAll('token');
  return tokens.length === 1 ? tokens[0] : '';
}

/**
 * A leitura pública inteira, sem HTTP em volta. É a MESMA para a página e para
 * o PDF (`api/_relatorio-pdf.ts`): o arquivo nunca pode mostrar algo que o link
 * não mostraria — nem versão não liberada, nem análise não publicada.
 */
export async function lerRelatorioPublico(token: string): Promise<LeituraPublica> {
  if (!TOKEN_VALIDO.test(token)) return INDISPONIVEL;

  const urlSupabase = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const chaveDeServico = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!urlSupabase || !chaveDeServico) {
    console.error('[relatorio-publico] Faltam URL ou service role no ambiente.');
    return {
      status: 503,
      corpo: {
        erro: 'leitura_indisponivel',
        mensagem: 'O relatório está temporariamente indisponível. Tente novamente em instantes.',
      },
    };
  }

  try {
    /* Primeiro a linha do token, em QUALQUER estado: ela não é o que será
       servido, é só quem diz de qual cliente e de qual mês este link fala. */
    const doToken = await fetch(
      `${urlSupabase}/rest/v1/relatorios?token=eq.${encodeURIComponent(token)}` +
        '&select=cliente_slug,competencia&limit=1',
      { headers: { apikey: chaveDeServico, Authorization: `Bearer ${chaveDeServico}` } },
    );
    if (!doToken.ok) throw new Error(`token HTTP ${doToken.status}`);
    const [dono] = (await doToken.json()) as Array<{ cliente_slug: string; competencia: string }>;
    if (!dono || typeof dono.cliente_slug !== 'string' || typeof dono.competencia !== 'string') {
      return INDISPONIVEL;
    }

    /**
     * A versão corrente daquele cliente e daquela competência.
     *
     * ⚠️ O DESEMPATE É PELA MAIOR VERSÃO, e não pela data mais recente: duas
     * aprovações podem cair no mesmo instante e a data empataria, enquanto o
     * número da versão é único por construção (`UNIQUE(cliente_slug,
     * competencia, versao)`).
     *
     * ⚠️ E o cliente e a competência vêm da linha DO PRÓPRIO TOKEN, nunca de
     * parâmetro da requisição — é o que impede um link de abrir o relatório de
     * outra empresa.
     */
    const filtros = [
      `cliente_slug=eq.${encodeURIComponent(dono.cliente_slug)}`,
      `competencia=eq.${encodeURIComponent(dono.competencia)}`,
      'estado=eq.liberado',
      'revogado_em=is.null',
      'substituido_por=is.null',
      'order=versao.desc',
      `select=${COLUNAS}`,
      'limit=1',
    ].join('&');
    const resposta = await fetch(`${urlSupabase}/rest/v1/relatorios?${filtros}`, {
      headers: {
        apikey: chaveDeServico,
        Authorization: `Bearer ${chaveDeServico}`,
      },
    });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

    const [linha] = (await resposta.json()) as LinhaPublica[];
    if (!linha || !linhaPodeSerPublicada(linha)) return INDISPONIVEL;
    /* Cinto e suspensório: a versão servida tem de ser mesmo do dono do token.
       O filtro acima já garante isso; esta conferência existe para o dia em que
       alguém mexer no filtro. */
    if (linha.cliente_slug !== dono.cliente_slug || linha.competencia !== dono.competencia) {
      return INDISPONIVEL;
    }

    const respostaFechamento = await fetch(
      `${urlSupabase}/rest/v1/relatorio_fechamentos_editoriais?relatorio_id=eq.${encodeURIComponent(linha.id)}` +
        '&select=relatorio_id,cliente_slug,competencia,relatorio_versao,checksum_documento,checksum_factual,aprovado_checksum&limit=1',
      {
        headers: {
          apikey: chaveDeServico,
          Authorization: `Bearer ${chaveDeServico}`,
        },
      },
    );
    if (!respostaFechamento.ok) throw new Error(`fechamento HTTP ${respostaFechamento.status}`);
    const [fechamento] = (await respostaFechamento.json()) as FechamentoEditorial[];
    if (!fechamentoConfere(linha, fechamento)) return INDISPONIVEL;

    const relatorio = montarRelatorioParaRevisao(linha as any);
    if (!relatorio) return INDISPONIVEL;

    // A rota pública e o PDF leem apenas o documento sanitizado.
    // A origem dos três mensais e a conferência ficam exclusivamente com a revisão.
    relatorio.snapshot = snapshotSemOrigemPrivada(relatorio.snapshot);
    relatorio.snapshot = await resolverMiniaturasPrivadas(
      relatorio.snapshot,
      { clienteSlug: linha.cliente_slug, competencia: linha.competencia },
      { urlSupabase, chaveDeServico },
    );
    relatorio.snapshot = await resolverAudiosPrivados(
      relatorio.snapshot,
      {
        clienteSlug: linha.cliente_slug,
        competencia: linha.competencia,
        versao: linha.versao,
      },
      { urlSupabase, chaveDeServico },
    );

    /* A view só libera a anotação quando a própria versão já passou pelo
       fechamento AV4; esta segunda leitura não aceita autoria, contexto ou
       histórico interno, mesmo com a chave de serviço. */
    /* A ANÁLISE APROVADA (04/09/2026). A view carrega as mesmas travas da
       observação — estado final, não invalidada, checksum do documento e do
       snapshot factual iguais aos do fechamento AV4 —, e não devolve autoria,
       contexto nem histórico. Análise pendente de revisão, histórica ou de
       seção dispensada nunca aparece aqui. */
    const respostaAnalises = await fetch(
      `${urlSupabase}/rest/v1/relatorio_analises_publicadas?relatorio_id=eq.${encodeURIComponent(linha.id)}` +
        `&relatorio_checksum=eq.${encodeURIComponent(linha.checksum)}&select=secao,texto`,
      { headers: { apikey: chaveDeServico, Authorization: `Bearer ${chaveDeServico}` } },
    );
    if (!respostaAnalises.ok) throw new Error(`analises HTTP ${respostaAnalises.status}`);
    const analisesPublicadas = (await respostaAnalises.json()) as AnalisePublicada[];
    if (!Array.isArray(analisesPublicadas) || analisesPublicadas.some((item) => typeof item?.secao !== 'string' || typeof item?.texto !== 'string')) {
      throw new Error('analises_publicadas_invalidas');
    }

    const respostaObservacoes = await fetch(
      `${urlSupabase}/rest/v1/relatorio_observacoes_publicas_liberadas?relatorio_id=eq.${encodeURIComponent(linha.id)}` +
        `&relatorio_checksum=eq.${encodeURIComponent(linha.checksum)}&select=secao,texto`,
      { headers: { apikey: chaveDeServico, Authorization: `Bearer ${chaveDeServico}` } },
    );
    if (!respostaObservacoes.ok) throw new Error(`observacoes HTTP ${respostaObservacoes.status}`);
    const observacoesPublicas = (await respostaObservacoes.json()) as ObservacaoPublica[];
    if (!Array.isArray(observacoesPublicas) || observacoesPublicas.some((item) => typeof item?.secao !== 'string' || typeof item?.texto !== 'string')) {
      throw new Error('observacoes_publicas_invalidas');
    }

    return {
      status: 200,
      corpo: {
        relatorio: {
        clienteNome: relatorio.clienteNome,
        competencia: relatorio.competencia,
        versao: relatorio.versao,
        conteudoCarregado: true,
        snapshot: relatorio.snapshot,
        analisesPublicadas,
          observacoesPublicas,
        },
      },
    };
  } catch (erro) {
    console.error(
      '[relatorio-publico] Falha ao ler o relatório:',
      erro instanceof Error ? erro.message : erro,
    );
    return {
      status: 502,
      corpo: {
        erro: 'leitura_indisponivel',
        mensagem: 'O relatório está temporariamente indisponível. Tente novamente em instantes.',
      },
    };
  }
}
