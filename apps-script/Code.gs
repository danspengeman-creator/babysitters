/**
 * Babysitter contacts backend.
 * Contacts and passcode live in Script Properties, never in the repo:
 *   PASSCODE  = the code the sitter types on the page
 *   CONTACTS  = JSON: {"parents":[{"name":"..","phone":".."}],"emergency":[{"name":"..","phone":".."}]}
 * Deploy: Web app, Execute as Me, Who has access: Anyone.
 * Call: ?action=contacts&code=XXXX
 */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action !== 'contacts') return out_({ ok: false, error: 'bad request' });

  var cache = CacheService.getScriptCache();
  var fails = parseInt(cache.get('fails') || '0', 10);
  if (fails >= 5) return out_({ ok: false, error: 'locked', message: 'Too many tries. Please wait 10 minutes.' });

  var props = PropertiesService.getScriptProperties();
  var pass = String(props.getProperty('PASSCODE') || '');
  var given = String(p.code || '').trim().toLowerCase();
  if (!pass || given !== pass.trim().toLowerCase()) {
    cache.put('fails', String(fails + 1), 600);
    return out_({ ok: false, error: 'wrong', message: 'Wrong passcode.' });
  }
  cache.remove('fails');
  var contacts = JSON.parse(props.getProperty('CONTACTS') || '{}');
  return out_({ ok: true, contacts: contacts });
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
