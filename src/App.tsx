import { Suspense, lazy, type ComponentType } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import PrivacyPolicy from './pages/PrivacyPolicy';

const NegociosServicos = lazy(() => import('./pages/NegociosServicos'));
const PropostaLandingPage = lazy(() => import('./pages/PropostaLandingPage'));
const PaginaDeFiltros = lazy(() => import('./pages/PaginaDeFiltros'));

type PaginasInstitucionais = {
  negociosServicos: ComponentType;
  propostaLandingPage: ComponentType;
  paginaDeFiltros?: ComponentType;
};

/**
 * Rotas privadas de relatório (fase W0).
 *
 * Entram por `lazy` de propósito: o Recharts e a serif da proposta A só são
 * baixados por quem abre um relatório. As páginas institucionais continuam
 * com o mesmo bundle de antes. Como estas rotas não estão em
 * `scripts/seo-routes.mjs`, elas também não são pré-renderizadas nem entram
 * no sitemap — o `noindex` vem da própria página e do cabeçalho definido em
 * `vercel.json`.
 */
const RelatorioDemoA = lazy(() => import('./pages/RelatorioDemoA'));
const RelatorioDemoB = lazy(() => import('./pages/RelatorioDemoB'));
const RelatorioDemoAviarte = lazy(() => import('./pages/RelatorioDemoAviarte'));
const RelatorioDemoEcommerce = lazy(() => import('./pages/RelatorioDemoEcommerce'));
const RelatorioDemoIch = lazy(() => import('./pages/RelatorioDemoIch'));
const RelatorioDemoKaryne = lazy(() => import('./pages/RelatorioDemoKaryne'));
const RelatorioDemoVetsell = lazy(() => import('./pages/RelatorioDemoVetsell'));
const RelatorioDemoZenun = lazy(() => import('./pages/RelatorioDemoZenun'));

/**
 * Painel de aprovação (fase P0). Também privado, também `lazy`: só quem abre o
 * painel baixa o cliente de autenticação. Fica fora de `scripts/seo-routes.mjs`
 * pelo mesmo motivo das rotas de relatório.
 */
const PainelRelatorios = lazy(() => import('./pages/PainelRelatorios'));
const DataHub = lazy(() => import('./pages/DataHub'));
const Reunioes = lazy(() => import('./pages/Reunioes'));
const Propostas = lazy(() => import('./pages/Propostas'));
const Estatisticas = lazy(() => import('./pages/Estatisticas'));
const RelatorioPublico = lazy(() => import('./pages/RelatorioPublico'));

/**
 * Painel semanal de criativos. Privado e `lazy` como os relatórios; fora de
 * `scripts/seo-routes.mjs`. As rotas `demo/*` usam dados inventados.
 */
const CriativosPublico = lazy(() => import('./pages/CriativosPublico'));
const CriativosDemo = lazy(() => import('./pages/CriativosDemo'));

/**
 * Detalhe do MENSAL INTERNO ALLGROTECH (A3) — insumo para a parceira, nunca
 * documento de cliente. Rota própria, fora de `?relatorio=`, porque aquele
 * parâmetro monta a bancada de decisão do mensal externo (P2/P3), que este
 * produto não usa: aqui não há aprovar, recusar ou enviar.
 */
const PainelRelatorioInterno = lazy(() => import('./pages/PainelRelatorioInterno'));
const PainelRevisaoLocal = import.meta.env.DEV ? lazy(() => import('./pages/PainelRevisaoLocal')) : null;

export default function App({ paginas }: { paginas?: PaginasInstitucionais }) {
  const Negocios = paginas?.negociosServicos ?? NegociosServicos;
  const Proposta = paginas?.propostaLandingPage ?? PropostaLandingPage;
  const Filtros = paginas?.paginaDeFiltros ?? PaginaDeFiltros;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/reunioes" element={<Suspense fallback={<CarregandoPainel />}><Reunioes /></Suspense>} />
      <Route path="/reunioes/:slug" element={<Suspense fallback={<CarregandoPainel />}><Reunioes /></Suspense>} />
      <Route path="/propostas" element={<Suspense fallback={<CarregandoPainel />}><Propostas /></Suspense>} />
      <Route path="/estatisticas" element={<Suspense fallback={<CarregandoPainel />}><Estatisticas /></Suspense>} />
      <Route path="/negocios-servicos" element={<Suspense fallback={null}><Negocios /></Suspense>} />
      <Route path="/politica-de-privacidade" element={<PrivacyPolicy />} />
      <Route path="/proposta-landing-page" element={<Suspense fallback={null}><Proposta /></Suspense>} />
      <Route path="/pagina-de-filtros" element={<Suspense fallback={null}><Filtros /></Suspense>} />
      <Route
        path="/relatorios/demo/a"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioDemoA />
          </Suspense>
        }
      />
      <Route
        path="/relatorios/demo/b"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioDemoB />
          </Suspense>
        }
      />
      <Route
        path="/relatorios/demo/aviarte"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioDemoAviarte />
          </Suspense>
        }
      />
      <Route
        path="/relatorios/demo/ecommerce"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioDemoEcommerce />
          </Suspense>
        }
      />
      <Route
        path="/relatorios/demo/ich"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioDemoIch />
          </Suspense>
        }
      />
      <Route
        path="/relatorios/demo/karyne"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioDemoKaryne />
          </Suspense>
        }
      />
      <Route
        path="/relatorios/demo/vetsell"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioDemoVetsell />
          </Suspense>
        }
      />
      <Route
        path="/relatorios/demo/zenun"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioDemoZenun />
          </Suspense>
        }
      />
      <Route
        path="/data-hub"
        element={
          <Suspense fallback={<CarregandoPainel />}>
            <DataHub />
          </Suspense>
        }
      />
      <Route
        path="/data-hub/google/callback"
        element={
          <Suspense fallback={<CarregandoPainel />}>
            <DataHub />
          </Suspense>
        }
      />
      <Route
        path="/painel-de-relatorios"
        element={
          <Suspense fallback={<CarregandoPainel />}>
            <PainelRelatorios />
          </Suspense>
        }
      />
      <Route
        path="/painel-de-relatorios/interno/:id"
        element={
          <Suspense fallback={<CarregandoPainel />}>
            <PainelRelatorioInterno />
          </Suspense>
        }
      />
      {PainelRevisaoLocal && (
        <Route
          path="/painel-de-relatorios/revisao-local-ra1"
          element={
            <Suspense fallback={<CarregandoPainel />}>
              <PainelRevisaoLocal />
            </Suspense>
          }
        />
      )}
      <Route
        path="/criativos/demo/interno"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <CriativosDemo versao="interna" />
          </Suspense>
        }
      />
      <Route
        path="/criativos/demo/cliente"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <CriativosDemo versao="cliente" />
          </Suspense>
        }
      />
      <Route
        path="/criativos/:chave"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <CriativosPublico />
          </Suspense>
        }
      />
      <Route
        path="/relatorios/:token"
        element={
          <Suspense fallback={<CarregandoRelatorio />}>
            <RelatorioPublico />
          </Suspense>
        }
      />
    </Routes>
  );
}

function CarregandoPainel() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '60vh',
        display: 'grid',
        placeItems: 'center',
        color: '#4A5E55',
        fontSize: '0.85rem',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
      }}
    >
      Carregando painel
    </div>
  );
}

function CarregandoRelatorio() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '60vh',
        display: 'grid',
        placeItems: 'center',
        color: '#4A5E55',
        fontSize: '0.85rem',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
      }}
    >
      Carregando relatório
    </div>
  );
}
