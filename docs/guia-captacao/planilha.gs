/** @OnlyCurrentDoc */
// Guia Dácora 2027: recebe o formulário de dacora.com.br/guia-ecommerce-2027 e grava nesta planilha.
const ABA = 'Contatos do Guia';
const COLUNAS = ['Data e hora', 'Nome', 'WhatsApp', 'Hoje você...', 'Origem'];
const ORIGENS = ['Bio', 'Anúncio', 'Outro link'];
const OPCOES = ['Vendo em loja', 'Presto serviço', 'Crio conteúdo'];

// Rode esta função uma vez: ela cria a aba com o cabeçalho e pede a sua autorização.
function preparar() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  planilha.setSpreadsheetTimeZone('America/Sao_Paulo');
  let aba = planilha.getSheetByName(ABA);
  if (!aba) aba = planilha.insertSheet(ABA, 0);
  if (aba.getLastRow() === 0) {
    aba.setFrozenRows(1);
    aba.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm:ss');
    aba.setColumnWidths(1, COLUNAS.length, 190);
  }
  if (aba.getLastColumn() < COLUNAS.length) {
    aba.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS]).setFontWeight('bold').setBackground('#102b1f').setFontColor('#F7CC42');
  }
  return aba;
}

function doPost(e) {
  const trava = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const nome = String(d.nome || '').trim().slice(0, 100);
    const numero = String(d.whatsapp || '').replace(/\D/g, '');
    if (nome.length < 2 || !/^\d{10,11}$/.test(numero) || OPCOES.indexOf(d.perfil) < 0 || d.consentimento !== true) {
      return resposta({ ok: false, erro: 'dados' });
    }
    trava.waitLock(10000);
    // Se a internet da pessoa falhar e ela tocar de novo, não grava duas vezes.
    const memoria = CacheService.getScriptCache();
    const chave = 'envio-' + String(d.id || '').slice(0, 60);
    if (d.id && memoria.get(chave)) return resposta({ ok: true });
    const whatsapp = '(' + numero.slice(0, 2) + ') ' + numero.slice(2, -4) + '-' + numero.slice(-4);
    // O apóstrofo impede que um nome iniciado por = vire fórmula.
    const seguro = /^[=+\-@']/.test(nome) ? "'" + nome : nome;
    const origem = ORIGENS.indexOf(d.origem) < 0 ? 'Sem identificação' : d.origem;
    preparar().appendRow([new Date(), seguro, whatsapp, d.perfil, origem]);
    SpreadsheetApp.flush();
    memoria.put(chave, '1', 21600);
    return resposta({ ok: true });
  } catch (erro) {
    console.error(erro);
    return resposta({ ok: false, erro: 'falha' });
  } finally {
    trava.releaseLock();
  }
}

function resposta(dados) {
  return ContentService.createTextOutput(JSON.stringify(dados)).setMimeType(ContentService.MimeType.JSON);
}
