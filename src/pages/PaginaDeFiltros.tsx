import { Link } from 'react-router-dom';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
/* Página de filtros (oferta da Prospecção Ativa, aprovada pelo PO em 15/12/2026):
   amostra simples grátis por 15 dias; depois R$ 500 de entrada + R$ 97/mês.
   Identidade Boca do Povo, a mesma de /proposta-landing-page (pedido do PO,
   15/12/2026). Reaproveita o estilo .plp, que entra pelo index.css; o que é só
   desta página mora em pagina-de-filtros.css, dentro de .plp.pf. */

const MSG_ZAP = 'Olá! Vim do site da Dácora e quero testar a página de filtros por 15 dias.';
const CONTACT_LINK = `https://wa.me/5519988947233?text=${encodeURIComponent(MSG_ZAP)}`;
const GOOGLE_ADS_CONVERSION_SEND_TO = 'AW-18415625900/F2OMCMWG1-kcEKzNoM1E';
const FONTES_URL =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&display=swap';

/* Mesma medição de contato da página de landing pages (Pixel, GA4/Google Ads e API de Conversões). */
const trackEvent = (eventName: string, options: { googleAdsConversion?: boolean } = {}) => {
  if (typeof window === 'undefined') return;
  const eventId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'evt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 11);
  const w = window as any;
  if (w.fbq) w.fbq('trackCustom', eventName, {}, { eventID: eventId });
  if (w.gtag) {
    w.gtag('event', eventName, { event_category: 'Pagina de Filtros', event_label: eventName });
    if (options.googleAdsConversion) w.gtag('event', 'conversion', { send_to: GOOGLE_ADS_CONVERSION_SEND_TO });
  }
  const fbp = document.cookie.split('; ').find(r => r.startsWith('_fbp='))?.split('=')[1] || null;
  const fbc = document.cookie.split('; ').find(r => r.startsWith('_fbc='))?.split('=')[1] || null;
  fetch('/api/meta-capi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ eventName, eventId, eventUrl: window.location.href, userAgent: navigator.userAgent, fbp, fbc }),
  }).catch(err => console.error('CAPI fetch error:', err));
};

const menosMovimento = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* ===== o momento da página: o visitante faz o papel do cliente ===== */
const PERGUNTAS: [string, string[]][] = [
  ['O que você procura?', ['Um orçamento', 'Agendar um horário', 'Tirar uma dúvida']],
  ['Para quando?', ['Hoje ou amanhã', 'Esta semana', 'Ainda estou pesquisando']],
];
const LEGENDAS = [
  'A pessoa manda “oi” e recebe a sua saudação, com o link das perguntas.',
  'Ela responde em poucos toques, sem digitar nada.',
  'Ela responde em poucos toques, sem digitar nada.',
  'A conversa volta para você já dizendo o que ela quer e para quando.',
];

