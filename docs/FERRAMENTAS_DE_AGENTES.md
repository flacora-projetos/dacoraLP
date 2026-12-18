# Ferramentas de agentes neste repositório — leitura sob demanda

> **Como chegou aqui (18/12/2026).** A primeira parte era a seção "Ferramentas homologadas em
> piloto" do `AGENTS.md`; a segunda, a seção "Ferramentas de uso preferencial" do `CLAUDE.md`,
> que repetia a mesma lista. Ambas foram movidas sem alteração. As proibições que valem sempre
> (Serena só leitura, Playwright sem mutação, TencentDB fora do repositório) continuam no
> `AGENTS.md`. Nenhuma ferramenta aqui está autorizada só por constar da lista.

## Ferramentas homologadas em piloto

Estas referências não autorizam instalação, configuração nem execução por si
só. Antes de usá-las, confirme que a integração está disponível no ambiente e
aplique a regra de autorização da tarefa.

### Context7 — documentação atual

Use para consultar documentação oficial e versionada de dependências, APIs e
frameworks antes de implementar ou revisar mudanças. Registre a versão efetiva
presente em `package.json`/lockfile quando ela for relevante; Context7 não
substitui os contratos e convenções já definidos neste repositório.

### Serena — navegação semântica, piloto somente leitura

Serena está autorizado globalmente apenas para localizar símbolos, dependências
e referências. Não use capacidades de edição, renomeação, refactor ou escrita
automática até uma autorização posterior do PO. Confirme o escopo de acesso
antes de abrir arquivos sensíveis.

### Playwright MCP — smoke e regressão visual

Quando uma tarefa exigir prova reproduzível, use Playwright MCP para smoke
autenticado e regressão visual do painel e das rotas de relatório. Testes devem
ser não mutantes: não aprovar/recusar relatórios, não criar intenção de envio,
não acionar workers e não usar destinatários reais. Qualquer fluxo autenticado
ou acesso a produção continua sujeito ao gate específico do handoff.

### Revisão, continuidade e segurança

- **Plugin Codex no Claude Code:** segunda opinião e revisão adversarial quando
  solicitado pela fase; não substitui teste nem autorização.
- **DX:** usar os atalhos de handoff, investigação de CI, revisão de
  `CLAUDE.md` e redução de contexto quando disponíveis, preservando as fontes
  canônicas do projeto.
- **Security Guidance:** revisar o diff quando a fase tocar autenticação,
  autorização, conteúdo gerado ou rotas; registrar que o código pode ser
  enviado ao provedor configurado antes de usar a revisão por IA.
- **TencentDB-Agent-Memory:** somente avaliação no sandbox separado. É proibido
  configurar, iniciar ou integrar ao painel, OpenClaw ou produção sem novo GO.

---

## (do CLAUDE.md) Ferramentas de uso preferencial

Reuniões: leia `docs/REUNIOES.md` e o registro `docs/HANDOFF_REUNIOES_ABERTURA_2026-10-29.md` antes de alterar a apresentação ou o escopo de acesso.

Contexto do segundo cérebro nos mensais (19/10/2026): contrato no `AGENTS.md`
e evidência no handoff canônico da fábrica. A sugestão é privada e não publica
nem salva contexto sem ação editorial explícita.

- **Context7:** consultar documentação oficial e atual, conferindo a versão
  efetiva em `package.json`/lockfile quando isso afetar a implementação.
- **Serena:** piloto global estritamente somente leitura para navegar por
  símbolos e referências. Não editar, renomear ou refatorar por Serena.
- **Playwright MCP:** smoke autenticado e regressão visual quando a tarefa
  pedir essa prova. O teste deve ser não mutante: não decidir relatório, criar
  intenção de envio, acionar worker ou interagir com destinatário real.
- **Plugin Codex no Claude Code:** segunda opinião/revisão adversarial quando a
  fase pedir, sem substituir testes e gates.
- **DX:** handoff, investigação de CI, revisão deste arquivo e redução de
  contexto, sempre atualizando a fonte canônica.
- **Security Guidance:** revisão de risco em diffs sensíveis, com aviso de que
  o conteúdo pode ser enviado ao provedor configurado.
- **TencentDB-Agent-Memory:** apenas no sandbox já separado; nenhuma integração
  com este repositório ou produção sem novo GO.

Disponibilidade da ferramenta e autorização específica continuam necessárias;
estas orientações não instalam nem configuram nada. Para regras de segurança,
gates e verificação, siga `AGENTS.md`.
