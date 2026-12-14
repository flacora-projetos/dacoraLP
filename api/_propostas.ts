/**
 * `/propostas/<endereço>`: proposta comercial com senha própria.
 *
 * O repositório é PÚBLICO. Por isso nenhuma proposta entra no Git nem em
 * `public/`: a página e o resumo da senha ficam no bucket privado `propostas`
 * do Supabase (`<endereço>/pagina.html` e `<endereço>/acesso.json`), enviados
 * por `scripts/propostas-subir.mjs`. Proposta nova não precisa de publicação.
 *
 * Endereço inexistente e senha errada respondem igual, para que a tela não
 * revele quais propostas existem. A falta de configuração falha fechado.
 */
import { createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { gravarVisita } from './_visitas.js';

const BUCKET = 'propostas';
const ENDERECO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALIDADE_SEGUNDOS = 60 * 60 * 24 * 30;
const CUSTO = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const TAMANHO_CHAVE = 32;

export interface AcessoProposta {
  sal: string;
  hash: string;
  /** Logins aceitos, em minúsculas. Sem a lista, vale o próprio endereço. */
  logins?: string[];
}

export interface DependenciasPropostas {
  baixarAcesso?: (endereco: string) => Promise<AcessoProposta | null>;
  baixarPagina?: (endereco: string) => Promise<string | null>;
  chaveDeServico?: string;
  agora?: () => Date;
  gravarVisita?: typeof gravarVisita;
}

function derivar(senha: string, sal: Buffer): Promise<Buffer> {
  return new Promise((resolver, rejeitar) => {
    scrypt(senha.normalize('NFKC'), sal, TAMANHO_CHAVE, CUSTO, (erro, chave) => (erro ? rejeitar(erro) : resolver(chave)));
  });
}

export async function resumirSenha(senha: string): Promise<AcessoProposta> {
  const sal = randomBytes(16);
  return { sal: sal.toString('hex'), hash: (await derivar(senha, sal)).toString('hex') };
}

async function senhaConfere(senha: string, acesso: AcessoProposta | null): Promise<boolean> {
  // Sem proposta, faz o mesmo cálculo: o tempo de resposta não pode denunciar o endereço.
  const sal = acesso ? Buffer.from(acesso.sal, 'hex') : Buffer.alloc(16);
  const esperado = acesso ? Buffer.from(acesso.hash, 'hex') : Buffer.alloc(TAMANHO_CHAVE);
  const calculado = await derivar(senha, sal);
  return Boolean(acesso) && esperado.length === calculado.length && timingSafeEqual(esperado, calculado);
}

function assinar(endereco: string, expira: number, acesso: AcessoProposta, chave: string) {
  return createHmac('sha256', chave).update(`${endereco}.${expira}.${acesso.hash}`).digest('hex');
}

function nomeDoCookie(endereco: string) {
  return `proposta_${endereco}`;
}

function lerCookie(cabecalho: unknown, nome: string) {
  if (typeof cabecalho !== 'string') return null;
  for (const parte of cabecalho.split(';')) {
    const separador = parte.indexOf('=');
    if (separador > 0 && parte.slice(0, separador).trim() === nome) return parte.slice(separador + 1).trim();
  }
  return null;
}

function cookieValido(valor: string | null, endereco: string, acesso: AcessoProposta, chave: string, agora: Date) {
  if (!valor) return false;
  const [texto, assinatura] = valor.split('.');
  const expira = Number(texto);
  if (!Number.isInteger(expira) || expira * 1000 <= agora.getTime() || !assinatura) return false;
  const esperado = Buffer.from(assinar(endereco, expira, acesso, chave));
  const recebido = Buffer.from(assinatura);
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido);
}

function lerCampo(corpo: unknown, nome: 'login' | 'senha') {
  const valor = typeof corpo === 'string' ? new URLSearchParams(corpo).get(nome) : (corpo as Record<string, unknown> | null | undefined)?.[nome];
  return typeof valor === 'string' && valor.length > 0 && valor.length <= 200 ? valor : null;
}

