/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Home da Dácora — identidade Boca do Povo, nível manifesto da maestro, letra
 * Anybody + Inter Tight. Aprovada pelo PO em 14/12/2026 a partir da prévia
 * docs/previas-boca-do-povo/site-home.html (substitui a remodelação
 * "manifesto" verde de 16/11/2026). Texto da página mantido.
 *
 * O estilo (home-boca.css) entra pelo index.css, para chegar já na página
 * pré-renderizada. Os efeitos moram em ./home-efeitos e só ligam no navegador
 * (useEffect); o HTML pré-renderizado mantém todo o texto, que é o que
 * buscadores e IAs leem.
 */

import { Link } from 'react-router-dom';
import { useEffect, useRef, type CSSProperties } from 'react';
import { iniciarBaloes, iniciarContagem, iniciarEtapas, iniciarGrifos, iniciarVirada } from './home-efeitos';

export const FONTES_BOCA = 'https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,700..900&display=swap';
const CONTACT_LINK = 'https://wa.me/5519988947233?text=Ol%C3%A1%21+Vim+do+site+da+D%C3%A1cora+e+quero+saber+mais';
const GOOGLE_ADS_CONVERSION_SEND_TO = 'AW-18415625900/F2OMCMWG1-kcEKzNoM1E';

/** Só clientes ativos da carteira (conferido em config/clients.json, 16/11/2026). */
const partnerLogos = [
  { file: 'hannover.png', alt: 'Hannover Fondue', width: 488, height: 140 },
  { file: 'dona-raiz.png', alt: 'Dona Raiz', width: 201, height: 140 },
  { file: 'rei-dos-pulverizadores.png', alt: 'Rei dos Pulverizadores', width: 264, height: 140 },
  { file: 'aphase.png', alt: 'Aphase', width: 483, height: 140 },
  { file: 'dr-danilo.png', alt: 'Dr. Danilo de Sá', width: 369, height: 140 },
  { file: 'lucas-bulcao.png', alt: 'Lucas Bulcão', width: 131, height: 140 },
  { file: 'sant-alberti.png', alt: "Sant'Alberti", width: 639, height: 140 },
  { file: 'aviarte.png', alt: 'Aviarte', width: 296, height: 140 },
  { file: 'lerrux.png', alt: 'Lerrux', width: 487, height: 140 },
  { file: 'maria-nazare.png', alt: 'Dra. Maria Nazaré', width: 236, height: 140 },
] as const;

const etapas = [
  {
    n: '01',
    titulo: 'Diagnóstico comercial',
    texto: 'Mapeamos o seu processo para identificar gargalos e oportunidades antes de criar qualquer campanha.',
    img: 'estrategia-planejamento',
    alt: 'Mapa do processo comercial do cliente',
  },
  {
    n: '02',
    titulo: 'Guia de Criativos',
    texto: 'Um documento personalizado para orientar a produção de conteúdo estratégico.',
    img: 'landing-page-mobile',
    alt: 'Guia de criativos sendo planejado',
  },
  {
    n: '03',
    titulo: 'Gestão profissional',
    texto: 'Gestão de tráfego pago por uma equipe especializada com mais de 5 anos de mercado e processo validado.',
    img: 'estrutura-tecnica',
    alt: 'Estrutura técnica das campanhas',
  },
] as const;

const WhatsAppIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
  </svg>
);

const trackContact = () => {
  const eventId = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'evt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 11);

  // 1. Pixel no front-end
  if (typeof window !== 'undefined' && (window as any).fbq) {
    (window as any).fbq('track', 'Contact', {}, { eventID: eventId });
  }

  // 2. Google Analytics 4 (GA4) e conversão do Google Ads
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', 'Contact', { event_category: 'Home Page', event_label: 'Contact' });
    (window as any).gtag('event', 'conversion', { send_to: GOOGLE_ADS_CONVERSION_SEND_TO });
  }

  // 3. Conversions API no server-side
  if (typeof window !== 'undefined') {
    const fbp = document.cookie.split('; ').find(row => row.startsWith('_fbp='))?.split('=')[1] || null;
    const fbc = document.cookie.split('; ').find(row => row.startsWith('_fbc='))?.split('=')[1] || null;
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
    }).catch(err => console.error('CAPI fetch error:', err));
  }
};

/** Botão de contato: abre o WhatsApp e registra a conversão, como antes. */
function Cta({ children, mar, id }: { children: string; mar?: boolean; id?: string }) {
  return (
    <a id={id} className={mar ? 'cta mar' : 'cta'} href={CONTACT_LINK} target="_blank" rel="noopener noreferrer" onClick={trackContact}>
      {children} <span className="s" aria-hidden="true">→</span>
    </a>
  );
}

const TITULO_1 = ['Você', 'tem', 'um', 'serviço', 'diferenciado.'];
const TITULO_2 = ['O', 'tráfego', 'pago', 'precisa'];
const GRIFO_1 = 'refletir isso.';

