(() => {
  const CFG = window.MP_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const K = { contactos: 'mp-panel-contactos', plantilla: 'mp-panel-plantilla', clave: 'mp-panel-clave' };
  const LINK = location.origin + location.pathname.replace(/panel\.html$/, '');

  const MENSAJE =
`Hola 💕

Te escribimos Stefania y Juan Pablo. El baby shower de María Paz tiene *NUEVA FECHA*:

📅 Domingo 27 de diciembre de 2026
🕒 3:00 p. m.
📍 Caseta Comunal Santa Isabel, Dosquebradas

Por favor confírmanos tu asistencia en este enlace 👉 ${LINK}

¡Te esperamos con mucho cariño!`;

  const load = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  let contactos = load(K.contactos, []);
  let confirmaciones = [];

  function normalizar(raw) {
    let d = String(raw || '').replace(/[^\d]/g, '');
    if (d.length === 10 && d.startsWith('3')) d = '57' + d; // celular de Colombia
    return /^\d{11,15}$/.test(d) ? d : null;
  }
  function agregar(nombre, tel) {
    nombre = String(nombre || '').trim().slice(0, 80);
    tel = normalizar(tel);
    if (!nombre || !tel) return false;
    const ya = contactos.find((c) => c.tel === tel);
    if (ya) ya.nombre = nombre; else contactos.push({ nombre, tel, enviado: false });
    return true;
  }
  const guardar = () => { save(K.contactos, contactos); render(); };

  function enviar(c) {
    window.open('https://wa.me/' + c.tel + '?text=' + encodeURIComponent($('plantilla').value), '_blank', 'noopener');
    c.enviado = true;
    guardar();
  }

  function render() {
    const ul = $('lista'); ul.replaceChildren();
    $('vacio').hidden = contactos.length > 0;
    for (const c of contactos) {
      const li = document.createElement('li');
      const info = document.createElement('div');
      const n = document.createElement('strong'); n.textContent = c.nombre;
      const t = document.createElement('span'); t.textContent = '+' + c.tel;
      const tag = document.createElement('span'); tag.className = 'tag ' + (c.enviado ? 'ok' : 'wait'); tag.textContent = c.enviado ? 'Enviado' : 'Pendiente';
      info.append(n, t, tag);
      const acc = document.createElement('div'); acc.className = 'acciones';
      const b = (txt, cls, fn) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'small ' + cls; x.textContent = txt; x.addEventListener('click', fn); acc.append(x); };
      b(c.enviado ? 'Reenviar' : 'Enviar por WhatsApp', c.enviado ? 'ghost' : '', () => enviar(c));
      b('Quitar', 'ghost', () => { if (confirm('¿Quitar a ' + c.nombre + '?')) { contactos = contactos.filter((x) => x !== c); guardar(); } });
      li.append(info, acc);
      ul.append(li);
    }
    const env = contactos.filter((c) => c.enviado).length;
    stats($('stats'), [['Contactos', contactos.length], ['Enviados', env], ['Pendientes', contactos.length - env]]);
    $('siguiente').hidden = contactos.length === 0;
  }
  function stats(el, pares) {
    el.replaceChildren();
    for (const [k, v] of pares) { const s = document.createElement('span'); const b = document.createElement('strong'); b.textContent = v; s.append(k + ': ', b); el.append(s); }
  }

  async function cargar(clave) {
    const est = $('conf-estado');
    if (!CFG.rsvpUrl) { est.textContent = 'Falta configurar rsvpUrl en assets/config.js (ver README).'; return; }
    est.textContent = 'Cargando…';
    try {
      const u = new URL(CFG.rsvpUrl); u.searchParams.set('clave', clave);
      const data = await (await fetch(u)).json();
      if (!data.ok) throw new Error(data.error);
      save(K.clave, clave);
      confirmaciones = data.filas || [];
      const tb = $('conf-tabla'); tb.replaceChildren();
      for (const c of [...confirmaciones].reverse()) {
        const tr = document.createElement('tr');
        for (const v of [c.nombre, c.personas, new Date(c.fecha).toLocaleString('es-CO')]) { const td = document.createElement('td'); td.textContent = v; tr.append(td); }
        tb.append(tr);
      }
      const total = confirmaciones.reduce((a, c) => a + (Number(c.personas) || 1), 0);
      stats($('conf-stats'), [['Confirmaciones', confirmaciones.length], ['Personas en total', total]]);
      $('conf-wrap').hidden = $('exportar').hidden = confirmaciones.length === 0;
      est.textContent = confirmaciones.length ? 'Actualizado: ' + new Date().toLocaleTimeString('es-CO') : 'Todavía nadie ha confirmado.';
    } catch (err) { est.textContent = 'No se pudo cargar: ' + err.message; }
  }

  $('plantilla').value = load(K.plantilla, MENSAJE);
  $('plantilla').addEventListener('input', () => save(K.plantilla, $('plantilla').value));
  $('restaurar').addEventListener('click', () => { $('plantilla').value = MENSAJE; save(K.plantilla, MENSAJE); });

  $('add').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!agregar($('add-nombre').value, $('add-tel').value)) { alert('Revisa el nombre y el celular (ej. 3001234567).'); return; }
    $('add-nombre').value = ''; $('add-tel').value = ''; $('add-nombre').focus();
    guardar();
  });
  $('bulk-add').addEventListener('click', () => {
    const malas = []; let ok = 0;
    for (const l of $('bulk').value.split(/\r?\n/)) {
      if (!l.trim()) continue;
      const m = l.match(/^(.*?)[,;\t]\s*([+\d][\d\s()+-]*)\s*$/);
      if (m && agregar(m[1], m[2])) ok++; else malas.push(l);
    }
    $('bulk').value = malas.join('\n');
    guardar();
    alert(ok + ' contacto(s) agregados.' + (malas.length ? ' Revisa las líneas que quedaron en el cuadro.' : ''));
  });
  $('siguiente').addEventListener('click', () => {
    const c = contactos.find((x) => !x.enviado);
    if (c) enviar(c); else alert('¡Ya le enviaste el mensaje a todos!');
  });

  $('clave-form').addEventListener('submit', (e) => { e.preventDefault(); cargar($('clave').value); });
  $('exportar').addEventListener('click', () => {
    if (!window.XLSX) { alert('No se pudo cargar el generador de Excel. Revisa tu conexión.'); return; }
    const ws = XLSX.utils.json_to_sheet(confirmaciones.map((c) => ({ Nombre: c.nombre, Personas: Number(c.personas) || 1, Fecha: new Date(c.fecha).toLocaleString('es-CO') })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Confirmaciones');
    XLSX.writeFile(wb, 'confirmaciones-baby-shower-maria-paz.xlsx');
  });

  render();
  const guardada = load(K.clave, '');
  if (guardada) { $('clave').value = guardada; cargar(guardada); }
})();
