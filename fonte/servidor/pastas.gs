// Pastas de vídeo no Drive da mídia, uma por evento. Google Apps Script publicado como "app da Web",
// executando como a conta da mídia. Quem chama é o app (fonte/app/pastas.js), com o login da pessoa.
// Só líder ou coordenação com cadastro ativo consegue: o script confere no próprio banco do app.
var PROJETO = 'midia-atitude-sg';
var RAIZ = 'Mídia SG - Vídeos brutos';   // pasta-mãe, criada na primeira vez. Compartilhe ESTA pasta com o time: as de dentro herdam.

function doPost(e) {
  try {
    var d = JSON.parse((e.postData && e.postData.contents) || '{}');
    var tk = String(d.token || ''), p = tk.split('.');
    if (p.length != 3) return sai({ erro: 'login' });
    var b = p[1].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
    var uid = JSON.parse(Utilities.newBlob(Utilities.base64Decode(b)).getDataAsString()).sub;
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(String(uid))) return sai({ erro: 'login' });
    // O banco confere o login (assinatura e validade) e só entrega o cadastro da própria pessoa.
    var r = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + PROJETO + '/databases/(default)/documents/pessoas/' + uid,
      { headers: { Authorization: 'Bearer ' + tk }, muteHttpExceptions: true });
    if (r.getResponseCode() != 200) return sai({ erro: 'login' });
    var f = JSON.parse(r.getContentText()).fields || {};
    var papel = f.papel && f.papel.stringValue, status = f.status && f.status.stringValue;
    if (status != 'ativo' || (papel != 'lider' && papel != 'admin')) return sai({ erro: 'permissao' });

    var itens = (Array.isArray(d.eventos) ? d.eventos : []).slice(0, 40), pastas = {};
    var trava = LockService.getScriptLock(); trava.waitLock(20000);
    try {
      var raiz = pasta(DriveApp.getRootFolder(), RAIZ);
      for (var i = 0; i < itens.length; i++) {
        var ev = itens[i] || {}, data = String(ev.data || ''), nome = String(ev.nome || '').replace(/[\\\/\n\r]/g, ' ').trim().slice(0, 60);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !nome || !ev.id) continue;
        pastas[String(ev.id)] = pasta(pasta(raiz, data.slice(0, 4)), data + ' ' + nome).getUrl();
      }
    } finally { trava.releaseLock(); }
    return sai({ ok: true, pastas: pastas });
  } catch (x) {
    return sai({ erro: 'interno' });
  }
}
function pasta(mae, nome) { var it = mae.getFoldersByName(nome); return it.hasNext() ? it.next() : mae.createFolder(nome); }
function sai(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return sai({ ok: true, servico: 'pastas da midia' }); }