const palavra = (w: string, i: number, grifo = false) => (
  <span key={i}>
    <span className={grifo ? 'w grifo' : 'w'} style={{ '--i': i } as CSSProperties}>{w}</span>{' '}
  </span>
);

export default function App() {
  const raiz = useRef<HTMLDivElement>(null);
  const heroi = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const deNovo = useRef<HTMLButtonElement>(null);
  const virada = useRef<HTMLElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const barra = useRef<HTMLElement>(null);
  const conta = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    // As classes que prendem a virada e apagam o grifo só valem com os efeitos ligados.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) el.classList.add('fx');
    const limpezas = [
      heroi.current && canvas.current ? iniciarBaloes(heroi.current, canvas.current, cta.current, deNovo.current) : null,
      iniciarGrifos(el),
      virada.current ? iniciarVirada(virada.current) : null,
      num.current && barra.current ? iniciarEtapas(el, num.current, barra.current) : null,
      conta.current ? iniciarContagem(conta.current, 150) : null,
    ];
    return () => {
      limpezas.forEach((f) => f?.());
      el.classList.remove('fx');
    };
  }, []);

  return (
    <div ref={raiz} className="hb">
      <link rel="stylesheet" href={FONTES_BOCA} precedence="default" />
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <header className="topo lado">
        <div className="miolo">
          <a className="marca" href="#topo" aria-label="Dácora, início da página">dácora</a>
          <nav aria-label="Seções">
            <a href="#diagnostico">Diagnóstico</a>
            <a href="#etapas">Como funciona</a>
            <a href="#parceiros">Parceiros</a>
          </nav>
        </div>
      </header>

      <main id="topo">
        {/* HERÓI — o espetáculo: cada balão é um lead e cai nas letras do título */}
        <section ref={heroi} className="heroi lado" aria-labelledby="t1">
          <canvas ref={canvas} aria-hidden="true" />
          <div className="dica">
            <div className="leg">
              <span><b>cada balão é um lead.</b></span>
              <span className="longo rato">arraste e jogue.</span>
              <span className="longo toque">toque para espalhar.</span>
            </div>
            <i className="sep" aria-hidden="true" />
            <div className="leg longo" aria-hidden="true">
              <span><i style={{ background: 'var(--lar)' }} />o cliente certo</span>
              <span><i style={{ background: 'var(--cr)' }} />não só volume</span>
            </div>
            <button ref={deNovo} className="ic" type="button" aria-label="Fazer os leads chegarem de novo" title="De novo">↻</button>
          </div>
          <div className="miolo" id="conteudo">
            <p className="rot">tráfego pago para negócios locais</p>
            <h1 id="t1" className="disp" aria-label={`${TITULO_1.join(' ')} ${TITULO_2.join(' ')} ${GRIFO_1}`}>
              <span aria-hidden="true">{TITULO_1.map((w, i) => palavra(w, i))}</span>
              <span className="l2" aria-hidden="true">
                {TITULO_2.map((w, i) => palavra(w, TITULO_1.length + i))}
                <span className="w grifo" style={{ '--i': TITULO_1.length + TITULO_2.length } as CSSProperties}>{GRIFO_1}</span>
              </span>
            </h1>
            <div className="base">
              <p className="txt">
                Ajudamos negócios locais a atrair leads qualificados, mas <b>o trabalho começa com um diagnóstico do seu processo comercial</b>, não com o gerenciador.
              </p>
              <a ref={cta} id="cta-heroi" className="cta" href={CONTACT_LINK} target="_blank" rel="noopener noreferrer" onClick={trackContact}>
                Solicitar proposta <span className="s" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>

        {/* PARA QUEM É */}
        <section className="quem esc lado" aria-labelledby="t2">
          <div className="miolo">
            <h2 id="t2">esse serviço é para você que</h2>
            <p className="grande disp">
              Tem um serviço diferenciado e quer que os anúncios tragam <span className="grifo">o cliente certo</span> — não só volume.
            </p>
            <div className="cards">
              <article className="card"><span className="chip"><b>01</b>volume não basta</span><p>Investe em anúncios, mas os leads que chegam não viram cliente — e você nem sabe o porquê.</p></article>
              <article className="card"><span className="chip"><b>02</b>processo antes de campanha</span><p>Quer uma gestão que entende o seu processo comercial, não só as métricas da campanha.</p></article>
              <article className="card"><span className="chip"><b>03</b>prova toda semana</span><p>Quer ver, toda segunda, o que o investimento trouxe — em mensagem clara, no WhatsApp.</p></article>
            </div>
          </div>
        </section>

        {/* DIAGNÓSTICO — a virada: a rolagem acende um gargalo por vez */}
        <section ref={virada} id="diagnostico" className="virada" aria-labelledby="t3">
          <div className="palco lado">
            <div className="miolo">
              <div>
                <p className="rot">diagnóstico comercial</p>
                <h2 id="t3" className="disp">O problema nem sempre está <span className="grifo">no anúncio.</span></h2>
                <p className="l">A maioria dos negócios locais que investe em tráfego pago encontra os gargalos antes do gerenciador:</p>
                <ul className="garg">
                  <li className="at">Atendimento desorganizado <span>gargalo 1</span></li>
                  <li>Oferta mal posicionada <span>gargalo 2</span></li>
                  <li>Follow-up inexistente <span>gargalo 3</span></li>
                </ul>
                <p className="frase">O anúncio traz o lead. O processo comercial é o que <b className="grifo">converte.</b> Por isso a gestão começa com diagnóstico.</p>
              </div>
              <figure className="foto">
                <img
                  src="/img/diagnostico-comercial-828.webp"
                  srcSet="/img/diagnostico-comercial-640.webp 640w, /img/diagnostico-comercial-828.webp 828w, /img/diagnostico-comercial-1200.webp 1200w"
                  sizes="(min-width: 981px) 520px, 100vw"
                  width={828}
                  height={1242}
                  alt="Reunião de diagnóstico do processo comercial antes de iniciar as campanhas"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
          </div>
        </section>

        {/* COMO FUNCIONA — número grande que segue a rolagem */}
        <section id="etapas" className="etapas lado" aria-labelledby="t4">
          <div className="miolo">
            <div className="fixo">
              <p className="rot">como funciona</p>
              <h2 id="t4" className="disp">Três etapas, nessa ordem.</h2>
              <div className="contador" aria-hidden="true"><span ref={num} className="n">01</span><span className="tot">/ 03</span></div>
              <div className="barra" aria-hidden="true"><i ref={barra} /></div>
              <Cta mar>Quero saber mais</Cta>
            </div>
            <div className="passos">
              {etapas.map((e) => (
                <article key={e.n} className="passo" data-n={e.n}>
                  <figure>
                    <img
                      src={`/img/${e.img}-640.webp`}
                      srcSet={`/img/${e.img}-400.webp 400w, /img/${e.img}-640.webp 640w, /img/${e.img}-1000.webp 1000w`}
                      sizes="(min-width: 981px) 640px, 100vw"
                      alt={e.alt}
                      width={640}
                      height={400}
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                  <div className="c">
                    <span className="chip"><b>{e.n}</b>etapa {e.n}</span>
                    <h3 className="disp">{e.titulo}</h3>
                    <p>{e.texto}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PARCEIROS — o número gigante e quem já passou pelo processo */}
        <section id="parceiros" className="prova lado" aria-labelledby="t5">
          <div className="miolo">
            <p className="rot">parceiros</p>
            <div className="cento" aria-hidden="true"><span ref={conta}>150</span>+</div>
            <div className="par">
              <h2 id="t5" className="disp">Mais de 150 empresas já passaram pelo nosso processo.</h2>
              <p className="l">De negócios locais a empresas com operação nacional, nossa estratégia parte sempre do mesmo princípio: entender o negócio antes de decidir como anunciar.</p>
            </div>
            <ul className="logos" aria-label="Alguns clientes da Dácora">
              {partnerLogos.map((logo) => (
                <li key={logo.file}>
                  <img
                    src={`/img/negocios-servicos/logos/${logo.file}`}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    loading="lazy"
                    decoding="async"
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CHAMADA FINAL */}
        <section className="final esc lado" aria-labelledby="t6">
          <div className="miolo">
            <p className="rot">próximo passo</p>
            <h2 id="t6" className="disp">Quer atrair os clientes certos e <span className="grifo">se destacar no seu mercado?</span></h2>
            <div className="linha">
              <div>
                <p>Vagas limitadas. Trabalhamos com um número reduzido de clientes para garantir qualidade de entrega.</p>
                <Cta>Solicitar proposta</Cta>
              </div>
              <figure className="foto">
                <img
                  src="/img/hero-trafego-pago-828.webp"
                  srcSet="/img/hero-trafego-pago-640.webp 640w, /img/hero-trafego-pago-828.webp 828w, /img/hero-trafego-pago-1280.webp 1280w"
                  sizes="(min-width: 981px) 560px, 100vw"
                  width={828}
                  height={552}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
          </div>
        </section>
      </main>

      <footer className="rod lado">
        <div className="miolo">
          <span>dacora.com.br</span>
          <nav aria-label="Links do rodapé">
            <Link to="/negocios-servicos">Tráfego pago para negócios de serviços</Link>
            <a href="https://www.instagram.com/dacora.com.br/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <Link to="/politica-de-privacidade">Política de Privacidade</Link>
            {/* Página de vendas do Dácora Fluxo: projeto próprio, servido em /fluxo/ pelo vercel.json */}
            <a href="/fluxo/">Dácora Fluxo</a>
          </nav>
          <a href="https://wa.me/5562999465725" target="_blank" rel="noopener noreferrer">desenvolvido por flávio corá</a>
        </div>
      </footer>

      {/* Botão flutuante do WhatsApp */}
      <a className="zap" href={CONTACT_LINK} onClick={trackContact} target="_blank" rel="noopener noreferrer" aria-label="Fale conosco pelo WhatsApp">
        <WhatsAppIcon />
      </a>
    </div>
  );
}
