import { Link } from 'react-router-dom';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
/* O estilo da página (negocios-servicos.css) entra pelo index.css, para chegar já na primeira
   tela pré-renderizada, antes de o JavaScript carregar. */

/* Identidade Boca do Povo, nível manifesto da maestro, letra Archivo.
   Aprovada pelo PO em 14/12/2026 a partir da prévia
   docs/previas-boca-do-povo/site-negocios-servicos.html. */

const CONTACT_LINK =
  'https://wa.me/5519988947233?text=Ol%C3%A1%21+Vim+do+site+da+D%C3%A1cora+e+quero+meu+diagn%C3%B3stico.';
const GOOGLE_ADS_CONVERSION_SEND_TO = 'AW-18415625900/F2OMCMWG1-kcEKzNoM1E';
const GOOGLE_LINK =
  'https://www.google.com/search?q=D%C3%A1cora+%7C+Ag%C3%AAncia+de+Tr%C3%A1fego+Pago';
const FONTES_URL =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,600..900&display=swap';

const TITULO = 'Seu problema pode não ser falta de tráfego.';

const method = [
  {
    num: '01',
    title: 'Diagnóstico',
    text: 'Entendemos o negócio, a oferta, os canais de aquisição e o processo comercial antes de definir a estratégia.',
  },
  {
    num: '02',
    title: 'Estratégia',
    text: 'Definimos os canais, campanhas, públicos, ofertas e pontos da jornada que precisam ser trabalhados para gerar melhores oportunidades.',
  },
  {
    num: '03',
    title: 'Otimização',
    text: 'Acompanhamos mídia e dados comerciais para entender o que está funcionando, identificar gargalos e definir os próximos ajustes.',
  },
] as const;

const services = [
  {
    title: 'Gestão de Tráfego',
    text: 'Planejamos, estruturamos e otimizamos campanhas no Meta Ads e Google Ads com foco em gerar oportunidades qualificadas para o negócio — não apenas cliques ou alcance.',
  },
  {
    title: 'Presença Digital',
    text: 'Direcionamos conteúdos, criativos e os principais pontos de contato da marca para que Instagram, Google e outros canais trabalhem junto com a estratégia de aquisição.',
  },
  {
    title: 'Estrutura Comercial',
    text: 'Quando necessário, estruturamos landing pages, rastreamento e CRM para acompanhar melhor a jornada do lead e conectar os dados de mídia ao que realmente acontece nas vendas.',
  },
] as const;

const logos = [
  { file: 'hannover.png', alt: 'Hannover Fondue', width: 488, height: 140 },
  { file: 'dona-raiz.png', alt: 'Dona Raiz', width: 201, height: 140 },
  { file: 'rei-dos-pulverizadores.png', alt: 'Rei dos Pulverizadores', width: 264, height: 140 },
  { file: 'realmaq.png', alt: 'Realmaq Service', width: 431, height: 140 },
  { file: 'med-moveis.png', alt: 'M e D Móveis Planejados', width: 138, height: 140 },
  { file: 'avlon.png', alt: 'Avlon', width: 302, height: 140 },
  { file: 'aphase.png', alt: 'Aphase', width: 483, height: 140 },
  { file: 'dr-danilo.png', alt: 'Dr. Danilo de Sá', width: 369, height: 140 },
  { file: 'dr-flavio-zenun.png', alt: 'Dr. Flávio Zenun', width: 565, height: 140 },
  { file: 'lucas-bulcao.png', alt: 'Lucas Bulcão', width: 131, height: 140 },
  { file: 'sant-alberti.png', alt: "Sant'Alberti", width: 639, height: 140 },
  { file: 'aviarte.png', alt: 'Aviarte', width: 296, height: 140 },
  { file: 'lerrux.png', alt: 'Lerrux', width: 487, height: 140 },
  { file: 'maria-nazare.png', alt: 'Dra. Maria Nazaré', width: 236, height: 140 },
] as const;

