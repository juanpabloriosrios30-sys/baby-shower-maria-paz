# Baby shower de María Paz

Invitación de Stefania y Juan Pablo. Domingo 27 de diciembre de 2026 (nueva fecha), 3:00 p. m. (Colombia), Caseta Comunal Santa Isabel, Dosquebradas.

## Probar en tu computador

Abre `index.html` con Chrome o Edge. No necesita npm, Node, PHP ni base de datos. Las fuentes de Google requieren internet; si no cargan se usan fuentes del sistema. La música empieza al abrir el sobre si está marcada la opción de sonido. Los deseos de los corazones son una interacción visual: no se envían ni se guardan como confirmaciones de asistencia.

## Publicar en GitHub Pages

1. Descomprime esta carpeta.
2. En GitHub crea un repositorio llamado `baby-shower-maria-paz`. Si usas GitHub Free, el repositorio debe ser público para usar Pages. La invitación y sus datos serán públicos al publicarlos.
3. Entra al repositorio y elige **Add file → Upload files**. Sube el CONTENIDO de la carpeta: `index.html`, `assets/`, `README.md`, `CREDITOS.md` y `.nojekyll` (este último puede estar oculto en tu explorador). También puedes usar Git si ya lo tienes configurado.
4. Confirma que `index.html` esté directamente en la raíz del repositorio, junto a `assets/`. No subas el ZIP como sustituto de los archivos.
5. Ve a **Settings → Pages → Build and deployment**.
6. En **Source** selecciona **Deploy from a branch**.
7. Selecciona la rama `main`, carpeta `/(root)` y pulsa **Save**.
8. Espera a que termine la publicación. GitHub mostrará el enlace en Pages, normalmente `https://TU_USUARIO.github.io/baby-shower-maria-paz/`.
9. Prueba el sobre, música, calendario y ubicación desde tu celular.

## Conectar un dominio de GoDaddy

No se necesita hosting adicional de GoDaddy: GitHub Pages aloja esta página. Sigue estas instrucciones si deseas dedicar el dominio completo a la invitación. Si ya tiene otro sitio, usa un subdominio como `babyshower.tudominio.com` para conservarlo.

### Dominio completo (tudominio.com)

1. En **GitHub → repositorio → Settings → Pages → Custom domain**, escribe tu dominio real, sin `https://` y sin rutas. Pulsa **Save**. GitHub creará un archivo `CNAME`; consérvalo en futuras actualizaciones del repositorio. No se incluye uno en esta carpeta porque todavía no conocemos tu dominio.
2. Si los servidores de nombres del dominio son de GoDaddy, entra en **GoDaddy → Dominios → tu dominio → DNS / Administrar DNS**. Si los DNS se administran en otro proveedor, modifica los registros allí.
3. Configura los siguientes registros para un dominio dedicado a esta invitación:

| Tipo | Nombre | Valor |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | TU_USUARIO.github.io |

`TU_USUARIO` es tu usuario de GitHub. El CNAME no lleva `https://`, ni el nombre del repositorio. Usa el TTL predeterminado.

4. Para este sitio dedicado, reemplaza los registros de estacionamiento o de la web anterior que entren en conflicto en `@` y `www`. Si hay registros AAAA antiguos de otro hosting, también deben revisarse. Conserva los registros de correo MX y TXT. No cambies los servidores de nombres solo para seguir esta guía.
5. Espera a que GitHub valide los DNS; la propagación puede tardar hasta 24 horas. Luego activa **Enforce HTTPS** cuando esté disponible. La emisión del certificado puede tomar tiempo adicional.
6. Comprueba tu dominio desde el celular con datos móviles y abre el botón de ubicación.

### Si prefieres un subdominio

En GitHub, usa por ejemplo `babyshower.tudominio.com` como **Custom domain**. En GoDaddy agrega solamente `CNAME`, nombre `babyshower`, valor `TU_USUARIO.github.io`. Deja intactos los registros de la web principal. Activa HTTPS cuando GitHub termine la validación.

## Qué puedes editar

- `index.html`: nombres, textos, lugar y enlace a Google Maps.
- `assets/styles.css`: colores, tipografías, tamaños y distribución.
- `assets/invitation.js`: música, apertura, corazones, cuenta regresiva y evento de calendario.
- `assets/osita.webp`: imagen de la osita.

La fecha aparece en el HTML, en `assets/config.js` (cuenta regresiva y mensajes) y en el evento de calendario de `invitation.js`; si cambia el evento, actualiza los tres. El calendario guarda la hora de inicio y no inventa una hora de finalización.

El `noindex` pide a los buscadores no indexar; no protege el acceso a una página pública.

## Confirmación de asistencia (RSVP) → Google Sheets / Excel

La sección «Confirma tu asistencia» permanece oculta hasta configurar al menos una opción en `assets/config.js`:

- `whatsappAnfitrion`: tu número con indicativo, sin `+` (ej. `573001234567`). El invitado envía su confirmación por WhatsApp.
- `rsvpUrl`: cada confirmación se guarda como una fila de una Hoja de cálculo de Google, que puedes descargar como Excel (**Archivo → Descargar → Microsoft Excel**) o desde el panel.

Para crear `rsvpUrl`:

1. Crea una Hoja de cálculo de Google y abre **Extensiones → Apps Script**.
2. Pega el contenido de `google-apps-script/Code.gs` y cambia `CLAVE_ADMIN` por una clave propia.
3. Selecciona **Implementar → Nueva implementación → Aplicación web**, con **Ejecutar como: Yo** y **Quién tiene acceso: Cualquier persona**. Autoriza los permisos.
4. Copia la URL que termina en `/exec` y pégala en `rsvpUrl` de `assets/config.js`. Después súbelo a GitHub.

Si modificas `Code.gs`, usa **Implementar → Administrar implementaciones → Editar → Nueva versión** para mantener la misma URL.

## Panel para enviar mensajes por WhatsApp (`admin.html`)

Ábrelo en `https://babyshowermariapaz.online/admin.html`, de preferencia desde el celular que tiene tu WhatsApp. La lista de invitados, el mensaje y las claves se guardan solo en ese navegador; no se publican.

1. **Mensaje**: incluye por defecto el aviso de la nueva fecha. `{nombre}` y `{link}` se personalizan para cada invitado. El enlace abre la invitación con un saludo y el formulario de confirmación precargado.
2. **Invitados**: agrega invitados uno por uno, pega una lista con el formato `Nombre, celular` o importa un Excel con el nombre en la columna A y el celular en la columna B. Los celulares de 10 dígitos se guardan como números de Colombia (+57).
3. **Enviar**: el botón **WhatsApp** abre el chat con el mensaje ya escrito; solo falta pulsar enviar. **Enviar al siguiente pendiente** recorre la lista uno por uno.
4. **Evolution API** (opcional): si tienes un servidor de Evolution, configura URL, instancia y API key en la sección 4. El panel enviará los mensajes automáticamente, uno por uno, con pausas para no parecer spam. El servidor debe permitir CORS (`CORS_ORIGIN=*`, que es su valor predeterminado).
5. **Confirmaciones**: con la URL de Apps Script y tu clave, el panel muestra quién confirmó, lo cruza con tu lista y permite descargar ambas en Excel.

Nota: `admin.html` es público, pero sin tu clave no muestra ningún dato. Evita guardar la API key de Evolution en un computador compartido.

## Documentación oficial

- Publicación: https://docs.github.com/en/pages/quickstart
- Dominio personalizado e IP: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- HTTPS: https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
- DNS GoDaddy: https://www.godaddy.com/es/help/agregar-un-registro-cname-19236
