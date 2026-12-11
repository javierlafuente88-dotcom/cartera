/***********************************************************************
 * ACCESO CON CUENTA DE GOOGLE - Dashboard Cartera Grupo Lafuente
 * ---------------------------------------------------------------------
 * Pega este archivo COMPLETO en tu proyecto de Apps Script, como un
 * archivo nuevo (Archivo -> Nuevo -> Secuencia de comandos, llamalo "Acceso").
 *
 * Despues, en tu archivo de siempre (Codigo.gs), cambia UNA linea:
 *
 *     function doGet(e) {          ->   function doGetOriginal_(e) {
 *
 * Nada mas. El resto de tu codigo queda igual: el doGet de aca abajo
 * revisa quien esta pidiendo y recien entonces se lo pasa al tuyo.
 *
 * Para volver atras: renombra doGetOriginal_ de vuelta a doGet y borra
 * este archivo. Todo vuelve a como estaba.
 ***********************************************************************/

/* ---------- 1. Configuracion (lo unico que tocas) ---------- */

/* El mismo Client ID que pusiste en el index.html */
var GL_CLIENT_ID = '890022598618-462tsa31jf2jb9uonu25kjlhlucgq8il.apps.googleusercontent.com';

/* Quien puede entrar. Para sumar a alguien, agrega su mail aca y guarda. */
var GL_ALLOWED = [
  'javierlafuente88@gmail.com',   /* Javier */
  'martinfr03@gmail.com',         /* Martin */
  'marypeverelli88@gmail.com'     /* Mary   */
];

/* Tu planilla CARTERA */
var GL_SHEET_ID = '1lOflsHHRTb32YIzkBxRK_xHEXw-kt9vBCQys6H7iDUs';

/* Cuanto dura la sesion sin volver a entrar (12 horas) */
var GL_TTL = 43200;

/* Las hojas que el dashboard necesita leer */
var GL_TABS = ['CARTERA COMPLETA','SINIESTROS','ART','retiro','Comparativas',
               'RENOVACIONES','VR_FICHAS','VR_CONTACTOS','VR_NOTAS','VR_VENTAS',
               'VR_PROSPECTOS','VR_ARCHIVOS','VR_EQUIPO','ANULADAS','ART BAJAS'];


/* ---------- 2. La puerta ---------- */

function doGet(e){
  var p = (e && e.parameter) || {};
  var a = String(p.action || '');

  /* Pedir entrar: se verifica el token de Google contra la lista */
  if (a === 'auth') return glOut_(p, glAuth_(p));

  /* El latido no dice nada de nadie, asi que pasa sin sesion */
  if (a === 'ping') return glOut_(p, {ok:true, v:'acceso-google'});

  /* Todo lo demas necesita sesion valida */
  var ses = glCheck_(p.tk);
  if (!ses.ok) return glOut_(p, ses);

  /* Los datos de la planilla */
  if (a === 'all') return glOut_(p, glAll_());

  /* El resto lo sigue atendiendo tu codigo de siempre */
  if (typeof doGetOriginal_ !== 'function') return glOut_(p, {ok:false, error:'falta_doGetOriginal'});
  return doGetOriginal_(e);
}


/* ---------- 3. Verificar quien es ---------- */

function glAuth_(p){
  var idt = String(p.idt || '');
  if (!idt)           return {ok:false, error:'sin_token'};
  if (!GL_CLIENT_ID)  return {ok:false, error:'falta_client_id'};

  var r;
  try {
    r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idt),
                          {muteHttpExceptions:true});
  } catch (err) { return {ok:false, error:'google_no_responde'}; }

  if (r.getResponseCode() !== 200) return {ok:false, error:'token_invalido'};

  var d;
  try { d = JSON.parse(r.getContentText()); } catch (e) { return {ok:false, error:'token_ilegible'}; }

  /* Que el token sea para ESTA app, no para otra cualquiera */
  if (String(d.aud) !== GL_CLIENT_ID)       return {ok:false, error:'otro_client_id'};
  if (String(d.email_verified) !== 'true')  return {ok:false, error:'mail_sin_verificar'};
  if (Number(d.exp) * 1000 < Date.now())    return {ok:false, error:'token_vencido'};

  var mail = String(d.email || '').toLowerCase();
  var lista = GL_ALLOWED.map(function(x){ return String(x).toLowerCase().trim(); });
  if (lista.indexOf(mail) < 0)              return {ok:false, error:'no_autorizado'};

  glPurga_();
  var tk = Utilities.getUuid().replace(/-/g,'') + Utilities.getUuid().replace(/-/g,'').slice(0,8);
  PropertiesService.getScriptProperties().setProperty('gl_' + tk, mail + '|' + (Date.now() + GL_TTL*1000));
  try { CacheService.getScriptCache().put('gl_' + tk, mail, 21600); } catch (e) {}

  return {ok:true, tk:tk, mail:mail, ttl:GL_TTL};
}

