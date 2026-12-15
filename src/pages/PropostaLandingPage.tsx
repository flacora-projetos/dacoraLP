import { Link } from 'react-router-dom';
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
/* O estilo da página (proposta-landing-page.css) entra pelo index.css, para chegar já na
   primeira tela pré-renderizada, antes de o JavaScript carregar. */

/* Identidade Boca do Povo, nível manifesto da maestro, letra Archivo.
   Aprovada pelo PO em 14/12/2026 a partir da prévia
   docs/previas-boca-do-povo/site-proposta-landing-page.html.
   Texto da página mantido; medição de contato (Meta, CAPI, Google Ads) mantida. */

const CONTACT_LINK = 'https://wa.me/5519988947233?text=Ol%C3%A1%21+Vim+do+site+da+D%C3%A1cora+e+quero+saber+mais';
const GOOGLE_ADS_CONVERSION_SEND_TO = 'AW-18415625900/F2OMCMWG1-kcEKzNoM1E';
const FONTES_URL =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&display=swap';

const trackEvent = (eventName: string, options: { googleAdsConversion?: boolean } = {}) => {
  const generateEventId = () => {
    return typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'evt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 11);
  };

  const eventId = generateEventId();

  // 1. Pixel no front-end
  if (typeof window !== 'undefined' && (window as any).fbq) {
    (window as any).fbq('trackCustom', eventName, {}, { eventID: eventId });
  }

  // 2. Google Analytics 4 (GA4)
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', eventName, {
      event_category: 'Landing Page',
      event_label: eventName
    });

    if (options.googleAdsConversion) {
      (window as any).gtag('event', 'conversion', {
        send_to: GOOGLE_ADS_CONVERSION_SEND_TO
      });
    }
  }

  // 3. Conversions API no server-side
  if (typeof window !== 'undefined') {
    const fbp = document.cookie.split('; ').find(row => row.startsWith('_fbp='))?.split('=')[1] || null;
    const fbc = document.cookie.split('; ').find(row => row.startsWith('_fbc='))?.split('=')[1] || null;

    fetch('/api/meta-capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventName: eventName,
        eventId: eventId,
        eventUrl: window.location.href,
        userAgent: navigator.userAgent,
        fbp,
        fbc
      })
    }).catch(err => console.error('CAPI fetch error:', err));
  }
};

const menosMovimento = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Botão de WhatsApp com a medição de contato da página. */
function Zap({ evento, className, children, rotulo }: { evento: string; className?: string; children: ReactNode; rotulo?: string }) {
  return (
    <a
      className={className}
      href={CONTACT_LINK}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={rotulo}
      onClick={() => trackEvent(evento, { googleAdsConversion: true })}
    >
      {children}
    </a>
  );
}

const passos = [
  ['01', 'Diagnóstico e briefing', 'Entendemos o negócio, o público, a oferta, os diferenciais, os objetivos da página e a origem prevista dos acessos.'],
  ['02', 'Estrutura e copy', 'Organizamos a sequência das seções e escrevemos os textos para apresentar a oferta, responder objeções e conduzir o visitante até a ação.'],
  ['03', 'Direção visual e desenvolvimento', 'Criamos uma experiência personalizada, responsiva e alinhada ao posicionamento da marca, sem depender de um template genérico.'],
  ['04', 'Integrações e mensuração', 'Configuramos os recursos previstos no plano, como WhatsApp, Meta Pixel, eventos, planilha de leads, UTMs e API de Conversões.'],
  ['05', 'Testes e publicação', 'Validamos a página em celular e computador, revisamos os fluxos e publicamos no domínio definido para o projeto.'],
] as const;

const essencial = ['landing page personalizada', 'versão responsiva para celular e computador', 'estrutura visual alinhada à marca', 'organização das seções com foco comercial', 'copy e hierarquia de conteúdo', 'apresentação de serviços, produtos e diferenciais', 'galeria de imagens, quando necessária', 'botões estratégicos para o WhatsApp', 'instalação do Meta Pixel', 'configuração dos principais eventos de clique e contato', 'publicação do código no GitHub da empresa', 'configuração do domínio disponível', 'testes finais de funcionamento e responsividade'];
const completa = ['filtro personalizado de qualificação', 'perguntas estratégicas adaptadas ao negócio', 'coleta de informações importantes antes do WhatsApp', 'mensagem pré-preenchida com as respostas do lead', 'registro automático em planilha', 'identificação da origem por UTMs', 'eventos personalizados para cada etapa do funil', 'evento de lead qualificado', 'Meta Pixel integrado à API de Conversões', 'deduplicação de eventos', 'testes completos do filtro, planilha, WhatsApp, Pixel e API'];