const team = [
  {
    name: 'Fernanda Corá',
    role: 'Estratégia e Crescimento',
    bio: 'Fundadora da Dácora. Atua na construção da estratégia de aquisição e crescimento, conectando mídia, posicionamento, oferta e processo comercial.',
    instagram: 'nandacora',
    image: '/img/negocios-servicos/team/fernanda.jpg',
  },
  {
    name: 'Flávio Corá',
    role: 'Performance e Desenvolvimento',
    bio: 'Especialista em mídia paga, desenvolvimento e infraestrutura de conversão. Atua na construção de landing pages, rastreamento e integrações.',
    instagram: 'flacora',
    image: '/img/negocios-servicos/team/flavio.jpg',
  },
  {
    name: 'Roberlei',
    role: 'Performance e Dados',
    bio: 'Especialista em gestão e otimização de campanhas, com foco em análise de dados, rastreamento e melhoria contínua da performance.',
    instagram: 'trafegocomroberlei',
    image: '/img/negocios-servicos/team/roberlei.jpg',
  },
] as const;

/* A jornada do clique: etapas tiradas do texto do Diferencial. */
const icones = {
  acha: (
    <svg viewBox="0 0 80 64" fill="none" stroke="#13294B" strokeWidth="3" strokeLinejoin="round"><rect x="4" y="6" width="72" height="52" rx="8" fill="#fff" /><rect x="12" y="14" width="28" height="7" rx="3.5" fill="#FFB020" stroke="none" /><path d="M12 30h56M12 40h40" /><circle cx="62" cy="44" r="9" fill="#FF5A1F" /><path d="M68.5 50.5l6 6" /></svg>
  ),
  ve: (
    <svg viewBox="0 0 80 64" fill="none" stroke="#13294B" strokeWidth="3" strokeLinejoin="round"><rect x="4" y="4" width="72" height="56" rx="8" fill="#fff" /><path d="M4 16h72" /><circle cx="12" cy="10" r="2" fill="#13294B" /><circle cx="19" cy="10" r="2" fill="#13294B" /><rect x="12" y="24" width="34" height="8" rx="4" fill="#13294B" stroke="none" /><path d="M12 40h28" /><rect x="12" y="46" width="22" height="8" rx="4" fill="#FF5A1F" stroke="none" /><rect x="52" y="24" width="18" height="30" rx="4" fill="#FFE7B8" /></svg>
  ),
  fala: (
    <svg viewBox="0 0 80 64" fill="none" stroke="#13294B" strokeWidth="3" strokeLinejoin="round"><path d="M8 10h40a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H22l-10 8v-8H8a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" fill="#fff" /><path d="M34 28h34a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6h-4v8l-10-8H34a6 6 0 0 1-6-6V34a6 6 0 0 1 6-6z" fill="#13294B" /><path d="M38 40h26" stroke="#FFF8EE" /><path d="M12 20h28" /></svg>
  ),
  vende: (
    <svg viewBox="0 0 80 64" fill="none" stroke="#13294B" strokeWidth="3" strokeLinejoin="round"><path d="M14 4h52v56l-6-4-7 4-6-4-7 4-6-4-7 4-6-4-7 4z" fill="#fff" /><path d="M24 18h32M24 28h22" /><circle cx="52" cy="42" r="10" fill="#FF5A1F" /><path d="M47 42l4 4 7-8" /></svg>
  ),
};

const etapas: { nome: string; depois: boolean; icone: ReactNode; trava: ReactNode; servico: number }[] = [
  { nome: 'Como o cliente encontra sua empresa', depois: false, icone: icones.acha, trava: <>Antes de <b>aumentar orçamento ou criar mais campanhas</b>, olhamos para a jornada inteira.</>, servico: 0 },
  { nome: 'O que ele vê', depois: false, icone: icones.ve, trava: <>Tráfego pago não corrige sozinho uma <b>oferta fraca</b>.</>, servico: 1 },
  { nome: 'Onde entra em contato', depois: true, icone: icones.fala, trava: <>Tráfego pago não corrige sozinho <b>uma página que não converte</b>.</>, servico: 2 },
  { nome: 'O que acontece até a venda', depois: true, icone: icones.vende, trava: <>Tráfego pago não corrige sozinho <b>um processo comercial desorganizado</b>.</>, servico: 2 },
];

