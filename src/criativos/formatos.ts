/** Formatação brasileira do painel de criativos. Ausente é "—", nunca 0. */

export const VAZIO = '—';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const inteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const decimal1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const decimal2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function numero(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor);
}

export const fmtMoeda = (v: unknown) => (numero(v) ? moeda.format(v) : VAZIO);
export const fmtInteiro = (v: unknown) => (numero(v) ? inteiro.format(v) : VAZIO);
export const fmtPercentual = (v: unknown) => (numero(v) ? `${decimal2.format(v)}%` : VAZIO);
export const fmtRetorno = (v: unknown) => (numero(v) ? `${decimal1.format(v)}x` : VAZIO);

/** `2026-12-03` → `03/12`. */
export function diaMes(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  return m ? `${m[3]}/${m[2]}` : iso;
}

export function rotuloSemana(inicio: string, fim: string) {
  return `${diaMes(inicio)} a ${diaMes(fim)}`;
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "2026-11-01" → "novembro de 2026" (mês fechado, 15/12/2026). */
export function rotuloMes(inicio: string) {
  const [ano, mes] = inicio.split('-').map(Number);
  return MESES[mes - 1] ? `${MESES[mes - 1]} de ${ano}` : inicio;
}

export function rotuloIdade(idade: { dias: number | null; faixa: string | null } | null | undefined) {
  if (idade && numero(idade.dias)) return idade.dias === 1 ? 'Peça de 1 dia' : `Peça de ${idade.dias} dias`;
  if (idade?.faixa) return `Peça de ${idade.faixa}`;
  return `Idade ${VAZIO}`;
}

export const FORMATOS: Record<string, string> = {
  imagem: 'Imagem',
  video: 'Vídeo',
  carrossel: 'Carrossel',
  desconhecido: 'Formato não informado',
};