const faq = [
  ['A landing page funciona no celular?', 'Sim. A estrutura é desenvolvida e testada para celular e computador, com atenção especial à experiência mobile.'],
  ['O domínio está incluído?', 'A configuração pode estar incluída, mas a compra ou renovação do domínio é feita diretamente pela empresa contratante.'],
  ['Existe mensalidade obrigatória?', 'Não. Alterações futuras e manutenção podem ser solicitadas e orçadas conforme a necessidade.'],
  ['A hospedagem é gratuita?', 'O projeto pode ser publicado em uma plataforma com plano gratuito, desde que permaneça dentro dos limites desse plano. Caso seja necessário migrar para um plano pago, a contratação será feita diretamente pela empresa.'],
  ['O código fica com quem?', 'O código será publicado no GitHub da própria empresa, que continuará com acesso ao projeto.'],
  ['A página já inclui os textos?', 'Sim. A organização e a copy das seções fazem parte da entrega, com base nas informações fornecidas durante o briefing.'],
  ['Vocês fazem as fotos e os vídeos?', 'A produção de fotos e vídeos não está incluída, salvo quando descrita expressamente na proposta. A empresa deverá fornecer os materiais necessários ou contratar a produção separadamente.'],
  ['Qual é o prazo?', 'O prazo será definido após o briefing e dependerá da complexidade da página, do envio dos materiais e das integrações necessárias.'],
  ['A opção Completa substitui um CRM?', 'Não. A planilha e o filtro ajudam a organizar e qualificar os contatos, mas não substituem necessariamente um CRM completo.'],
  ['É possível integrar com outras ferramentas?', 'Sim, dependendo da ferramenta e da viabilidade técnica. Integrações não previstas serão avaliadas e orçadas separadamente.'],
] as const;

const TESE = 'A landing page não deve ser apenas o destino do anúncio. Ela deve continuar a venda.';

/* ===== topo: jornada do anúncio ao contato ===== */
const NOTAS = [
  'A pessoa vê o anúncio e se interessa.',
  'Chega numa página que explica a oferta e mostra o próximo passo.',
  'Toca no botão e a conversa já começa com contexto.',
  'Você recebe o contato sabendo de onde ele veio e o que procura.',
];
const ROTULOS = ['1 Anúncio', '2 Página', '3 WhatsApp', '4 Contato'];

