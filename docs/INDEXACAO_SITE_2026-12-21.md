# Indexação do site — conferência de 21/12/2026

## Escopo e decisão

- Propriedade informada pelo PO: `sc-domain:dacora.com.br`, com 2 páginas indexadas e 7 não indexadas. As URLs do ScamAdviser não pertencem ao site. URLs de redirecionamento não são erros por si.
- `/negocios-servicos` é página pública. O PO pediu sua descoberta pelo Google.
- O PO esclareceu nesta tarefa que as propostas de clientes são internas e não devem ser indexadas. O painel real é `/propostas`; `/proposta` (singular) não é uma segunda página de conteúdo.
- A preparação local ocorreu sem aprovação para deploy ou merge. O PO deu GO posterior para integrar, publicar e conferir em produção. Não houve mudança de DNS ou de configuração do domínio.

## Evidência observada antes da mudança

- `/negocios-servicos`: HTTP 200, título e descrição próprios, canonical `https://www.dacora.com.br/negocios-servicos`, meta robots `index, follow`, conteúdo pré-renderizado diferente da home. Já constava no sitemap público, mas não havia link na home.
- `/proposta`: HTTP 200 com o mesmo título, descrição e canonical da home. A rota não existe no aplicativo e caía na regra genérica do `vercel.json`; não era página própria para indexar.
- `/propostas`: HTTP 200 com `X-Robots-Tag: noindex, nofollow, noarchive` em produção.
- `robots.txt`: permite rastreamento e já contém `Sitemap: https://www.dacora.com.br/sitemap.xml`; havia comentário desatualizado sobre proposta com `noindex`.
- Home: `http://www` e `https://` sem `www` chegam ao canonical em um redirecionamento; `http://` sem `www` usa dois (HTTPS no domínio sem `www`, depois domínio com `www`). A primeira etapa é aplicada pela Vercel antes das regras deste repositório. Nenhuma configuração de produção foi alterada.

## Alteração local

- Link descritivo da home para `/negocios-servicos` no rodapé existente.
- `/proposta` redireciona permanentemente para o painel `/propostas` e envia `X-Robots-Tag: noindex, nofollow, noarchive`.
- Comentário obsoleto retirado de `robots.txt`; as diretivas e a linha do sitemap continuam iguais.
- Nenhuma copy comercial, estilo, rastreador ou conteúdo do painel foi alterado.

## Verificação local

- `npm ci` e `npm run build` concluíram com código 0; prebuild, build cliente e SSR, pré-renderização, verificação da casca privada e geração de sitemap passaram.
- Artefatos gerados conferidos: link da home presente; `/negocios-servicos` no sitemap, canonical próprio e meta `index, follow`; `/proposta` fora do sitemap; linha de sitemap presente no `robots.txt`.
- A regra de `/proposta` foi conferida no `vercel.json`. O redirecionamento novo ainda não foi verificado em produção, pois não houve deploy.
- O caminho `http://dacora.com.br/` com dois redirecionamentos permanece pendente; corrigir esse comportamento exige ação na camada de domínio/HTTPS, fora desta branch.

## Integração e produção

- PR #135 integrada em `main` (`d009325`), com publicação Vercel `dpl_ExigE6E8Yf8UHGJuVTyb7MLU9nqn` em estado `READY` e vinculada a `www.dacora.com.br`.
- Conferência HTTP no domínio: home e `/negocios-servicos` responderam 200; a home contém o link descritivo; `/negocios-servicos` tem título e canonical próprios, meta `index, follow` e consta no sitemap.
- `/proposta` respondeu 308 para `/propostas` em um salto, com `X-Robots-Tag: noindex, nofollow, noarchive`; `/propostas` respondeu 200 com o mesmo cabeçalho. `/proposta` não consta no sitemap.
- `robots.txt` publicado contém a linha do sitemap. `http://www.dacora.com.br/` e `https://dacora.com.br/` chegam ao canonical em um salto; `http://dacora.com.br/` continua com dois pela sequência HTTPS e redirecionamento de domínio da Vercel.

## Próximo passo

O PO solicitará a indexação no Search Console apenas de `/negocios-servicos`. A efetiva indexação depende do Google e ainda não foi observada.