function Demonstracao() {
  const [etapa, setEtapa] = useState(0);
  const [resp, setResp] = useState<string[]>([]);
  const [hora, setHora] = useState('');
  const cena = useRef<HTMLDivElement>(null);
  const interagiu = useRef(false);

  useEffect(() => {
    if (!interagiu.current) return;
    cena.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [etapa]);

  const agora = () => { const d = new Date(); setHora(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')); };
  const avanca = () => { interagiu.current = true; agora(); setEtapa(e => e + 1); };
  const responde = (r: string) => {
    setResp(v => { const n = [...v]; n[etapa - 1] = r; return n; });
    avanca();
    if (etapa === PERGUNTAS.length) trackEvent('PfDemoConcluida');
  };
  const recomeca = () => { interagiu.current = true; setEtapa(0); setResp([]); };

  let tela: ReactNode;
  if (etapa === 0) {
    tela = (
      <div className="zap">
        <div className="quem"><i></i>Sua empresa</div>
        <div className="msg cli">oi, quanto custa?</div>
        <div className="msg sua">
          Olá! Para te atender mais rápido, responda 2 perguntinhas:
          <button type="button" className="pf-link" onClick={avanca}>Responder agora</button>
          <small>mensagem de saudação automática</small>
        </div>
      </div>
    );
  } else if (etapa <= PERGUNTAS.length) {
    const [p, ops] = PERGUNTAS[etapa - 1];
    tela = (
      <>
        <span className="prog">Pergunta {etapa} de {PERGUNTAS.length}</span>
        <div className="perg">{p}</div>
        <div className="chips">{ops.map(o => <button key={o} type="button" onClick={() => responde(o)}>{o}</button>)}</div>
      </>
    );
  } else {
    tela = (
      <div className="zap">
        <div className="quem"><i></i>Sua empresa</div>
        <div className="msg">
          Olá! Procuro: {(resp[0] ?? '').toLowerCase()}. Para quando: {(resp[1] ?? '').toLowerCase()}.
          <small>{hora}</small>
        </div>
        <p className="aviso-z">Você já sabe o que responder, e quem está com pressa.</p>
        <button type="button" className="recomeca" onClick={recomeca}>Ver de novo</button>
      </div>
    );
  }

  return (
    <div className="pf-demo">
      <div className="fone"><div className="tela"><div className="bar"><i></i></div>
        <div className="cena" key={etapa} ref={cena} aria-live="polite">{tela}</div>
      </div></div>
      <div className="pf-leg">
        <span className="pf-n" aria-hidden="true">{etapa === 0 ? 1 : etapa > PERGUNTAS.length ? 3 : 2}</span>
        <p>{LEGENDAS[etapa]}</p>
        <p className="exemplo">Toque na tela para fazer o papel do seu cliente. Exemplo ilustrativo: nada é enviado.</p>
      </div>
    </div>
  );
}

/* ===== os 15 dias ===== */
function QuinzeDias() {
  const raiz = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (menosMovimento()) { el.classList.add('cheio'); return; }
    const vigia = new IntersectionObserver(es => {
      if (es[0].isIntersecting) { el.classList.add('cheio'); vigia.disconnect(); }
    }, { threshold: 0.5 });
    vigia.observe(el);
    return () => vigia.disconnect();
  }, []);
  return (
    <ol className="pf-dias" ref={raiz} aria-label="Os 15 dias de amostra">
      {Array.from({ length: 15 }, (_, k) => (
        <li key={k} style={{ ['--k' as string]: k }} className={k === 14 ? 'ult' : undefined}>
          <span>{k + 1}</span>
        </li>
      ))}
      <li className="fim" style={{ ['--k' as string]: 15 }} aria-label="Depois do dia 15, a amostra sai do ar">
        <span aria-hidden="true">✕</span>
      </li>
    </ol>
  );
}

const PASSOS = [
  ['01', 'A gente monta a amostra', 'Uma página simples, com poucas perguntas, pronta para você usar no seu atendimento.'],
  ['02', 'Você cola o link', 'Na mensagem de saudação do WhatsApp Business ou na bio do Instagram. Seu anúncio continua do jeito que está.'],
  ['03', 'A conversa volta com as respostas', 'A pessoa responde em poucos toques e cai de novo no seu WhatsApp, com uma mensagem já escrita dizendo o que procura e para quando.'],
] as const;

const FAQ = [
  ['Preciso mexer no meu anúncio?', 'Não. Você só cola o link na mensagem de saudação do WhatsApp Business ou na bio do Instagram. O anúncio continua igual.'],
  ['Eu pago alguma coisa durante os 15 dias?', 'Não. A amostra é grátis. No fim dos 15 dias ela sai do ar, e você decide se quer continuar.'],
  ['O que acontece se eu não quiser continuar?', 'Nada. A página sai do ar no fim dos 15 dias e não há cobrança.'],
  ['A amostra já vem com a minha marca?', 'Não. A amostra é simples, para você ver funcionando no seu dia a dia. As perguntas ajustadas ao seu atendimento e a sua marca entram na entrada de R$ 500.'],
  ['O que a mensalidade de R$ 97 cobre?', 'Manter a página no ar e ajustar as perguntas quando o seu atendimento mudar.'],
  ['Preciso ter WhatsApp Business?', 'Para usar a mensagem de saudação, sim: é um recurso do WhatsApp Business, que é gratuito. Sem ele, o link pode ir na bio do Instagram.'],
  ['Isso garante mais vendas?', 'Não prometemos número. A página faz a conversa chegar com mais informação; quem fecha a venda continua sendo o seu atendimento.'],
] as const;

export default function PaginaDeFiltros() {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Title, description, canonical e schema vêm do pré-render (scripts/seo-routes.mjs).
    trackEvent('ViewPaginaDeFiltros');
  }, []);

  /* grifo amarelo nos títulos: só liga quando o aparelho aceita movimento */
  useEffect(() => {
    const el = raiz.current;
    if (!el || menosMovimento()) return;
    const grifos = [...el.querySelectorAll<HTMLElement>('.g')];
    grifos.forEach(g => { if (g.getBoundingClientRect().top < window.innerHeight) g.classList.add('on'); });
    el.classList.add('anima');
    const vigia = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('on'); vigia.unobserve(e.target); }
    }), { threshold: 0.7 });
    grifos.filter(g => !g.classList.contains('on')).forEach(g => vigia.observe(g));
    return () => { vigia.disconnect(); el.classList.remove('anima'); };
  }, []);

  const abreFaq = (e: MouseEvent<HTMLElement>) => {
    const d = e.currentTarget.parentElement as HTMLDetailsElement | null;
    if (d && !d.open) trackEvent('PfClickFAQItem');
  };

  return (
    <div className="plp pf" ref={raiz}>
      <link rel="stylesheet" href={FONTES_URL} precedence="default" />
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>

      <header className="topo">
        <div className="env">
          <Link className="marca" to="/" aria-label="Dácora, página inicial">DÁCORA</Link>
          <nav className="menu" aria-label="Seções">
            <a href="#como-funciona">Como funciona</a>
            <a href="#preco">Preço</a>
            <a href="#duvidas">Dúvidas</a>
            <Zap evento="PfClickTopoWhatsApp" className="bt peq">Quero a amostra</Zap>
          </nav>
          <Zap evento="PfClickTopoWhatsApp" className="bt peq so-cel">Quero a amostra</Zap>
        </div>
      </header>

      <main id="conteudo">
        {/* 1 · herói, com a demonstração */}
        <section className="heroi pf-heroi">
          <div className="env">
            <div>
              <span className="rot">Para negócio local que anuncia no WhatsApp</span>
              <h1 className="d">Saiba o que o cliente quer <em className="g">antes de responder.</em></h1>
              <p className="sub">Uma página com poucas perguntas que a pessoa responde antes de falar com você. A conversa chega dizendo o que ela procura e para quando.</p>
              <p className="reune">Teste grátis por 15 dias, sem mexer no seu anúncio.</p>
              <div className="acao">
                <Zap evento="PfClickHeroiWhatsApp" className="bt">Quero testar grátis por 15 dias <span className="seta" aria-hidden="true">→</span></Zap>
                <span className="miudo">Você fala direto com a gente pelo WhatsApp.</span>
              </div>
            </div>
            <Demonstracao />
          </div>
        </section>

        {/* 2 · o problema */}
        <section className="faixa escura problema">
          <div className="env">
            <div>
              <span className="rot">A rotina de quem anuncia</span>
              <h2 className="d">Anúncio de mensagem traz conversa. <em className="g">Nem toda conversa é cliente.</em></h2>
            </div>
            <div className="corpo">
              <p>Chega “oi”, chega “quanto custa?”, e muita gente some depois da primeira resposta.</p>
              <p>Você ou a sua equipe responde um por um, sem saber quem está pronto para fechar e quem só está olhando.</p>
            </div>
          </div>
        </section>

        {/* 3 · como funciona */}
        <section className="faixa" id="como-funciona">
          <div className="env">
            <span className="rot">Como funciona</span>
            <h2 className="d pf-tit">Três passos, <em className="g">nenhum no seu anúncio.</em></h2>
            <ol className="pf-passos">
              {PASSOS.map(([n, t, d]) => (
                <li key={n}>
                  <span className="n">{n}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4 · os 15 dias */}
        <section className="faixa amarela pf-quinze">
          <div className="env">
            <span className="rot">A amostra</span>
            <h2 className="d">15 dias usando de verdade. <em>Depois, você decide.</em></h2>
            <QuinzeDias />
            <div className="pf-tres">
              <p><b>Dia 1.</b> A amostra entra no ar e você cola o link.</p>
              <p><b>Até o dia 15.</b> Você vê as conversas chegando com as respostas.</p>
              <p><b>Depois do dia 15.</b> A amostra sai do ar. Quer continuar? Seguimos juntos. Não quer? Não paga nada.</p>
            </div>
          </div>
        </section>

        {/* 5 · preço */}
        <section className="faixa" id="preco">
          <div className="env">
            <div className="opc-cab">
              <span className="rot">Para continuar depois da amostra</span>
              <h2 className="d">Um valor para deixar com a sua cara. <em className="g">Outro para manter no ar.</em></h2>
            </div>
            <div className="planos">
              <article className="plano">
                <h3>ENTRADA</h3>
                <div className="preco"><small>Uma vez só</small><b>R$ 500</b></div>
                <ul className="itens">
                  <li>ajustamos as perguntas ao jeito que você atende</li>
                  <li>colocamos a sua marca na página</li>
                </ul>
              </article>
              <article className="plano top">
                <h3>MENSALIDADE</h3>
                <div className="preco"><small>Por mês</small><b>R$ 97</b></div>
                <ul className="itens">
                  <li>a página continua no ar</li>
                  <li>ajustamos as perguntas quando o seu atendimento mudar</li>
                </ul>
              </article>
            </div>
            <div className="pf-cta">
              <Zap evento="PfClickPrecoWhatsApp" className="bt">Começar pela amostra grátis <span className="seta" aria-hidden="true">→</span></Zap>
            </div>
            <p className="ref">Precisa de uma página feita do zero, com planilha de contatos e medição dos anúncios? <Link to="/proposta-landing-page">Conheça as landing pages sob medida</Link>.</p>
          </div>
        </section>

        {/* 6 · dúvidas */}
        <section className="faixa creme faq" id="duvidas">
          <div className="env">
            <div className="cab">
              <span className="rot">Dúvidas frequentes</span>
              <h2 className="d">Antes de testar, vale saber.</h2>
            </div>
            <div className="faq-l">
              {FAQ.map(([q, r]) => (
                <details key={q}>
                  <summary onClick={abreFaq}>{q}</summary>
                  <p>{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 7 · chamada final */}
        <section className="faixa escura final">
          <div className="env">
            <span className="mk" aria-hidden="true">DÁCORA</span>
            <h2 className="d">Teste no seu atendimento, <em className="g">por 15 dias.</em></h2>
            <p>Conte o que o seu negócio faz. A gente monta a amostra e te manda o link.</p>
            <Zap evento="PfClickFinalWhatsApp" className="bt">Quero a amostra grátis <span className="seta" aria-hidden="true">→</span></Zap>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <div className="env">
          <p>&copy; {new Date().getFullYear()} Dácora Performance Digital</p>
          <nav aria-label="Rodapé">
            <Link to="/">Página Inicial</Link>
            <Link to="/proposta-landing-page">Landing pages sob medida</Link>
            <a href="https://www.instagram.com/dacora.com.br/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <Link to="/politica-de-privacidade">Política de Privacidade</Link>
          </nav>
        </div>
      </footer>

      <Zap evento="PfClickFlutuanteWhatsApp" className="flutua" rotulo="Conversar agora pelo WhatsApp">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
      </Zap>
    </div>
  );
}