function Jornada() {
  const [atual, setAtual] = useState(0);
  const [saiu, setSaiu] = useState<number | null>(null);
  const [tocando, setTocando] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [visivel, setVisivel] = useState(true);
  const raiz = useRef<HTMLDivElement>(null);
  const nota = useRef<HTMLParagraphElement>(null);
  const atualRef = useRef(0);

  useEffect(() => { if (menosMovimento()) setPausado(true); }, []);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const vigia = new IntersectionObserver(es => setVisivel(es[0].isIntersecting));
    vigia.observe(el);
    const aba = () => setVisivel(!document.hidden);
    document.addEventListener('visibilitychange', aba);
    return () => { vigia.disconnect(); document.removeEventListener('visibilitychange', aba); };
  }, []);

  const mostra = useCallback((n: number) => {
    const antes = atualRef.current;
    atualRef.current = n;
    setSaiu(n > antes ? antes : null);
    setAtual(n);
    setTocando(false);
    const p = nota.current;
    if (p) { p.classList.remove('troca'); void p.offsetWidth; p.classList.add('troca'); }
  }, []);

  useEffect(() => {
    if (saiu === null) return;
    const t = setTimeout(() => setSaiu(null), 460);
    return () => clearTimeout(t);
  }, [saiu]);

  useEffect(() => {
    if (pausado || !visivel) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (atual < 2) timers.push(setTimeout(() => setTocando(true), 1700));
    timers.push(setTimeout(() => mostra((atual + 1) % 4), atual === 3 ? 3400 : 2500));
    return () => timers.forEach(clearTimeout);
  }, [atual, pausado, visivel, mostra]);

  const classe = (k: number) => `j-cena${k === atual ? ' vista' : ''}${k === saiu ? ' saiu' : ''}`;
  const alvo = (k: number, base: string) => `${base} alvo-t${tocando && k === atual ? ' tocando' : ''}`;

  return (
    <div className="jornada" ref={raiz} role="group" aria-label="Do anúncio ao contato, em quatro passos">
      <div className="j-passos">
        {ROTULOS.map((r, k) => (
          <button
            key={r}
            type="button"
            aria-current={k === atual ? 'step' : undefined}
            className={k < atual ? 'feito' : undefined}
            onClick={() => mostra(k)}
          >
            {r}
          </button>
        ))}
        <button type="button" className="pausa" aria-pressed={pausado} onClick={() => setPausado(p => !p)}>
          {pausado ? 'Continuar' : 'Pausar'}
        </button>
      </div>
      <div className="j-meio">
        <div className="j-fone" aria-hidden="true">
          <div className="j-tela">
            <div className={classe(0)}>
              <div className="j-top"><i></i><span>sua empresa<small>Patrocinado</small></span></div>
              <div className="j-img">A sua oferta, num anúncio.</div>
              <div className={alvo(0, 'j-bt claro')}>Saiba mais <span>›</span></div>
            </div>
            <div className={classe(1)}>
              <div className="j-t">Sua empresa, sua oferta.</div>
              <div className="j-l"></div><div className="j-l c"></div>
              <div className="j-img" style={{ background: 'var(--am-cl)' }}></div>
              <div className="j-l"></div><div className="j-l c"></div>
              <div className={alvo(1, 'j-bt')}>Falar no WhatsApp</div>
            </div>
            <div className={classe(2)}>
              <div className="j-zap">
                <div className="j-top"><i></i><span>Sua empresa</span></div>
                <div className="j-msg">Olá! Vim pelo anúncio e quero um orçamento.</div>
              </div>
            </div>
            <div className={classe(3)}>
              <div className="j-top"><i style={{ background: 'var(--am)' }}></i><span>Seus contatos</span></div>
              <div className="j-ct novo"><b>Novo contato</b>Veio do anúncio no Instagram. Procura um orçamento.<br /><span className="tag-q">chegou agora</span></div>
              <div className="j-ct velho"><b>Contato de ontem</b>Veio do Google. Quer agendar uma visita.</div>
            </div>
          </div>
        </div>
        <div className="j-nota" aria-live="polite">
          <span>{atual + 1}</span>
          <p ref={nota}>{NOTAS[atual]}</p>
        </div>
      </div>
    </div>
  );
}

/* ===== simulador do que acontece depois do clique ===== */
type Plano = 'essencial' | 'completa';
type Recurso = 'pixel' | 'utm' | 'api' | 'planilha' | 'dedup';
const RECURSOS: [Recurso, string, string][] = [
  ['pixel', 'Meta Pixel', 'Registra ações importantes realizadas na página, como cliques e contatos.'],
  ['utm', 'UTMs', 'Identificam de qual campanha, anúncio ou canal o visitante veio.'],
  ['api', 'API de Conversões', 'Envia eventos ao Meta por uma integração adicional, ajudando a tornar a mensuração mais confiável.'],
  ['planilha', 'Planilha de leads', 'Organiza automaticamente os contatos e as informações coletadas no filtro.'],
  ['dedup', 'Deduplicação', 'Evita que o mesmo evento seja contado duas vezes quando navegador e servidor enviam o mesmo sinal.'],
];
const PERGUNTAS: [string, string[]][] = [
  ['O que você procura?', ['Um orçamento', 'Agendar uma visita', 'Tirar uma dúvida']],
  ['Para quando?', ['Esta semana', 'Este mês', 'Ainda estou pesquisando']],
];

