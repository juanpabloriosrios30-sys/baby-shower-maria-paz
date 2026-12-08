(() => {
  const CFG = window.MP_CONFIG || {};
  const EV = CFG.evento || {};
  const $ = (id) => document.getElementById(id);
  const KEYS = { invitados: 'mp-admin-invitados', plantilla: 'mp-admin-plantilla', config: 'mp-admin-config' };

  const MENSAJE_NUEVA_FECHA =
`Hola {nombre} 💕

Te escribimos Stefania y Juan Pablo. El baby shower de María Paz tiene *NUEVA FECHA*:

📅 {fecha}
🕒 {hora}
📍 {lugar}

¿Nos ayudas confirmando tu asistencia en este enlace? 👉 {link}

¡Te esperamos con mucho cariño!`;

  // ---------- almacenamiento local ----------
  const load = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch { return def; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

  let invitados = load(KEYS.invitados, []);
  let config = Object.assign({ baseUrl: location.origin + location.pathname.replace(/admin\.html$/, ''), rsvpUrl: CFG.rsvpUrl || '', clave: '', evoUrl: '', evoInstancia: '', evoKey: '', evoVersion: '2', evoPausa: 12 }, load(KEYS.config, {}));
  let confirmaciones = [];
  let detener = false;

  // ---------- utilidades ----------
  function normalizarTel(raw) {
    let d = String(raw || '').replace(/[^\d]/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.length === 10 && d.startsWith('3')) d = '57' + d; // celular colombiano
    return d;
  }
  const telValido = (t) => /^\d{11,15}$/.test(t);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function linkPersonal(inv) {
    const u = new URL(config.baseUrl || location.origin + '/');
    u.searchParams.set('invitado', inv.nombre);
    u.searchParams.set('tel', inv.tel);
    return u.toString();
  }
  function mensajePara(inv) {
    return ($('plantilla').value || '')
      .replaceAll('{nombre}', inv.nombre.split(' ')[0])
      .replaceAll('{link}', linkPersonal(inv))
      .replaceAll('{fecha}', EV.fechaTexto || 'domingo 27 de diciembre de 2026')
      .replaceAll('{hora}', EV.horaTexto || '3:00 p. m.')
      .replaceAll('{lugar}', EV.lugar || 'Caseta Comunal Santa Isabel, Dosquebradas');
  }
  function buscarConfirmacion(inv) {
    const ult = (inv.tel || '').slice(-10);
    const nom = inv.nombre.trim().toLowerCase();
    let found = null;
    for (const c of confirmaciones) {
      const ct = String(c.telefono || '').replace(/[^\d]/g, '').slice(-10);
      if ((ult && ct && ct === ult) || String(c.nombre || '').trim().toLowerCase() === nom) found = c; // la última gana
    }
    return found;
  }

  // ---------- invitados ----------
  function agregar(nombre, tel) {
    nombre = String(nombre || '').trim().slice(0, 80);
    tel = normalizarTel(tel);
    if (!nombre || !telValido(tel)) return false;
    const existente = invitados.find((i) => i.tel === tel);
    if (existente) { existente.nombre = nombre; return true; }
    invitados.push({ id: uid(), nombre, tel, enviado: null });
    return true;
  }
  function persistir() { save(KEYS.invitados, invitados); render(); }

  function marcarEnviado(inv, via) { inv.enviado = { via, fecha: new Date().toISOString() }; persistir(); }

  function abrirWhatsApp(inv) {
    window.open('https://wa.me/' + inv.tel + '?text=' + encodeURIComponent(mensajePara(inv)), '_blank', 'noopener');
    marcarEnviado(inv, 'WhatsApp');
  }

  async function enviarEvolution(inv) {
    if (!config.evoUrl || !config.evoInstancia || !config.evoKey) throw new Error('Configura Evolution API en la sección 4.');
    const url = config.evoUrl.replace(/\/+$/, '') + '/message/sendText/' + encodeURIComponent(config.evoInstancia);
    const text = mensajePara(inv);
    const body = config.evoVersion === '1'
      ? { number: inv.tel, options: { delay: 1200, presence: 'composing' }, textMessage: { text } }
      : { number: inv.tel, text, delay: 1200 };
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: config.evoKey }, body: JSON.stringify(body) });
    if (!r.ok) { let t = ''; try { t = await r.text(); } catch {} throw new Error('Evolution respondió ' + r.status + ' ' + t.slice(0, 160)); }
    marcarEnviado(inv, 'Evolution');
  }

  function render() {
    const tbody = $('tabla');
    tbody.replaceChildren();
    $('vacio').hidden = invitados.length > 0;
    let enviados = 0, si = 0, no = 0;
    for (const inv of invitados) {
      if (inv.enviado) enviados++;
      const conf = buscarConfirmacion(inv);
      if (conf) conf.asiste === 'No' ? no++ : si++;
      const tr = document.createElement('tr');
      const td = (content) => { const c = document.createElement('td'); if (content instanceof Node) c.append(content); else c.textContent = content; tr.append(c); return c; };
      const tag = (cls, txt) => { const s = document.createElement('span'); s.className = 'tag ' + cls; s.textContent = txt; return s; };
      td(inv.nombre);
      td('+' + inv.tel);
      td(inv.enviado ? tag('ok', 'Enviado · ' + inv.enviado.via) : tag('wait', 'Pendiente'));
      td(conf ? (conf.asiste === 'No' ? tag('no', 'No asiste') : tag('ok', 'Asiste · ' + (conf.personas || 1))) : tag('wait', 'Sin respuesta'));
      const acc = td('');
      acc.className = 'acciones';
      const btn = (txt, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'small ' + cls; b.textContent = txt; b.addEventListener('click', fn); acc.append(b); return b; };
      btn('WhatsApp', '', () => abrirWhatsApp(inv));
      if (config.evoUrl) btn('Evolution', 'ghost', async (e) => {
        e.target.disabled = true;
        try { await enviarEvolution(inv); $('evo-estado').textContent = 'Mensaje enviado a ' + inv.nombre + '.'; }
        catch (err) { $('evo-estado').textContent = err.message; e.target.disabled = false; }
      });
      if (inv.enviado) btn('Marcar pendiente', 'ghost', () => { inv.enviado = null; persistir(); });
      btn('Quitar', 'ghost', () => { if (confirm('¿Quitar a ' + inv.nombre + ' de la lista?')) { invitados = invitados.filter((x) => x !== inv); persistir(); } });
      tbody.append(tr);
    }
    $('stats').innerHTML = '';
    for (const [k, v] of [['Invitados', invitados.length], ['Mensajes enviados', enviados], ['Pendientes', invitados.length - enviados], ['Confirmaron que sí', si], ['No asisten', no]]) {
      const s = document.createElement('span'); s.append(k + ': '); const b = document.createElement('strong'); b.textContent = v; s.append(b); $('stats').append(s);
    }
    $('evo-todos').hidden = !config.evoUrl;
    renderPreview();
  }
  function renderPreview() {
    const ejemplo = invitados[0] || { nombre: 'Tía Marta', tel: '573001234567' };
    $('preview').textContent = mensajePara(ejemplo);
  }

  // ---------- Excel ----------
  function descargarExcel(filas, nombreHoja, archivo) {
    if (!window.XLSX) { alert('No se pudo cargar el generador de Excel. Revisa tu conexión a internet.'); return; }
    const ws = XLSX.utils.json_to_sheet(filas);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, nombreHoja);
    XLSX.writeFile(wb, archivo);
  }

  // ---------- confirmaciones ----------
  async function cargarConfirmaciones() {
    const est = $('conf-estado');
    if (!config.rsvpUrl || !config.clave) { est.textContent = 'Primero guarda la URL de Apps Script y tu clave en la sección 4.'; return; }
    est.textContent = 'Cargando…';
    try {
      const u = new URL(config.rsvpUrl); u.searchParams.set('clave', config.clave);
      const r = await fetch(u.toString());
      const data = await r.json();
      if (!data.ok) throw new Error(data.error || 'Error desconocido');
      confirmaciones = data.filas || [];
      est.textContent = 'Actualizado: ' + new Date().toLocaleTimeString('es-CO');
      renderConfirmaciones();
      render();
    } catch (err) { est.textContent = 'No se pudo cargar: ' + err.message; }
  }
  function renderConfirmaciones() {
    const tb = $('conf-tabla'); tb.replaceChildren();
    let si = 0, personas = 0, no = 0;
    for (const c of [...confirmaciones].reverse()) {
      if (c.asiste === 'No') no++; else { si++; personas += Number(c.personas) || 1; }
      const tr = document.createElement('tr');
      for (const v of [new Date(c.fecha).toLocaleString('es-CO'), c.nombre, c.telefono, c.asiste, c.asiste === 'No' ? 0 : c.personas, c.mensaje]) {
        const td = document.createElement('td'); td.textContent = v == null ? '' : v; tr.append(td);
      }
      tb.append(tr);
    }
    $('conf-stats').innerHTML = '';
    for (const [k, v] of [['Respuestas', confirmaciones.length], ['Asisten', si], ['Personas en total', personas], ['No asisten', no]]) {
      const s = document.createElement('span'); s.append(k + ': '); const b = document.createElement('strong'); b.textContent = v; s.append(b); $('conf-stats').append(s);
    }
  }

  // ---------- eventos ----------
  $('plantilla').value = load(KEYS.plantilla, MENSAJE_NUEVA_FECHA);
  $('plantilla').addEventListener('input', () => { save(KEYS.plantilla, $('plantilla').value); renderPreview(); });
  $('restaurar').addEventListener('click', () => { $('plantilla').value = MENSAJE_NUEVA_FECHA; save(KEYS.plantilla, MENSAJE_NUEVA_FECHA); renderPreview(); });

  $('add').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!agregar($('add-nombre').value, $('add-tel').value)) { alert('Revisa el nombre y el celular (ej. 3001234567 o 573001234567).'); return; }
    $('add-nombre').value = ''; $('add-tel').value = ''; $('add-nombre').focus();
    persistir();
  });
  $('bulk-add').addEventListener('click', () => {
    const malas = []; let ok = 0;
    for (const linea of $('bulk').value.split(/\r?\n/)) {
      if (!linea.trim()) continue;
      const m = linea.match(/^(.*?)[,;\t]\s*([+\d][\d\s()+-]*)\s*$/);
      if (m && agregar(m[1], m[2])) ok++; else malas.push(linea);
    }
    $('bulk').value = malas.join('\n');
    persistir();
    alert(ok + ' invitado(s) agregados.' + (malas.length ? ' Revisa las líneas que quedaron en el cuadro.' : ''));
  });
  $('importar').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (!window.XLSX) { alert('No se pudo cargar el lector de Excel. Revisa tu conexión.'); return; }
    const wb = XLSX.read(await f.arrayBuffer());
    const filas = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false });
    let ok = 0;
    for (const r of filas) if (r && agregar(r[0], r[1])) ok++;
    e.target.value = '';
    persistir();
    alert(ok + ' invitado(s) importados. Se omiten las filas sin nombre o con celular inválido (como la de títulos).');
  });

  $('siguiente').addEventListener('click', () => {
    const inv = invitados.find((i) => !i.enviado);
    if (!inv) { alert('¡Ya enviaste el mensaje a todos!'); return; }
    abrirWhatsApp(inv);
  });

  $('evo-todos').addEventListener('click', async () => {
    const pendientes = invitados.filter((i) => !i.enviado);
    if (!pendientes.length) { alert('No hay pendientes.'); return; }
    if (!confirm('Se enviará el mensaje a ' + pendientes.length + ' invitado(s), uno por uno, con una pausa de ' + config.evoPausa + ' s entre cada uno. ¿Continuar?')) return;
    detener = false; $('evo-parar').hidden = false; $('evo-todos').disabled = true;
    const est = $('evo-estado');
    let n = 0;
    for (const inv of pendientes) {
      if (detener) break;
      n++; est.textContent = `Enviando ${n} de ${pendientes.length}: ${inv.nombre}…`;
      try { await enviarEvolution(inv); }
      catch (err) { est.textContent = `Se detuvo en ${inv.nombre}: ${err.message}`; break; }
      if (n < pendientes.length) {
        const pausa = Math.max(5, Number(config.evoPausa) || 12) * 1000 + Math.random() * 4000; // pausa variable para no parecer spam
        await sleep(pausa);
      }
      if (n === pendientes.length) est.textContent = '¡Listo! Mensajes enviados a ' + n + ' invitado(s).';
    }
    if (detener) est.textContent = 'Envío detenido.';
    $('evo-parar').hidden = true; $('evo-todos').disabled = false;
  });
  $('evo-parar').addEventListener('click', () => { detener = true; });

  $('exportar-invitados').addEventListener('click', () => descargarExcel(invitados.map((i) => {
    const c = buscarConfirmacion(i);
    return { Nombre: i.nombre, Celular: '+' + i.tel, 'Mensaje enviado': i.enviado ? 'Sí (' + i.enviado.via + ')' : 'No', 'Fecha envío': i.enviado ? new Date(i.enviado.fecha).toLocaleString('es-CO') : '', Confirmación: c ? c.asiste : 'Sin respuesta', Personas: c && c.asiste !== 'No' ? c.personas : '', 'Enlace personal': linkPersonal(i) };
  }), 'Invitados', 'invitados-baby-shower-maria-paz.xlsx'));

  $('cargar').addEventListener('click', cargarConfirmaciones);
  $('exportar-conf').addEventListener('click', () => {
    if (!confirmaciones.length) { alert('Primero pulsa "Actualizar confirmaciones".'); return; }
    descargarExcel(confirmaciones.map((c) => ({ Fecha: new Date(c.fecha).toLocaleString('es-CO'), Nombre: c.nombre, Celular: c.telefono, Asiste: c.asiste, Personas: c.asiste === 'No' ? 0 : c.personas, Mensaje: c.mensaje })), 'Confirmaciones', 'confirmaciones-baby-shower-maria-paz.xlsx');
  });

  const form = $('config');
  for (const [k, v] of Object.entries(config)) if (form.elements[k]) form.elements[k].value = v;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    for (const el of form.elements) if (el.name) config[el.name] = el.value.trim();
    save(KEYS.config, config);
    $('config-estado').textContent = 'Configuración guardada en este navegador.';
    render();
  });
  $('evo-probar').addEventListener('click', async () => {
    const est = $('config-estado');
    for (const el of form.elements) if (el.name) config[el.name] = el.value.trim();
    if (!config.evoUrl || !config.evoInstancia || !config.evoKey) { est.textContent = 'Completa URL, instancia y API key.'; return; }
    est.textContent = 'Probando…';
    try {
      const r = await fetch(config.evoUrl.replace(/\/+$/, '') + '/instance/connectionState/' + encodeURIComponent(config.evoInstancia), { headers: { apikey: config.evoKey } });
      const d = await r.json().catch(() => ({}));
      const state = (d.instance && d.instance.state) || d.state || ('HTTP ' + r.status);
      est.textContent = state === 'open' ? '✅ Conectado: la instancia está lista para enviar.' : 'Estado de la instancia: ' + state + (state === 'close' ? ' (escanea el QR en Evolution).' : '');
    } catch (err) { est.textContent = 'No se pudo conectar (¿URL correcta y CORS habilitado?): ' + err.message; }
  });

  render();
  if (config.rsvpUrl && config.clave) cargarConfirmaciones();
})();