function trackContact() {
  const eventId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `evt-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;

  if (typeof window !== 'undefined' && (window as any).fbq) {
    (window as any).fbq('track', 'Contact', {}, { eventID: eventId });
  }

  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', 'Contact', {
      event_category: 'Negócios e Serviços',
      event_label: 'Contact',
    });
    (window as any).gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_CONVERSION_SEND_TO,
    });
  }

  if (typeof window !== 'undefined') {
    const fbp = document.cookie
      .split('; ')
      .find((row) => row.startsWith('_fbp='))
      ?.split('=')[1] || null;
    const fbc = document.cookie
      .split('; ')
      .find((row) => row.startsWith('_fbc='))
      ?.split('=')[1] || null;

    fetch('/api/meta-capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventName: 'Contact',
        eventId,
        eventUrl: window.location.href,
        userAgent: navigator.userAgent,
        fbp,
        fbc,
      }),
    }).catch((error) => console.error('CAPI fetch error:', error));
  }
}

function Diagnostico({ curto = false, cheio = false }: { curto?: boolean; cheio?: boolean }) {
  return (
    <a
      href={CONTACT_LINK}
      target="_blank"
      rel="noopener noreferrer"
      onClick={trackContact}
      className={`botao${curto ? ' peq' : ''}${cheio ? ' cheio' : ''}`}
    >
      {curto ? 'Quero meu diagnóstico' : 'Quero meu diagnóstico →'}
    </a>
  );
}

const menosMovimento = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Espetáculo: a foto aparece em retícula e a lente revela a foto real. */
function useLente() {
  const fig = useRef<HTMLElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const foto = useRef<HTMLImageElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const f = fig.current, cx = caixa.current, img = foto.current, cv = tela.current;
    if (!f || !cx || !img || !cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const reduz = menosMovimento();
    const reticula = document.createElement('canvas');
    const real = document.createElement('canvas');
    let L = 0, A = 0, dpr = 1, raio = 0, visivel = true, laco = 0, vivo = false;
    const lente = { x: 0, y: 0, ax: 0, ay: 0, mao: false, r: 1, ar: 1 };

    const cobre = (c: CanvasRenderingContext2D, w: number, h: number) => {
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s;
      c.drawImage(img, (w - dw) * 0.62, (h - dh) * 0.5, dw, dh);
    };
    const monta = () => {
      const r = cx.getBoundingClientRect();
      L = r.width; A = r.height;
      if (!L || !A) return false;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [cv, reticula, real]) { c.width = Math.round(L * dpr); c.height = Math.round(A * dpr); }
      const rc = real.getContext('2d');
      const hc = reticula.getContext('2d');
      if (!rc || !hc) return false;
      rc.setTransform(dpr, 0, 0, dpr, 0, 0); cobre(rc, L, A);
      const passo = Math.max(6, Math.min(10, L / 78));
      const cols = Math.ceil(L / passo), lins = Math.ceil(A / passo);
      const p = document.createElement('canvas'); p.width = cols; p.height = lins;
      const pc = p.getContext('2d', { willReadFrequently: true });
      if (!pc) return false;
      cobre(pc, cols, lins);
      const d = pc.getImageData(0, 0, cols, lins).data;
      const lums = new Float32Array(cols * lins);
      let mn = 1, mx = 0;
      for (let i = 0; i < lums.length; i++) {
        const v = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255;
        lums[i] = v; if (v < mn) mn = v; if (v > mx) mx = v;
      }
      hc.setTransform(dpr, 0, 0, dpr, 0, 0);
      hc.fillStyle = '#FFF8EE'; hc.fillRect(0, 0, L, A); hc.fillStyle = '#13294B';
      for (let y = 0; y < lins; y++) for (let x = 0; x < cols; x++) {
        const lum = (lums[y * cols + x] - mn) / Math.max(0.01, mx - mn);
        const rr = passo * 0.58 * Math.pow(Math.max(0, 1 - lum), 1.5);
        if (rr > 0.4) { hc.beginPath(); hc.arc(x * passo + passo / 2, y * passo + passo / 2, rr, 0, 6.2832); hc.fill(); }
      }
      raio = Math.min(L, A) * (L < 520 ? 0.3 : 0.26);
      if (!lente.x) { lente.x = lente.ax = L * 0.7; lente.y = lente.ay = A * 0.33; }
      return true;
    };
    const desenha = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(reticula, 0, 0);
      const R = raio * lente.r * dpr, x = lente.x * dpr, y = lente.y * dpr;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 6.2832); ctx.clip();
      ctx.drawImage(real, 0, 0); ctx.restore();
      ctx.lineWidth = 5 * dpr; ctx.strokeStyle = '#FF5A1F'; ctx.beginPath(); ctx.arc(x, y, R, 0, 6.2832); ctx.stroke();
      ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#13294B'; ctx.beginPath(); ctx.arc(x, y, R + 3.5 * dpr, 0, 6.2832); ctx.stroke();
    };
    const quadro = (t: number) => {
      laco = 0;
      if (!lente.mao) {
        lente.ax = L * (0.6 + 0.16 * Math.sin(t * 0.00042 + 1.4));
        lente.ay = A * (0.42 + 0.14 * Math.sin(t * 0.00067 + 0.4));
      }
      lente.x += (lente.ax - lente.x) * 0.14;
      lente.y += (lente.ay - lente.y) * 0.14;
      lente.r += (lente.ar - lente.r) * 0.2;
      desenha();
      if (visivel && !document.hidden) laco = requestAnimationFrame(quadro);
    };
    const liga = () => { if (!laco && !reduz && vivo && visivel && !document.hidden) laco = requestAnimationFrame(quadro); };
    const pos = (e: PointerEvent) => {
      const r = cx.getBoundingClientRect();
      lente.ax = e.clientX - r.left; lente.ay = e.clientY - r.top;
      if (reduz && vivo) { lente.x = lente.ax; lente.y = lente.ay; desenha(); }
    };
    const aoMover = (e: PointerEvent) => { if (e.pointerType === 'mouse' || lente.mao) { lente.mao = true; pos(e); } };
    const aoApertar = (e: PointerEvent) => { lente.mao = true; lente.ar = 1.18; pos(e); };
    const aoSoltar = () => { lente.ar = 1; };
    const aoSair = (e: PointerEvent) => { if (e.pointerType === 'mouse') lente.mao = false; };
    const aoCancelar = () => { lente.mao = false; lente.ar = 1; };
    cx.addEventListener('pointermove', aoMover);
    cx.addEventListener('pointerdown', aoApertar);
    window.addEventListener('pointerup', aoSoltar);
    cx.addEventListener('pointerleave', aoSair);
    cx.addEventListener('pointercancel', aoCancelar);

    const io = new IntersectionObserver((es) => { visivel = es[0].isIntersecting; liga(); });
    const ro = new ResizeObserver(() => { if (vivo && monta()) desenha(); });
    document.addEventListener('visibilitychange', liga);

    const comeca = () => {
      try {
        if (!monta()) return;
        desenha(); vivo = true; f.classList.add('viva');
        io.observe(cx); ro.observe(cx); liga();
      } catch {
        /* sem canvas, a foto comum continua na tela */
      }
    };
    if (img.complete && img.naturalWidth) comeca(); else img.addEventListener('load', comeca, { once: true });

    return () => {
      cancelAnimationFrame(laco);
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', liga);
      img.removeEventListener('load', comeca);
      cx.removeEventListener('pointermove', aoMover);
      cx.removeEventListener('pointerdown', aoApertar);
      window.removeEventListener('pointerup', aoSoltar);
      cx.removeEventListener('pointerleave', aoSair);
      cx.removeEventListener('pointercancel', aoCancelar);
    };
  }, []);

  return { fig, caixa, foto, tela };
}

/* Marcante: o "150+" estica perto do cursor (só com mouse). */
function useProximidade() {
  const secao = useRef<HTMLElement>(null);
  const numero = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const sec = secao.current, g = numero.current;
    if (!sec || !g || menosMovimento() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const cs = [...g.querySelectorAll<HTMLElement>('.c')];
    let px = -1e4, py = -1e4, pedido = 0;
    const atualiza = () => {
      pedido = 0;
      for (const c of cs) {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        const k = Math.max(0, 1 - d / 420);
        c.style.setProperty('--w', (75 + 25 * k).toFixed(1));
        c.style.setProperty('--p', (600 + 250 * k).toFixed(0));
      }
    };
    const mover = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!pedido) pedido = requestAnimationFrame(atualiza); };
    const sair = () => { px = py = -1e4; cs.forEach((c) => { c.style.removeProperty('--w'); c.style.removeProperty('--p'); }); };
    sec.addEventListener('pointermove', mover);
    sec.addEventListener('pointerleave', sair);
    return () => { cancelAnimationFrame(pedido); sec.removeEventListener('pointermove', mover); sec.removeEventListener('pointerleave', sair); };
  }, []);
  return { secao, numero };
}

/* Marcante: a jornada do clique, arrastável. */
function Jornada() {
  const [valor, setValor] = useState(125);
  const [atual, setAtual] = useState(0);
  const [mostrada, setMostrada] = useState(0);
  const [trocando, setTrocando] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const animacao = useRef(0);
  const n = etapas.length;
  const posDe = (i: number) => Math.round(((i + 0.5) / n) * 1000);
  const etapaDe = (v: number) => Math.max(0, Math.min(n - 1, Math.floor((v / 1000) * n))) || 0;

  useEffect(() => {
    if (atual === mostrada) return;
    if (menosMovimento()) { setMostrada(atual); return; }
    setTrocando(true);
    const t = window.setTimeout(() => { setMostrada(atual); setTrocando(false); }, 150);
    return () => window.clearTimeout(t);
  }, [atual, mostrada]);

  useEffect(() => () => cancelAnimationFrame(animacao.current), []);

  const vai = (v: number) => { const c = Math.max(0, Math.min(1000, v)); setValor(c); setAtual(etapaDe(c)); };
  const encaixa = (i: number) => {
    const alvo = posDe(i);
    cancelAnimationFrame(animacao.current);
    if (menosMovimento()) { vai(alvo); return; }
    const ini = valor, t0 = performance.now();
    const passo = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / 350)), q = 1 - (1 - k) ** 3;
      vai(Math.round(ini + (alvo - ini) * q));
      if (k < 1) animacao.current = requestAnimationFrame(passo);
    };
    animacao.current = requestAnimationFrame(passo);
  };

  const e = etapas[mostrada];
  const s = services[e.servico];
  return (
    <div className="jornada" id="jornada">
      <div className="topo-j">
        <h3>A jornada inteira, do anúncio à venda</h3>
        <p className="dica" id="jornada-dica">Arraste o clique ou toque numa etapa.</p>
      </div>
      <div className="trilha">
        <div className="passos-j">
          {etapas.map((et, i) => (
            <button key={et.nome} type="button" className="pj" aria-pressed={i === atual} onClick={() => encaixa(i)}>
              <span className="ic" aria-hidden="true">{et.icone}</span>
              <span className="nm">{et.nome}</span>
            </button>
          ))}
        </div>
        <div
          className={`regua${valor > 500 ? ' passou' : ''}${arrastando ? ' arrastando' : ''}`}
          style={{ '--v': valor / 1000 } as CSSProperties}
        >
          <div className="linha" />
          <div className="feito" />
          <div className="clique"><span>o clique</span></div>
          <input
            type="range"
            min={0}
            max={1000}
            step={1}
            value={valor}
            aria-label="Etapa da jornada do cliente"
            aria-describedby="jornada-dica"
            aria-valuetext={`${etapas[atual].nome} (${etapas[atual].depois ? 'depois' : 'antes'} do clique)`}
            onChange={(ev) => { setArrastando(true); cancelAnimationFrame(animacao.current); vai(Number(ev.target.value)); }}
            onPointerUp={() => { setArrastando(false); encaixa(etapaDe(valor)); }}
            onKeyDown={(ev) => {
              const m: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
              if (ev.key in m) { ev.preventDefault(); encaixa(Math.max(0, Math.min(n - 1, atual + m[ev.key]))); }
              if (ev.key === 'Home') { ev.preventDefault(); encaixa(0); }
              if (ev.key === 'End') { ev.preventDefault(); encaixa(n - 1); }
            }}
          />
          <div className="cursor" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="2.2" strokeLinejoin="round"><path d="M6 3l12 7-5.5 1.5L15 18l-2.5 1.2-2.6-6.5L6 16z" /></svg>
          </div>
        </div>
        <div className="lados"><span>← antes do clique</span><span>depois do clique →</span></div>
      </div>
      <div className={`painel${trocando ? ' troca' : ''}`} aria-live="polite">
        <div className="muda">
          <span className={`fase${e.depois ? ' depois' : ''}`}>{e.depois ? 'depois do clique' : 'antes do clique'}</span>
          <h4>{e.nome}</h4>
          <p className="trava">{e.trava}</p>
        </div>
        <div className="quem muda">
          <small>Onde a Dácora entra</small>
          <strong>{s.title}</strong>
          <p>{s.text}</p>
        </div>
      </div>
    </div>
  );
}

function Instagram() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

export default function NegociosServicos() {
  const { fig, caixa, foto, tela } = useLente();
  const { secao, numero } = useProximidade();

  return (
    <div className="ns">
      <link rel="stylesheet" href={FONTES_URL} precedence="default" />
      <a href="#conteudo-principal" className="pular">Ir para o conteúdo</a>

      <header className="topo">
        <div className="env">
          <Link to="/" className="marca" aria-label="Dácora — página inicial">DÁCORA</Link>
          <nav aria-label="Navegação da página">
            <a className="l" href="#servicos">Serviços</a>
            <a className="l" href="#equipe">Equipe</a>
            <Diagnostico curto />
          </nav>
        </div>
      </header>

      <main id="conteudo-principal">
        <section className="heroi">
          <div className="env">
            <p className="rot">Tráfego pago com estratégia, não no escuro</p>
            <h1 className="disp" aria-label={TITULO}>
              {TITULO.split(' ').map((w, i) => (
                <span key={i} aria-hidden="true">
                  <span className="p" style={{ '--i': i } as CSSProperties}>{w}</span>{' '}
                </span>
              ))}
            </h1>
            <div className="baixo">
              <div className="texto">
                <p className="disp seg">Pode estar no que acontece <span className="grifo">antes e depois do clique.</span></p>
                <p className="sub">
                  Ajudamos <strong>negócios de serviços</strong> a gerar oportunidades mais qualificadas, conectando mídia paga, presença digital e processo comercial.
                </p>
                <div className="acao">
                  <Diagnostico cheio />
                  <a className="sec" href="#jornada">Ver a jornada do clique</a>
                </div>
              </div>
              <figure className="lente" ref={fig}>
                <div className="q" ref={caixa}>
                  <img
                    ref={foto}
                    src="/img/hero-trafego-pago-1280.webp"
                    srcSet="/img/hero-trafego-pago-828.webp 828w, /img/hero-trafego-pago-1280.webp 1280w, /img/hero-trafego-pago-1920.webp 1920w"
                    sizes="(min-width: 960px) 60vw, 100vw"
                    width={1280}
                    height={853}
                    alt="Fernanda Corá em uma reunião de estratégia de tráfego pago"
                    fetchPriority="high"
                    decoding="async"
                  />
                  <canvas ref={tela} aria-hidden="true" />
                </div>
                <span className="selo" aria-hidden="true">não no escuro</span>
                <figcaption>Passe o mouse ou o dedo pela foto.</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="faixa escura dif" aria-labelledby="dif-t">
          <div className="env">
            <p className="rot">Diferencial</p>
            <h2 className="disp" id="dif-t">
              Não basta gerar clique. Você precisa saber o que acontece <span className="grifo">depois dele.</span>
            </h2>
            <div className="txt">
              <p>
                Antes de aumentar orçamento ou criar mais campanhas, olhamos para a jornada inteira: como o cliente encontra sua empresa, o que ele vê, onde entra em contato e o que acontece até a venda.
              </p>
              <p>
                Porque tráfego pago não corrige sozinho uma oferta fraca, uma página que não converte ou um processo comercial desorganizado.
              </p>
            </div>
            <Jornada />
          </div>
        </section>

        <section className="faixa cor" aria-labelledby="metodo-title">
          <div className="env">
            <div className="cab">
              <p className="rot">Como funciona</p>
              <h2 className="disp" id="metodo-title">O método Dácora</h2>
            </div>
            <ol className="metodo">
              {method.map((m) => (
                <li key={m.num}>
                  <span className="num" aria-hidden="true">{m.num}</span>
                  <h3><span className="sr">{m.num}. </span>{m.title}</h3>
                  <p>{m.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="faixa" id="servicos" aria-labelledby="servicos-title">
          <div className="env">
            <div className="cab">
              <p className="rot">O que fazemos</p>
              <h2 className="disp" id="servicos-title">Serviços</h2>
            </div>
            <ul className="servicos">
              {services.map((s, i) => (
                <li className="sv" key={s.title}>
                  <span className="n" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="faixa creme" aria-labelledby="clientes-title" ref={secao}>
          <div className="env">
            <p className="rot">Quem já confia</p>
            <div className="cli">
              <p className="grande" aria-hidden="true" ref={numero}>
                {[...'150+'].map((c, i) => <span className="c" key={i}>{c}</span>)}
              </p>
              <div>
                <h2 className="disp" id="clientes-title">Mais de 150 empresas já passaram pelo nosso processo.</h2>
                <p className="ap">
                  De negócios locais a empresas com operação nacional, nossa estratégia parte sempre do mesmo princípio: entender o negócio antes de decidir como anunciar.
                </p>
              </div>
            </div>
            <ul className="logos" aria-label="Logos de clientes">
              {logos.map((l) => (
                <li key={l.file}>
                  <img src={`/img/negocios-servicos/logos/${l.file}`} alt={l.alt} width={l.width} height={l.height} loading="lazy" decoding="async" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="faixa" id="equipe" aria-labelledby="equipe-title">
          <div className="env">
            <div className="cab">
              <p className="rot">Quem está por trás</p>
              <h2 className="disp" id="equipe-title">Uma equipe, três especialidades</h2>
            </div>
            <div className="equipe">
              {team.map((m) => (
                <article className="pessoa" key={m.instagram}>
                  <div className="ft">
                    <img src={m.image} alt={m.name} width={640} height={800} loading="lazy" decoding="async" />
                  </div>
                  <h3>{m.name}</h3>
                  <span className="papel">{m.role}</span>
                  <p>{m.bio}</p>
                  <a className="ig" href={`https://www.instagram.com/${m.instagram}/`} target="_blank" rel="noopener noreferrer">
                    <Instagram />@{m.instagram}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="faixa escura final" aria-labelledby="final-title">
          <div className="env">
            <p className="rot">Próximo passo</p>
            <h2 className="disp" id="final-title">
              Antes de aumentar seu investimento em tráfego, vamos descobrir onde está a <span className="grifo">maior oportunidade</span> de crescimento do seu negócio.
            </h2>
            <div className="acao"><Diagnostico cheio /></div>
          </div>
        </section>
      </main>

      <footer>
        <div className="env">
          <div className="gr">
            <div>
              <Link to="/" className="marca">DÁCORA</Link>
              <p>Tráfego pago com visão de negócio. Estratégia, mídia e processo comercial conectados.</p>
            </div>
            <div>
              <h4>Equipe</h4>
              <ul>
                {team.map((m) => (
                  <li key={m.instagram}>
                    <a href={`https://www.instagram.com/${m.instagram}/`} target="_blank" rel="noopener noreferrer">@{m.instagram}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Contato</h4>
              <ul>
                <li><a href={CONTACT_LINK} target="_blank" rel="noopener noreferrer" onClick={trackContact}>WhatsApp</a></li>
                <li><a href={GOOGLE_LINK} target="_blank" rel="noopener noreferrer">Ver no Google</a></li>
                <li><Link to="/politica-de-privacidade">Política de Privacidade</Link></li>
              </ul>
            </div>
          </div>
          <div className="base"><span>© 2026 Dácora</span><span>Diagnóstico → Processo → Otimização</span></div>
        </div>
      </footer>
    </div>
  );
}