function Simulador() {
  const [plano, setPlano] = useState<Plano>('completa');
  const [etapa, setEtapa] = useState(0);
  const [resp, setResp] = useState<string[]>([]);
  const [hora, setHora] = useState('');
  const cena = useRef<HTMLDivElement>(null);
  const interagiu = useRef(false);

  useEffect(() => {
    if (!interagiu.current) return;
    cena.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [etapa, plano]);

  const reinicia = (p: Plano = plano) => { interagiu.current = true; setPlano(p); setEtapa(0); setResp([]); };
  const agora = () => { const d = new Date(); setHora(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')); };
  const clicaZap = () => { interagiu.current = true; agora(); setEtapa(plano === 'completa' ? 1 : PERGUNTAS.length + 1); };
  const responde = (r: string) => {
    interagiu.current = true;
    agora();
    setResp(v => { const n = [...v]; n[etapa - 1] = r; return n; });
    setEtapa(e => e + 1);
  };

  let acesas: Partial<Record<Recurso, string>> = {};
  let tela: ReactNode;
  let lado: ReactNode;
  const origem = plano === 'completa' ? <span className="origem">chegou por: Instagram · anúncio de dezembro</span> : null;

  if (etapa === 0) {
    tela = (
      <>
        {origem}
        <div className="mini-t">Sua empresa, sua oferta.</div>
        <div className="mini-l"></div><div className="mini-l c"></div><div className="mini-img"></div><div className="mini-l"></div><div className="mini-l c"></div>
        <button type="button" className="bt" onClick={clicaZap}>Falar no WhatsApp</button>
      </>
    );
    lado = (
      <>
        <h3>Página de exemplo</h3>
        <p className="leg">{plano === 'completa' ? 'Na opção Completa, o clique abre o filtro de qualificação antes do WhatsApp.' : 'Na opção Essencial, o clique leva o visitante direto ao WhatsApp.'}</p>
      </>
    );
    if (plano === 'completa') acesas = { utm: 'Origem guardada desde a chegada' };
  } else if (etapa <= PERGUNTAS.length) {
    const [p, ops] = PERGUNTAS[etapa - 1];
    tela = (
      <>
        {origem}
        <span className="prog">Pergunta {etapa} de {PERGUNTAS.length}</span>
        <div className="perg">{p}</div>
        <div className="chips">{ops.map(o => <button key={o} type="button" onClick={() => responde(o)}>{o}</button>)}</div>
      </>
    );
    lado = (
      <>
        <h3>Filtro de qualificação</h3>
        <p className="leg">Perguntas estratégicas adaptadas ao negócio, respondidas antes do WhatsApp.</p>
      </>
    );
    acesas = { utm: 'Origem guardada desde a chegada', pixel: 'Etapa do funil registrada' };
  } else if (plano === 'completa') {
    const msg = `Olá! Procuro: ${(resp[0] ?? '').toLowerCase()}. Prazo: ${(resp[1] ?? '').toLowerCase()}. Vim pelo Instagram (anúncio de dezembro).`;
    tela = (
      <div className="zap">
        <div className="quem"><i></i>Sua empresa</div>
        <div className="msg">{msg}<small>{hora}</small></div>
        <p className="aviso-z">O atendimento já começa sabendo o que a pessoa quer e de onde ela veio.</p>
      </div>
    );
    lado = (
      <>
        <h3>Registro automático em planilha</h3>
        <div className="planilha">
          <div className="t"><span>Leads</span><span className="tag-q">1 novo · qualificado</span></div>
          <table>
            <thead><tr><th>Origem</th><th>Procura</th><th>Prazo</th></tr></thead>
            <tbody>
              <tr className="novo"><td>Instagram · anúncio de dezembro</td><td>{resp[0]}</td><td>{resp[1]}</td></tr>
              <tr><td>Google · pesquisa</td><td>Agendar uma visita</td><td>Este mês</td></tr>
            </tbody>
          </table>
        </div>
        <p className="leg">Navegador e servidor avisaram o mesmo contato. Contado uma vez só.</p>
      </>
    );
    acesas = { pixel: 'Contato e lead qualificado registrados', utm: 'Origem: Instagram, anúncio de dezembro', api: 'Mesmo sinal enviado pelo servidor', planilha: 'Nova linha criada', dedup: 'Contado 1 vez, não 2' };
  } else {
    tela = (
      <div className="zap">
        <div className="quem"><i></i>Sua empresa</div>
        <div className="msg">Olá! Vim do site e quero saber mais.<small>{hora}</small></div>
        <p className="aviso-z">A conversa chega. Quem é, o que procura e de onde veio, o atendimento pergunta.</p>
      </div>
    );
    lado = (
      <>
        <h3>O que a opção Essencial entrega</h3>
        <p className="leg">Botão estratégico para o WhatsApp e Meta Pixel com os principais eventos de clique e contato.</p>
        <p className="fora">Não inclui filtro de qualificação, planilha automática de leads ou API de Conversões.</p>
      </>
    );
    acesas = { pixel: 'Clique e contato registrados' };
  }

  return (
    <div className="sim">
      <div className="bancada">
        <div className="controles">
          <div className="alterna" data-v={plano} role="group" aria-label="Opção simulada">
            {(['essencial', 'completa'] as const).map(p => (
              <button key={p} type="button" aria-pressed={plano === p} onClick={() => reinicia(p)}>
                {p === 'essencial' ? 'Essencial' : 'Completa'}
              </button>
            ))}
          </div>
          <button type="button" className="recomeca" onClick={() => reinicia()}>Recomeçar</button>
        </div>
        <div className="palco-s">
          <div className="fone"><div className="tela"><div className="bar"><i></i></div>
            <div className="cena" key={`${plano}-${etapa}`} ref={cena} aria-live="polite">{tela}</div>
          </div></div>
          <div className="saida" aria-live="polite">{lado}</div>
        </div>
        <p className="exemplo">Simulação ilustrativa: toque no botão da página de exemplo. Nada é enviado.</p>
      </div>
      <div>
        <ul className="recursos">
          {RECURSOS.map(([id, t, d]) => (
            <li key={id} className={acesas[id] ? 'acesa' : undefined}>
              <span className="luz" aria-hidden="true"></span>
              <h3>{t}</h3>
              <p>{d}</p>
              {acesas[id] ? <span className="est">{acesas[id]}</span> : null}
            </li>
          ))}
        </ul>
        <p className="nota">Nota: Os recursos utilizados dependem da opção contratada e das necessidades do projeto.</p>
      </div>
    </div>
  );
}

export default function PropostaLandingPage() {
  const raiz = useRef<HTMLDivElement>(null);
  const numG = useRef<HTMLSpanElement>(null);
  const [ativo, setAtivo] = useState(0);

  useEffect(() => {
    // Title, description, canonical e schema desta página são gerados em
    // build-time (scripts/seo-routes.mjs + scripts/prerender.mjs), para que
    // fiquem no HTML servido e não dependam de JavaScript.
    trackEvent('ViewLandingPageProposal');
  }, []);

  /* movimento: só liga quando o aparelho aceita. Grifo e frase-tese entram aqui. */
  useEffect(() => {
    const el = raiz.current;
    if (!el || menosMovimento()) return;
    const grifos = [...el.querySelectorAll<HTMLElement>('.g')];
    // grifos já visíveis ficam desenhados, para não piscar ao ligar o movimento
    grifos.forEach(g => { if (g.getBoundingClientRect().top < window.innerHeight) g.classList.add('on'); });
    el.classList.add('anima');
    const vigiaGrifo = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('on'); vigiaGrifo.unobserve(e.target); }
    }), { threshold: 0.7 });
    grifos.filter(g => !g.classList.contains('on')).forEach(g => vigiaGrifo.observe(g));

    const tese = el.querySelector<HTMLElement>('.tese p');
    const palavras = tese ? [...tese.querySelectorAll<HTMLElement>('.w')] : [];
    let pedido = false;
    const acende = () => {
      pedido = false;
      const linha = window.innerHeight * 0.72;
      palavras.forEach(w => w.classList.toggle('on', w.getBoundingClientRect().top < linha));
    };
    const aoRolar = () => { if (!pedido) { pedido = true; requestAnimationFrame(acende); } };
    const vigiaTese = new IntersectionObserver(es => {
      if (es[0].isIntersecting) window.addEventListener('scroll', aoRolar, { passive: true });
      else window.removeEventListener('scroll', aoRolar);
      acende();
    });
    if (tese) vigiaTese.observe(tese);

    return () => {
      vigiaGrifo.disconnect();
      vigiaTese.disconnect();
      window.removeEventListener('scroll', aoRolar);
      el.classList.remove('anima');
    };
  }, []);

  /* processo: o passo que cruza o meio da tela acende e troca o número gigante */
  useEffect(() => {
    const itens = [...(raiz.current?.querySelectorAll<HTMLElement>('.passos li') ?? [])];
    const vigia = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) setAtivo(Number((e.target as HTMLElement).dataset.k));
    }), { rootMargin: '-45% 0px -45% 0px' });
    itens.forEach(li => vigia.observe(li));
    return () => vigia.disconnect();
  }, []);

  useEffect(() => {
    const n = numG.current;
    if (!n) return;
    n.classList.remove('troca'); void n.offsetWidth; n.classList.add('troca');
  }, [ativo]);

  const abreFaq = (e: MouseEvent<HTMLElement>) => {
    const d = e.currentTarget.parentElement as HTMLDetailsElement | null;
    if (d && !d.open) trackEvent('ClickFAQItem');
  };

  return (
    <div className="plp" ref={raiz}>
      <link rel="stylesheet" href={FONTES_URL} precedence="default" />
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>

      <header className="topo">
        <div className="env">
          <Link className="marca" to="/" aria-label="Dácora, página inicial">DÁCORA</Link>
          <nav className="menu" aria-label="Seções">
            <a href="#como-funciona">Como funciona</a>
            <a href="#opcoes">Opções</a>
            <a href="#duvidas">Dúvidas</a>
            <Zap evento="ClickHeroWhatsApp" className="bt peq">Solicitar proposta</Zap>
          </nav>
          <Zap evento="ClickHeroWhatsApp" className="bt peq so-cel">Solicitar proposta</Zap>
        </div>
      </header>

      <main id="conteudo">
        {/* 1 · herói */}
        <section className="heroi">
          <div className="env">
            <div className="topo-h">
              <span className="rot">Landing pages estratégicas</span>
              <h1 className="d">Uma página bonita chama atenção. Uma página bem planejada <em className="g">transforma interesse em contato.</em></h1>
            </div>
            <div>
              <p className="sub">Criamos landing pages personalizadas para apresentar sua oferta com clareza, conduzir o visitante até a ação e gerar oportunidades reais para o seu negócio.</p>
              <p className="reune">Estratégia, copy, design, desenvolvimento e mensuração reunidos em uma única entrega.</p>
              <div className="acao">
                <Zap evento="ClickHeroWhatsApp" className="bt">Quero uma landing page que converte <span className="seta" aria-hidden="true">→</span></Zap>
                <span className="miudo">Atendimento personalizado para empresas e profissionais.</span>
              </div>
            </div>
            <figure className="palco">
              <div className="moldura">
                <Jornada />
                <figcaption className="dica"><span><b>Do anúncio ao contato.</b> É esse caminho que a página precisa conduzir.</span></figcaption>
              </div>
            </figure>
          </div>
        </section>

        {/* 2 · o problema */}
        <section className="faixa escura problema">
          <div className="env">
            <div>
              <span className="rot">Mais do que presença digital</span>
              <h2 className="d">Ter uma página no ar não significa ter uma página <em className="g">preparada para vender.</em></h2>
            </div>
            <div className="corpo">
              <p>Muitas páginas apresentam informações, mas não ajudam o visitante a entender por que deveria escolher aquela empresa, qual é o próximo passo ou o que acontece depois do clique.</p>
              <p>Quando a oferta está confusa, a navegação é ruim no celular ou o contato chega ao WhatsApp sem contexto, parte do investimento em divulgação se perde antes mesmo do atendimento começar.</p>
            </div>
          </div>
        </section>

        {/* 3 · a frase-tese, palavra por palavra */}
        <section className="faixa amarela tese" aria-label="A landing page continua a venda">
          <div className="env">
            <p className="d">
              {TESE.split(' ').map((w, k) => <span key={k}><span className="w">{w}</span>{' '}</span>)}
            </p>
          </div>
        </section>

        {/* 4 · estratégia */}
        <section className="faixa creme">
          <div className="env dupla inv">
            <div>
              <span className="rot">Antes do design</span>
              <h2 className="d">A página começa pelo <em className="g">entendimento do seu negócio.</em></h2>
              <div className="corpo">
                <p>Antes de definir cores, blocos e botões, organizamos a oferta, os diferenciais, o público e a ação que o visitante precisa realizar.</p>
                <p>Isso permite construir uma página coerente com o posicionamento da empresa e com a jornada de quem chega pelos anúncios, pelo Instagram, pelo Google ou por uma indicação.</p>
              </div>
              <ol className="nums">
                <li><span>1</span>Clareza da oferta;</li>
                <li><span>2</span>Hierarquia das informações;</li>
                <li><span>3</span>Argumentos comerciais;</li>
                <li><span>4</span>Redução de objeções;</li>
                <li><span>5</span>Caminho até o contato.</li>
              </ol>
              <p className="fecho d">Design sem estratégia decora. Estratégia bem apresentada conduz.</p>
            </div>
            <figure className="cartao-f">
              <img
                src="/img/estrategia-planejamento-1000.webp"
                srcSet="/img/estrategia-planejamento-640.webp 640w, /img/estrategia-planejamento-1000.webp 1000w"
                sizes="(min-width: 1000px) 540px, 100vw"
                alt="Estratégia e planejamento de landing page"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        {/* 5 · como funciona */}
        <section className="faixa" id="como-funciona">
          <div className="env proc">
            <div className="fixo">
              <span className="rot">Processo</span>
              <h2 className="d">Da ideia à <em className="g">página publicada.</em></h2>
              <div className="gigante" aria-hidden="true"><span ref={numG}>{passos[ativo][0]}</span></div>
            </div>
            <ol className="passos">
              {passos.map(([n, t, d], k) => (
                <li key={n} data-k={k} className={k === ativo ? 'ativo' : undefined}>
                  <span className="n">{n}.</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6 · celular e WhatsApp */}
        <section className="faixa escura">
          <div className="env dupla">
            <div>
              <span className="rot">Pensada para o uso real</span>
              <h2 className="d">Seu cliente provavelmente vai conhecer sua oferta pelo celular.</h2>
              <div className="corpo">
                <p>Por isso, a experiência mobile não será uma adaptação feita no final. Ela será considerada desde o início da estrutura.</p>
                <p>Textos, botões, imagens, formulários e contato pelo WhatsApp serão organizados para facilitar a leitura e reduzir atritos no caminho até a conversa.</p>
              </div>
              <ul className="pilulas">
                <li>carregamento otimizado</li><li>leitura confortável</li><li>botões fáceis de tocar</li><li>CTA visível</li><li>formulários simples</li><li>mensagem de WhatsApp com contexto</li>
              </ul>
              <p className="destaque d">Menos esforço para navegar. Mais clareza para decidir.</p>
            </div>
            <figure className="cartao-f alto" style={{ maxWidth: 440 }}>
              <img
                src="/img/landing-page-mobile-1000.webp"
                srcSet="/img/landing-page-mobile-640.webp 640w, /img/landing-page-mobile-1000.webp 1000w"
                sizes="(min-width: 1000px) 440px, 100vw"
                alt="Landing page da Dácora acessada pelo celular"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </section>

        {/* 7 · opções */}
        <section className="faixa" id="opcoes">
          <div className="env">
            <div className="opc-cab">
              <span className="rot">Escolha a estrutura</span>
              <h2 className="d">Uma solução para apresentar. Outra para apresentar, <em className="g">qualificar e medir.</em></h2>
              <p>A estrutura ideal depende do objetivo da página e da complexidade da jornada comercial.</p>
            </div>
            <div className="planos">
              <article className="plano">
                <h3>OPÇÃO 1 — LANDING PAGE ESSENCIAL</h3>
                <div className="preco"><small>A partir de</small><b>R$ 1.800</b></div>
                <p className="ind">Indicada para apresentar a empresa, fortalecer o posicionamento da marca e direcionar os interessados para o WhatsApp.</p>
                <ul className="itens">{essencial.map(t => <li key={t}>{t}</li>)}</ul>
                <div className="ideal"><b>Ideal para:</b>Empresas que precisam apresentar bem sua oferta e conduzir o visitante diretamente ao atendimento.</div>
                <p className="nao">Não inclui filtro de qualificação, planilha automática de leads ou API de Conversões.</p>
                <Zap evento="ClickEssentialPlan" className="bt sec">Quero a opção Essencial</Zap>
              </article>
              <article className="plano top">
                <span className="selo">MAIS COMPLETA</span>
                <h3>OPÇÃO 2 — LANDING PAGE COMPLETA COM QUALIFICAÇÃO</h3>
                <div className="preco"><small>A partir de</small><b>R$ 2.500</b></div>
                <p className="ind">Indicada para campanhas de anúncios e negócios que precisam receber contatos mais organizados antes do atendimento.</p>
                <p className="mais">Inclui tudo da opção Essencial, mais:</p>
                <ul className="itens">{completa.map(t => <li key={t}>{t}</li>)}</ul>
                <div className="ideal"><b>Ideal para:</b>Empresas que anunciam, recebem volume de contatos e precisam identificar melhor quem chegou, o que procura e de onde veio.<p className="obs">Na prática, o atendimento recebe mais contexto e as campanhas passam a contar com sinais mais confiáveis sobre os contatos gerados.</p></div>
                <Zap evento="ClickCompletePlan" className="bt">Quero a opção Completa</Zap>
              </article>
            </div>
            <p className="ref">Os valores são referências iniciais. O investimento final pode variar conforme quantidade de conteúdo, integrações, funcionalidades e necessidades específicas do projeto.</p>
            <p className="ref pf-ponte">Quer começar com algo pronto e mais simples? <Link to="/pagina-de-filtros">Conheça a página de filtros, com 15 dias grátis</Link>.</p>
          </div>
        </section>

        {/* 8 · depois do clique: simulador */}
        <section className="faixa escura" id="depois">
          <div className="env">
            <div className="sim-cab">
              <span className="rot">O que acontece depois do clique</span>
              <h2 className="d">Uma página profissional também precisa produzir <em className="g">informação útil.</em></h2>
              <div className="corpo"><p>Quando a estrutura de mensuração está bem configurada, é possível acompanhar ações importantes, entender a origem dos contatos e melhorar as campanhas com base no comportamento real dos visitantes.</p></div>
            </div>
            <Simulador />
          </div>
        </section>

        {/* 9 · propriedade */}
        <section className="faixa creme prop">
          <div className="env">
            <span className="rot">Sem amarras desnecessárias</span>
            <h2 className="d">O projeto continua sendo da <em className="g">empresa que contratou.</em></h2>
            <div className="corpo">
              <p>O código será publicado no GitHub da própria empresa, permitindo que ela mantenha acesso à estrutura desenvolvida.</p>
              <p>A página poderá ser publicada em uma plataforma compatível com plano gratuito, desde que o projeto permaneça dentro dos limites oferecidos pelo serviço. O domínio será contratado diretamente pela empresa, caso ainda não esteja disponível.</p>
            </div>
            <ul className="checks">
              <li>não há mensalidade obrigatória de manutenção</li>
              <li>alterações futuras podem ser orçadas separadamente</li>
              <li>a empresa pode continuar com a Dácora ou contratar outro profissional</li>
              <li>eventual plano pago de hospedagem será contratado diretamente pela empresa</li>
              <li>novas páginas, seções ou integrações não previstas serão orçadas à parte</li>
            </ul>
            <p className="livre d">Você não fica preso a uma hospedagem proprietária nem perde acesso ao código do projeto.</p>
          </div>
        </section>

        {/* 10 · quem está por trás */}
        <section className="faixa amarela">
          <div className="env">
            <div className="quem-cab">
              <span className="rot">Estratégia e execução</span>
              <h2 className="d">Uma entrega construída com visão comercial e estrutura técnica.</h2>
              <p>A proposta reúne a experiência comercial e de comunicação da Fernanda Corá com a estratégia digital e a execução técnica da Dácora.</p>
              <p>Cada projeto é pensado para traduzir a oferta da empresa em uma experiência clara, profissional e preparada para receber tráfego.</p>
            </div>
            <div className="duo">
              <article className="pessoa">
                <div className="foto">
                  <img
                    src="/img/fernanda-cora-1000.webp"
                    srcSet="/img/fernanda-cora-640.webp 640w, /img/fernanda-cora-1000.webp 1000w"
                    sizes="(min-width: 1000px) 600px, 100vw"
                    alt="Fernanda Corá"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="txt">
                  <h3>Fernanda Corá</h3>
                  <p>Parceira comercial e de comunicação, responsável por contribuir com o entendimento do negócio, posicionamento da oferta e relação com o cliente.</p>
                </div>
              </article>
              <article className="pessoa">
                <div className="wm" aria-hidden="true">DÁCORA</div>
                <div className="txt">
                  <h3>Dácora Performance Digital</h3>
                  <p>Estratégia, desenvolvimento, mensuração e integração da landing page com os canais de aquisição e atendimento.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 11 · dúvidas */}
        <section className="faixa faq" id="duvidas">
          <div className="env">
            <div className="cab">
              <span className="rot">Dúvidas frequentes</span>
              <h2 className="d">Antes de começar, vale esclarecer.</h2>
            </div>
            <div className="faq-l">
              {faq.map(([q, r]) => (
                <details key={q}>
                  <summary onClick={abreFaq}>{q}</summary>
                  <p>{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 12 · chamada final */}
        <section className="faixa escura final">
          <div className="env">
            <span className="mk" aria-hidden="true">DÁCORA</span>
            <h2 className="d">Sua oferta merece mais do que uma <em className="g">página improvisada.</em></h2>
            <p>Vamos construir uma landing page capaz de apresentar seu negócio com clareza, receber tráfego e conduzir o visitante até o próximo passo.</p>
            <Zap evento="ClickFinalWhatsApp" className="bt">Conversar sobre meu projeto <span className="seta" aria-hidden="true">→</span></Zap>
            <span className="miudo">Conte brevemente o que sua empresa oferece e qual é o objetivo da página.</span>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <div className="env">
          <p>&copy; {new Date().getFullYear()} Dácora Performance Digital<br />Estratégia apresenta. Estrutura conduz. Mensuração melhora.</p>
          <nav aria-label="Rodapé">
            <Link to="/">Página Inicial</Link>
            <a href="https://www.instagram.com/dacora.com.br/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <Link to="/politica-de-privacidade">Política de Privacidade</Link>
            <Zap evento="ClickFooterWhatsApp">WhatsApp</Zap>
          </nav>
        </div>
      </footer>

      <Zap evento="ClickFloatingWhatsApp" className="flutua" rotulo="Conversar agora pelo WhatsApp">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
      </Zap>
    </div>
  );
}
