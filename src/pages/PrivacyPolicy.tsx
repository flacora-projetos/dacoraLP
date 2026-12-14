import { Link } from 'react-router-dom';
import { FONTES_BOCA } from './Home';

/* Política de privacidade no visual Boca do Povo da página inicial (aprovado
   pelo PO em 14/12/2026). Estilo em home-boca.css, preso em .hb. Texto igual. */

export default function PrivacyPolicy() {
  return (
    <div className="hb">
      <link rel="stylesheet" href={FONTES_BOCA} precedence="default" />
      <header className="pol-topo lado">
        <div className="miolo">
          <Link to="/" className="marca">dácora</Link>
          <Link to="/" className="volta">Voltar para a página inicial <span className="s">&rarr;</span></Link>
        </div>
      </header>

      <main className="pol lado">
        <div className="miolo">
          <p className="rot">@dacora.com.br</p>
          <h1 className="disp">Política de Privacidade</h1>
          <p className="intro">Esta página informa como os dados são tratados, com transparência e segurança.</p>
          <div className="doc">
            <p><span className="data">Última atualização: 23 de setembro de 2026</span></p>

            <p>
              A Dácora Performance Digital respeita a sua privacidade e se compromete a tratar os seus dados pessoais com responsabilidade, transparência e segurança.
            </p>
            <p>
              Esta Política de Privacidade explica quais dados podem ser coletados nesta página e nos demais endereços ligados ao domínio dacora.com.br, incluindo subdomínios como quiz.dacora.com.br, para quais finalidades eles são usados, com quem podem ser compartilhados e quais são os seus direitos como titular dos dados.
            </p>

              <section>
                <h2 className="disp"><b>1</b>Quem somos</h2>
                <p>Esta página é mantida pela Dácora Performance Digital.</p>
                <p>Responsável pelo tratamento dos dados:</p>
                <ul>
                  <li><strong>Nome/Razão social:</strong> FGC SERVICOS DE MARKETING DIGITAL LTDA</li>
                  <li><strong>CNPJ:</strong> 44.386.972/0001-31</li>
                  <li><strong>E-mail de contato:</strong> contato@nandacora.com.br</li>
                  <li><strong>Site:</strong> dacora.com.br</li>
                </ul>
              </section>

              <section>
                <h2 className="disp"><b>2</b>Quais dados podemos coletar</h2>
                <p>Podemos coletar dados fornecidos diretamente por você, como:</p>
                <ul>
                  <li>nome;</li>
                  <li>telefone/WhatsApp;</li>
                  <li>e-mail;</li>
                  <li>nome da empresa;</li>
                  <li>respostas enviadas em questionários, quizzes, diagnósticos e formulários disponibilizados em dacora.com.br ou em seus subdomínios;</li>
                  <li>informações enviadas voluntariamente durante o contato, briefing, diagnóstico ou solicitação de proposta.</li>
                </ul>
                <p>Também podemos coletar dados de navegação e interação com a página, como:</p>
                <ul>
                  <li>endereço IP;</li>
                  <li>tipo de dispositivo;</li>
                  <li>navegador utilizado;</li>
                  <li>páginas acessadas;</li>
                  <li>origem do acesso, como campanha, anúncio, rede social ou mecanismo de busca;</li>
                  <li>cliques em botões, especialmente botões de contato;</li>
                  <li>cookies e identificadores similares usados para análise, mensuração e melhoria das campanhas.</li>
                </ul>
              </section>

              <section>
                <h2 className="disp"><b>3</b>Para que usamos os dados</h2>
                <p>Os dados podem ser usados para as seguintes finalidades:</p>
                <ul>
                  <li>responder solicitações enviadas por você;</li>
                  <li>iniciar contato comercial via WhatsApp, e-mail ou outro canal informado;</li>
                  <li>entender se o serviço da Dácora faz sentido para o seu momento;</li>
                  <li>realizar diagnóstico comercial ou estratégico;</li>
                  <li>apurar e apresentar o resultado de questionários e quizzes respondidos por você;</li>
                  <li>enviar propostas, informações ou orientações relacionadas ao serviço solicitado;</li>
                  <li>melhorar a experiência de navegação na página;</li>
                  <li>mensurar desempenho de campanhas de tráfego pago;</li>
                  <li>analisar eventos de conversão, origem dos acessos e comportamento geral da página;</li>
                  <li>cumprir obrigações legais, regulatórias ou solicitações de autoridades competentes.</li>
                </ul>
              </section>

              <section>
                <h2 className="disp"><b>4</b>Bases legais para o tratamento</h2>
                <p>O tratamento dos dados poderá ocorrer com base em hipóteses previstas na legislação aplicável, incluindo:</p>
                <ul>
                  <li>consentimento, quando você fornece seus dados ou aceita cookies não essenciais;</li>
                  <li>execução de procedimentos preliminares relacionados a uma possível contratação;</li>
                  <li>legítimo interesse, para melhoria da página, mensuração de campanhas e comunicação com potenciais clientes;</li>
                  <li>cumprimento de obrigação legal ou regulatória, quando aplicável.</li>
                </ul>
              </section>

              <section>
                <h2 className="disp"><b>5</b>Cookies, pixels e ferramentas de análise</h2>
                <p>Esta página pode utilizar cookies, pixels e tecnologias similares para melhorar a navegação, medir resultados e entender a origem dos acessos.</p>
                <p>Essas tecnologias podem ser usadas por ferramentas como:</p>
                <ul>
                  <li>Google Analytics;</li>
                  <li>Google Ads;</li>
                  <li>Meta Ads/Facebook Pixel;</li>
                  <li>plataformas de hospedagem, monitoramento ou análise de desempenho;</li>
                  <li>ferramentas de formulário, CRM, planilhas ou automação, caso sejam integradas à página.</li>
                </ul>
                <p>Cookies necessários ajudam a página a funcionar corretamente. Cookies de análise e marketing ajudam a medir resultados e melhorar campanhas.</p>
                <p>Você pode bloquear ou excluir cookies diretamente nas configurações do seu navegador. Caso a página utilize banner de cookies, você poderá gerenciar suas preferências por meio dele.</p>
              </section>

              <section>
                <h2 className="disp"><b>6</b>Compartilhamento de dados</h2>
                <p>Os dados podem ser compartilhados apenas quando necessário para as finalidades descritas nesta Política, incluindo:</p>
                <ul>
                  <li>ferramentas de atendimento, como WhatsApp ou e-mail;</li>
                  <li>plataformas de mídia e análise, como Google e Meta;</li>
                  <li>provedores de hospedagem e infraestrutura;</li>
                  <li>ferramentas de CRM, formulários, planilhas ou automação;</li>
                  <li>prestadores de serviço que auxiliem na operação, análise ou atendimento;</li>
                  <li>autoridades públicas, quando houver obrigação legal.</li>
                </ul>
                <p>Não vendemos seus dados pessoais.</p>
              </section>

              <section>
                <h2 className="disp"><b>7</b>Armazenamento e retenção dos dados</h2>
                <p>Os dados serão mantidos pelo tempo necessário para cumprir as finalidades descritas nesta Política, incluindo atendimento, negociação, histórico comercial, melhoria dos serviços e cumprimento de obrigações legais.</p>
                <p>Quando os dados deixarem de ser necessários, poderão ser excluídos, anonimizados ou mantidos apenas quando houver base legal para conservação.</p>
              </section>

              <section>
                <h2 className="disp"><b>8</b>Segurança dos dados</h2>
                <p>Adotamos medidas razoáveis de segurança para proteger os dados pessoais contra acesso não autorizado, uso indevido, perda, alteração ou divulgação indevida.</p>
                <p>Mesmo assim, nenhum sistema digital é totalmente imune a riscos. Por isso, recomendamos que você também adote boas práticas de segurança ao navegar na internet e compartilhar informações online.</p>
              </section>

              <section>
                <h2 className="disp"><b>9</b>Seus direitos como titular dos dados</h2>
                <p>Você pode solicitar, conforme a legislação aplicável:</p>
                <ul>
                  <li>confirmação sobre a existência de tratamento dos seus dados;</li>
                  <li>acesso aos dados pessoais tratados;</li>
                  <li>correção de dados incompletos, inexatos ou desatualizados;</li>
                  <li>anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade;</li>
                  <li>portabilidade dos dados, quando aplicável;</li>
                  <li>informação sobre compartilhamento de dados;</li>
                  <li>revogação do consentimento, quando o tratamento depender dele;</li>
                  <li>eliminação dos dados tratados com base no consentimento, respeitadas as hipóteses legais de conservação.</li>
                </ul>
                <p>Para exercer seus direitos, entre em contato pelo e-mail:</p>
                <p className="mail">contato@nandacora.com.br</p>
              </section>

              <section>
                <h2 className="disp"><b>10</b>Links para terceiros</h2>
                <p>Esta página pode conter links para canais ou serviços de terceiros, como WhatsApp, redes sociais, plataformas de pagamento, formulários externos ou páginas de parceiros.</p>
                <p>Ao acessar esses ambientes, você estará sujeito às políticas de privacidade e termos próprios dessas plataformas.</p>
              </section>

              <section>
                <h2 className="disp"><b>11</b>Páginas em subdomínios operadas por parceiros</h2>
                <p>Alguns endereços ligados a dacora.com.br, como quiz.dacora.com.br, podem ser publicados e mantidos por parceiros da Dácora em ambiente próprio deles, sob orientação da Dácora.</p>
                <p>Nesses casos, os dados informados por você podem ser recebidos e armazenados também pelo parceiro responsável pela página, exclusivamente para as finalidades descritas nesta Política.</p>
                <p>Se quiser saber qual parceiro é responsável por um endereço específico, ou exercer seus direitos sobre esses dados, entre em contato pelo e-mail indicado no item 13.</p>
              </section>

              <section>
                <h2 className="disp"><b>12</b>Alterações nesta Política</h2>
                <p>Esta Política de Privacidade poderá ser atualizada a qualquer momento para refletir mudanças na página, nas ferramentas utilizadas, nos serviços oferecidos ou em exigências legais.</p>
                <p>A data da última atualização será sempre indicada no início deste documento.</p>
              </section>

              <section>
                <h2 className="disp"><b>13</b>Contato</h2>
                <p>Em caso de dúvidas sobre esta Política de Privacidade ou sobre o tratamento dos seus dados pessoais, entre em contato:</p>
                <ul>
                  <li><strong>E-mail:</strong> contato@nandacora.com.br</li>
                  <li><strong>Site:</strong> dacora.com.br</li>
                </ul>
              </section>
                      </div>
          <div className="fim">
            <Link to="/" className="cta mar"><span className="s" aria-hidden="true">&larr;</span> Voltar para a página inicial</Link>
          </div>
        </div>
      </main>

      <footer className="pol-rod lado">
        <div className="miolo">
          <span>Dácora Performance Digital</span>
          <span>Desenvolvido por Flávio Corá</span>
        </div>
      </footer>
    </div>
  );
}
