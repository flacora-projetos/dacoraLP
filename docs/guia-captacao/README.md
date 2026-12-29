# Landing page do Guia 2027 (`/guia`)

Página estática `public/guia.html`, rota no `vercel.json`. Ao enviar, o navegador manda os dados ao app da Web da planilha e só então leva a pessoa para `/guia-ecommerce-2027`.

- `planilha.gs`: script que mora dentro da planilha do Google (Extensões > Apps Script). A pessoa dona da conta cola, roda `preparar`, e implanta como app da Web, executando como ela mesma e com acesso para qualquer pessoa.
- **Ligar:** colar o endereço que termina em `/exec` na variável `PLANILHA` de `public/guia.html`. Vazia, nada é gravado: o formulário avisa e oferece o WhatsApp.
- Mudou o `planilha.gs`? Na planilha: Implantar > Gerenciar implantações > editar > Nova versão. O endereço continua o mesmo.
- O pixel da Meta (`Lead`) e o GA4 (`generate_lead`) só disparam depois que a planilha confirma. Nome e WhatsApp não vão para eles.
