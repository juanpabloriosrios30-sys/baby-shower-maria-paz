/**
 * Baby shower de María Paz · Guardar confirmaciones en Google Sheets
 *
 * 1. Crea una Hoja de cálculo de Google → Extensiones → Apps Script.
 * 2. Pega este archivo completo en Code.gs.
 * 3. Cambia CLAVE_ADMIN por una clave tuya (la usarás en admin.html).
 * 4. Implementar → Nueva implementación → Tipo: Aplicación web
 *      Ejecutar como: Yo · Quién tiene acceso: Cualquier persona
 * 5. Copia la URL que termina en /exec y pégala en assets/config.js (rsvpUrl)
 *    y en el panel admin.html.
 */
const CLAVE_ADMIN = 'cambia-esta-clave';
const HOJA = 'Confirmaciones';
const COLUMNAS = ['Fecha registro', 'Nombre', 'Teléfono', 'Asiste', 'Personas', 'Mensaje', 'Origen'];

function hoja_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) {
    sh = ss.insertSheet(HOJA);
    sh.appendRow(COLUMNAS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLUMNAS.length).setFontWeight('bold');
  }
  return sh;
}

function limpiar_(v, max) {
  // Evita fórmulas inyectadas en la hoja (=, +, -, @ al inicio).
  let s = String(v == null ? '' : v).slice(0, max || 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const nombre = limpiar_(d.nombre, 80).trim();
    if (!nombre) return json_({ ok: false, error: 'Falta el nombre' });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      hoja_().appendRow([
        new Date(),
        nombre,
        limpiar_(d.telefono, 20),
        d.asiste === 'No' ? 'No' : 'Sí',
        Math.max(0, Math.min(10, parseInt(d.personas, 10) || 0)),
        limpiar_(d.mensaje, 400),
        limpiar_(d.origen, 40)
      ]);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// Lectura para el panel admin: ...exec?clave=TU_CLAVE
function doGet(e) {
  if (!e.parameter || e.parameter.clave !== CLAVE_ADMIN) return json_({ ok: false, error: 'Clave incorrecta' });
  const valores = hoja_().getDataRange().getValues();
  const filas = valores.slice(1).map(function (r) {
    return {
      fecha: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      nombre: r[1], telefono: String(r[2]), asiste: r[3], personas: r[4], mensaje: r[5], origen: r[6]
    };
  });
  return json_({ ok: true, filas: filas });
}