function glCheck_(tk){
  tk = String(tk || '');
  if (!tk) return {ok:false, error:'sin_sesion'};

  try { var c = CacheService.getScriptCache().get('gl_' + tk); if (c) return {ok:true, mail:c}; } catch (e) {}

  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('gl_' + tk);
  if (!raw) return {ok:false, error:'sesion_vencida'};

  var parte = String(raw).split('|');
  if (Number(parte[1] || 0) < Date.now()) { props.deleteProperty('gl_' + tk); return {ok:false, error:'sesion_vencida'}; }

  try { CacheService.getScriptCache().put('gl_' + tk, parte[0], 21600); } catch (e) {}
  return {ok:true, mail:parte[0]};
}

/* Borra las sesiones ya vencidas para que no se acumulen */
function glPurga_(){
  try {
    var props = PropertiesService.getScriptProperties();
    var todas = props.getProperties(), ahora = Date.now();
    for (var k in todas) {
      if (k.indexOf('gl_') !== 0) continue;
      if (Number(String(todas[k]).split('|')[1] || 0) < ahora) props.deleteProperty(k);
    }
  } catch (e) {}
}


/* ---------- 4. Los datos ---------- */

function glNk_(s){
  s = String(s == null ? '' : s).toUpperCase();
  try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  catch (e) {
    s = s.replace(/[ÁÀÂÄ]/g,'A').replace(/[ÉÈÊË]/g,'E')
         .replace(/[ÍÌÎÏ]/g,'I').replace(/[ÓÒÔÖ]/g,'O')
         .replace(/[ÚÙÛÜ]/g,'U').replace(/Ñ/g,'N');
  }
  return s.replace(/[^A-Z0-9]/g, '');
}

/* Las fechas salen igual que las mandaba Google antes, asi el dashboard
   las entiende sin cambiar una linea de como las lee. */
function glVal_(v){
  if (v instanceof Date) return 'Date(' + v.getFullYear() + ',' + v.getMonth() + ',' + v.getDate() + ')';
  if (v === '') return null;
  return v;
}

function glRows_(sh){
  if (!sh) return [];
  var rg = sh.getDataRange().getValues();
  if (!rg.length) return [];

  var head = rg[0].map(glNk_), body = rg.slice(1);

  /* Si la primera fila no son titulos, busca la que si lo sea */
  if (head.filter(function(x){ return x; }).length < 3) {
    var hi = 0;
    for (var i = 0; i < body.length; i++) {
      if (body[i].filter(function(v){ return String(v).trim() !== ''; }).length >= 3) { hi = i; break; }
    }
    head = body[hi].map(glNk_);
    body = body.slice(hi + 1);
  }

  return body.map(function(fila){
    var o = {};
    for (var i = 0; i < head.length; i++) if (head[i]) o[head[i]] = glVal_(fila[i]);
    return o;
  });
}

function glAll_(){
  var ss = SpreadsheetApp.openById(GL_SHEET_ID), out = {};
  GL_TABS.forEach(function(n){
    try { out[n] = glRows_(ss.getSheetByName(n)); } catch (e) { out[n] = []; }
  });
  return {ok:true, tabs:out};
}


/* ---------- 5. Respuesta ---------- */

function glOut_(p, obj){
  var j = JSON.stringify(obj);
  var cb = p && p.callback;
  if (cb && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + j + ')')
                         .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(j).setMimeType(ContentService.MimeType.JSON);
}


/* ---------- 6. Probar sin salir del editor ---------- */
/* Ejecuta glProbar() y mira el registro: tiene que listar las hojas con
   cuantas filas trae cada una. Si alguna dice 0, el nombre esta mal escrito. */
function glProbar(){
  var r = glAll_();
  Object.keys(r.tabs).forEach(function(n){ Logger.log(n + ': ' + r.tabs[n].length + ' filas'); });
  Logger.log('Client ID cargado: ' + (GL_CLIENT_ID ? 'si' : 'NO - falta'));
  Logger.log('Con acceso: ' + GL_ALLOWED.join(', '));
}