function loginAceito(login: string | null, endereco: string, acesso: AcessoProposta | null) {
  return Boolean(login && acesso) && (acesso!.logins ?? [endereco]).includes(login!.trim().toLowerCase());
}

function criarBaixador(url: string, chave: string) {
  return async (caminho: string) => {
    const resposta = await fetch(new URL(`/storage/v1/object/authenticated/${BUCKET}/${caminho}`, url), {
      headers: { apikey: chave, Authorization: `Bearer ${chave}` },
    });
    if (resposta.status === 400 || resposta.status === 404) return null;
    if (!resposta.ok) throw new Error(`Storage respondeu HTTP ${resposta.status}.`);
    return resposta.text();
  };
}

/**
 * Tela de senha na identidade "Boca do Povo" (PO, 14/12/2026): creme, balão
 * com o formulário, botão laranja em pílula e títulos em Schibsted Grotesk.
 * Sem JavaScript o formulário é um POST comum. Com JavaScript, a senha é
 * conferida antes; só quando ela abre a proposta o balão laranja se espalha
 * pela tela (nunca antes de saber que a senha está certa).
 */
function telaDeSenha(endereco: string, situacao: 'pedir' | 'errada' | 'indisponivel') {
  const destino = ENDERECO.test(endereco) ? `/propostas/${endereco}` : '/propostas/';
  const textoErrada = 'Login ou senha incorretos. Confira os dados recebidos da Dácora e tente de novo.';
  const aviso = situacao === 'indisponivel'
    ? '<p class="aviso" role="alert">Não foi possível abrir a proposta agora. Tente de novo em alguns minutos.</p>'
    : `<p class="aviso" id="aviso" role="alert"${situacao === 'errada' ? '' : ' hidden'}>${textoErrada}</p>`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#FFF8EE">
<title>Proposta privada · Dácora</title>
<link rel="icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@700..900&family=Inter+Tight:wght@400;500;600;700&display=swap">
<style>
*{box-sizing:border-box;min-width:0}
[hidden]{display:none!important}
html,body{min-height:100%}
body{margin:0;background:#FFF8EE;color:#1A1A1A;font:400 17px/1.6 "Inter Tight",system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
.pagina{min-height:100svh;display:grid;grid-template-rows:auto 1fr auto;padding:env(safe-area-inset-top,0px) max(20px,env(safe-area-inset-right,0px)) env(safe-area-inset-bottom,0px) max(20px,env(safe-area-inset-left,0px));max-width:1160px;margin:0 auto}
.topo{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-block:22px}
.marca{font:800 26px/1 "Schibsted Grotesk",system-ui,sans-serif;letter-spacing:-.04em}
.marca sup{font:600 11px/1 "Inter Tight",system-ui,sans-serif;letter-spacing:0;margin-left:1px}
.selo{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:#13294B;color:#FFF8EE;font-size:13px;font-weight:600;white-space:nowrap}
.selo::before{content:"";width:8px;height:8px;border-radius:50%;background:#FFB020}
.corpo{display:grid;gap:clamp(28px,5vw,72px);align-items:center;padding-block:clamp(16px,4vw,48px)}
@media(min-width:900px){.corpo{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)}}
h1{margin:0;font:850 clamp(46px,8.6vw,124px)/1 "Schibsted Grotesk",system-ui,sans-serif;letter-spacing:-.04em;text-wrap:balance}
.grifo{background:linear-gradient(#FFB020,#FFB020) no-repeat 0 55%/100% 82%;border-radius:.3em;padding:0 .12em;margin:0 -.04em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.lado p{margin:22px 0 0;font-size:clamp(17px,1.5vw,20px);max-width:40ch;color:#4F4B45}
.fala{position:relative;width:fit-content;max-width:100%;margin-bottom:14px;padding:12px 18px;border-radius:20px 20px 20px 6px;background:#13294B;color:#FFF8EE;font-size:15px;font-weight:500;display:flex;align-items:center;gap:12px}
.fala::after{content:"";position:absolute;left:0;bottom:-10px;width:18px;height:12px;background:#13294B;clip-path:polygon(0 0,100% 0,0 100%)}
.fala b{color:#fff;font-weight:700}
.pontinhos{display:inline-flex;gap:4px;opacity:0;transition:opacity .2s}
.pontinhos i{width:6px;height:6px;border-radius:50%;background:#FFB020}
.digitando .pontinhos{opacity:1}
.digitando .pontinhos i{animation:pula 1s cubic-bezier(.2,.7,.2,1) infinite}
.digitando .pontinhos i:nth-child(2){animation-delay:.15s}
.digitando .pontinhos i:nth-child(3){animation-delay:.3s}
@keyframes pula{30%{transform:translateY(-4px)}}
.balao{background:#fff;border:2px solid #13294B;border-radius:28px 8px 28px 28px;box-shadow:0 10px 0 #13294B;padding:clamp(20px,3.4vw,34px)}
form{display:grid;gap:10px}
label{font-size:15px;font-weight:600;margin-top:4px}
input{width:100%;height:56px;padding:0 20px;font:500 18px "Inter Tight",system-ui,sans-serif;color:#1A1A1A;background:#FFF8EE;border:1.5px solid #E2CFAF;border-radius:999px;transition:border-color .15s,box-shadow .15s}
input:focus{outline:none;border-color:#13294B;box-shadow:0 3px 0 #13294B}
.campo-senha{position:relative}
.campo-senha input{padding-right:60px}
.ver{position:absolute;top:6px;right:6px;width:44px;height:44px;display:grid;place-items:center;padding:0;color:#13294B;background:transparent;border:0;border-radius:50%;cursor:pointer;touch-action:manipulation;transition:background-color .15s}
.ver:hover{background:#F1E4CF}
.ver svg[hidden]{display:none}
.entrar{margin-top:10px;min-height:58px;padding:14px 26px;border:0;border-radius:999px;background:#FF5A1F;color:#1A1A1A;font:700 18px/1.2 "Inter Tight",system-ui,sans-serif;cursor:pointer;touch-action:manipulation;transition:transform .18s cubic-bezier(.2,.7,.2,1),background-color .18s,box-shadow .18s}
.entrar:hover{background:#FF7440;transform:translateY(-2px);box-shadow:0 4px 0 #13294B}
.entrar:active{transform:translateY(1px);box-shadow:none}
.entrar[disabled]{opacity:.7;cursor:progress;transform:none;box-shadow:none}
:focus-visible{outline:3px solid #13294B;outline-offset:3px}
.aviso{margin:0 0 4px;padding:12px 16px;border-radius:20px;background:#FCE9E6;border:1.5px solid #F2C4BD;color:#7A1F1F;font-size:15px;line-height:1.4}
.treme{animation:treme .38s cubic-bezier(.2,.7,.2,1)}
@keyframes treme{20%{transform:translateX(-7px)}45%{transform:translateX(6px)}70%{transform:translateX(-3px)}}
.ajuda{margin:16px 0 0;font-size:14px;line-height:1.5;color:#4F4B45}
.pe{padding-block:18px 26px;border-top:1px solid #E2CFAF;font-size:14px;color:#4F4B45}
.cortina{position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:20px;background:#FF5A1F;color:#1A1A1A;font:850 clamp(44px,10vw,140px)/1 "Schibsted Grotesk",system-ui,sans-serif;letter-spacing:-.04em;text-align:center;visibility:hidden;pointer-events:none;clip-path:circle(0 at var(--x,50%) var(--y,50%))}
.cortina.cobre{visibility:visible;clip-path:circle(150vmax at var(--x,50%) var(--y,50%));transition:clip-path .62s cubic-bezier(.7,0,.2,1)}
@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<div class="pagina">
  <div class="topo"><span class="marca">dácora<sup>®</sup></span><span class="selo">Proposta privada</span></div>
  <main class="corpo">
    <div class="lado">
      <h1>Entre para <span class="grifo">abrir</span> a proposta.</h1>
      <p>Esta página foi feita só para a sua empresa. O login e a senha chegaram junto com o link.</p>
    </div>
    <div>
      <div class="fala" id="fala"><span><b>Dácora</b> · Proposta privada</span><span class="pontinhos" aria-hidden="true"><i></i><i></i><i></i></span></div>
      <div class="balao" id="balao">
        <form method="post" action="${destino}" id="form">
          ${aviso}
          <label for="login">Login</label>
          <input id="login" name="login" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="200" autofocus>
          <label for="senha">Senha</label>
          <div class="campo-senha">
            <input id="senha" name="senha" type="password" autocomplete="current-password" required maxlength="200">
            <button class="ver" id="ver-senha" type="button" aria-label="Mostrar senha" aria-pressed="false" hidden><svg class="olho" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg><svg class="risco" hidden viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-3.1 3.9M6.5 6.5C3.7 8.3 2 12 2 12s3.6 7 10 7a10 10 0 0 0 5.5-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg></button>
          </div>
          <button class="entrar" id="entrar" type="submit">Abrir proposta <span aria-hidden="true">↗</span></button>
        </form>
        <p class="ajuda">Não recebeu o acesso? Fale com quem enviou a proposta na Dácora.</p>
      </div>
    </div>
  </main>
  <div class="pe">O acesso fica guardado neste aparelho por 30 dias.</div>
</div>
<div class="cortina" id="cortina" aria-hidden="true">Abrindo a proposta.</div>
<script>
(function () {
  var form = document.getElementById('form');
  var campo = document.getElementById('senha');
  var botao = document.getElementById('ver-senha');
  var fala = document.getElementById('fala');
  var aviso = document.getElementById('aviso');
  var entrar = document.getElementById('entrar');
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var espera;
  botao.hidden = false;
  botao.addEventListener('click', function () {
    var mostrar = campo.type === 'password';
    campo.type = mostrar ? 'text' : 'password';
    botao.setAttribute('aria-pressed', String(mostrar));
    botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
    botao.querySelector('.olho').toggleAttribute('hidden', mostrar);
    botao.querySelector('.risco').toggleAttribute('hidden', !mostrar);
    campo.focus();
  });
  form.addEventListener('input', function () {
    fala.classList.add('digitando');
    clearTimeout(espera);
    espera = setTimeout(function () { fala.classList.remove('digitando'); }, 900);
  });
  form.addEventListener('submit', function (evento) {
    campo.type = 'password';
    if (!aviso || !window.fetch || !window.URLSearchParams) return;
    evento.preventDefault();
    entrar.disabled = true;
    fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), redirect: 'manual', credentials: 'same-origin' })
      .then(function (resposta) {
        if (resposta.type === 'opaqueredirect') return abrir();
        if (resposta.status === 401) return errada();
        form.submit();
      })
      .catch(function () { form.submit(); });
  });
  function errada() {
    entrar.disabled = false;
    aviso.hidden = false;
    var balao = document.getElementById('balao');
    balao.classList.remove('treme');
    void balao.offsetWidth;
    balao.classList.add('treme');
    campo.select();
  }
  function abrir() {
    var destino = form.action;
    if (calmo) { location.href = destino; return; }
    var caixa = entrar.getBoundingClientRect();
    var cortina = document.getElementById('cortina');
    cortina.style.setProperty('--x', (caixa.left + caixa.width / 2) + 'px');
    cortina.style.setProperty('--y', (caixa.top + caixa.height / 2) + 'px');
    cortina.classList.add('cobre');
    setTimeout(function () { location.href = destino; }, 650);
  }
})();
</script>
</body>
</html>
`;
}

/**
 * Páginas por endereço que entram nas estatísticas de uso (PO, 26/11/2026: "os 4
 * que citei + o painel da black, não presuma"). Para contar outra, acrescente aqui
 * e a área correspondente em `api/_visitas.ts` e na migração.
 */
export const ENDERECOS_CONTADOS: Record<string, 'painel-black'> = {
  'painel-black-santalberti': 'painel-black',
};
const COOKIE_VISITANTE = 'dacora_visitante';

/** A visita nunca derruba a página: falha no contador fica só no log. */
async function contarVisita(req: Request, res: Response, endereco: string, gravar: typeof gravarVisita) {
  let visitante = lerCookie(req.headers.cookie, COOKIE_VISITANTE);
  if (!visitante || !/^[a-z0-9-]{8,64}$/i.test(visitante)) {
    visitante = randomUUID();
    res.setHeader('Set-Cookie', `${COOKIE_VISITANTE}=${visitante}; Path=/propostas/${endereco}; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
  }
  try {
    await gravar({ area: ENDERECOS_CONTADOS[endereco], caminho: `/propostas/${endereco}`, email: null, equipe: false, visitante, relatorio: null });
  } catch (erro) {
    console.error('[propostas] Visita não contada:', erro instanceof Error ? erro.message : 'erro_desconhecido');
  }
}

export async function atenderPropostas(req: Request, res: Response, dependencias: DependenciasPropostas = {}) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, HEAD, POST');
    return res.status(405).send('');
  }

  const endereco = typeof req.query?.slug === 'string' ? req.query.slug : '';
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const chave = dependencias.chaveDeServico ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  const agora = dependencias.agora?.() ?? new Date();

  try {
    if (!chave || (!url && !dependencias.baixarAcesso)) throw new Error('faltam URL ou service role');
    const baixar = url ? criarBaixador(url, chave) : null;
    const baixarAcesso = dependencias.baixarAcesso ?? (async (alvo: string) => {
      const texto = await baixar!(`${alvo}/acesso.json`);
      return texto ? (JSON.parse(texto) as AcessoProposta) : null;
    });
    const baixarPagina = dependencias.baixarPagina ?? ((alvo: string) => baixar!(`${alvo}/pagina.html`));
    const acesso = ENDERECO.test(endereco) ? await baixarAcesso(endereco) : null;

    if (req.method === 'POST') {
      const senha = lerCampo(req.body, 'senha');
      const senhaOk = senha ? await senhaConfere(senha, acesso) : false;
      if (!senhaOk || !loginAceito(lerCampo(req.body, 'login'), endereco, acesso) || !acesso) {
        return res.status(401).send(telaDeSenha(endereco, 'errada'));
      }
      const expira = Math.floor(agora.getTime() / 1000) + VALIDADE_SEGUNDOS;
      const valor = `${expira}.${assinar(endereco, expira, acesso, chave)}`;
      res.setHeader('Set-Cookie', `${nomeDoCookie(endereco)}=${valor}; Path=/propostas/${endereco}; Max-Age=${VALIDADE_SEGUNDOS}; HttpOnly; Secure; SameSite=Lax`);
      res.setHeader('Location', `/propostas/${endereco}`);
      return res.status(303).send('');
    }

    if (acesso && cookieValido(lerCookie(req.headers.cookie, nomeDoCookie(endereco)), endereco, acesso, chave, agora)) {
      const pagina = await baixarPagina(endereco);
      if (pagina) {
        if (req.method === 'GET' && ENDERECOS_CONTADOS[endereco]) {
          await contarVisita(req, res, endereco, dependencias.gravarVisita ?? gravarVisita);
        }
        return res.status(200).send(pagina);
      }
      throw new Error('proposta sem página');
    }
    return res.status(200).send(telaDeSenha(endereco, 'pedir'));
  } catch (erro) {
    console.error('[propostas] Falha ao abrir:', erro instanceof Error ? erro.message : 'erro_desconhecido');
    return res.status(503).send(telaDeSenha(endereco, 'indisponivel'));
  }
}
