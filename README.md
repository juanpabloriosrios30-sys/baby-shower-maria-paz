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

## Confirmación de asistencia → Google Sheets / Excel

Cualquier persona que abra la invitación puede confirmar con su nombre y el número de personas que asistirán. La sección permanece oculta hasta configurar al menos una opción en `assets/config.js`:

- `rsvpUrl` (recomendado): cada confirmación se guarda como una fila de una Hoja de cálculo de Google, que puedes descargar como Excel.
- `whatsappAnfitrion`: tu número con indicativo, sin `+` (ej. `573001234567`). Si no hay `rsvpUrl`, el invitado envía la confirmación por WhatsApp. Si hay `rsvpUrl`, es el respaldo cuando falla el guardado.

Para crear `rsvpUrl`:

1. Crea una Hoja de cálculo de Google y abre **Extensiones → Apps Script**.
2. Pega el contenido de `google-apps-script/Code.gs` y cambia `CLAVE_ADMIN` por una clave propia.
3. Selecciona **Implementar → Nueva implementación → Aplicación web**, con **Ejecutar como: Yo** y **Quién tiene acceso: Cualquier persona**. Autoriza los permisos.
4. Copia la URL que termina en `/exec` y pégala en `rsvpUrl` de `assets/config.js`. Después súbelo a GitHub.

## Panel de los anfitriones (`panel.html`)

Ábrelo desde tu celular en `https://babyshowermariapaz.online/panel.html`. No hay enlaces a esta página desde la invitación.

- **Mensaje**: un mismo texto para todos, con el aviso de la nueva fecha y el enlace de la invitación. Puedes editarlo.
- **Enviar por WhatsApp**: agrega tus contactos o pega una lista con el formato `Nombre, celular`. Cada botón abre WhatsApp con el mensaje escrito; solo falta pulsar enviar. **Enviar al siguiente pendiente** recorre la lista uno por uno.
- **Confirmaciones**: escribe la clave de `Code.gs` para ver quién confirmó y el total de personas, y para descargar el Excel.

La lista de contactos y el mensaje se guardan solo en el navegador donde los escribes. Las confirmaciones están en tu Google Sheet y únicamente pueden verse con la clave.

## Documentación oficial

- Publicación: https://docs.github.com/en/pages/quickstart
- Dominio personalizado e IP: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- HTTPS: https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
- DNS GoDaddy: https://www.godaddy.com/es/help/agregar-un-registro-cname-19236
