# Pasar el dashboard a login con Google

Tres partes. La 1 y la 2 las hacés vos (son cuentas tuyas, no puedo entrar por vos).
La 3 es el interruptor final.

**Regla de oro: no cierres la planilla hasta que Martín confirme que entra.**

---

## Parte 1 — Crear el Client ID de Google (10 min)

1. Entrá a <https://console.cloud.google.com/>
2. Arriba a la izquierda, **Seleccionar proyecto → Proyecto nuevo**.
   Nombre: `Cartera Grupo Lafuente`. Crear.
3. Menú ☰ → **APIs y servicios → Pantalla de consentimiento de OAuth**
   - Tipo de usuario: **Externo** → Crear
   - Nombre de la app: `Cartera Grupo Lafuente`
   - Correo de asistencia: tu mail
   - Datos de contacto del desarrollador: tu mail
   - Guardar y continuar hasta el final.
   - En **Usuarios de prueba**, agregá los tres mails:
     `javierlafuente88@gmail.com`, `martinfr03@gmail.com`, `marypeverelli88@gmail.com`
   - *(Mientras la app esté "En prueba" sólo entran esos tres. Es justo lo que queremos.)*
4. **Credenciales → Crear credenciales → ID de cliente de OAuth**
   - Tipo: **Aplicación web**
   - Nombre: `Dashboard cartera`
   - **Orígenes autorizados de JavaScript** — agregá estos dos:
     ```
     https://javierlafuente88-dotcom.github.io
     http://127.0.0.1:8777
     ```
     *(el segundo es sólo para probar en tu compu; se puede borrar después)*
   - Crear. Copiá el **ID de cliente** (termina en `.apps.googleusercontent.com`).

---

## Parte 2 — Actualizar el Apps Script (10 min)

1. Abrí tu proyecto de Apps Script (el del `BACKEND_URL`).
2. **Archivo → Nuevo → Secuencia de comandos**, llamalo `Acceso`.
3. Pegá adentro todo el contenido de [`apps-script/Acceso.gs`](apps-script/Acceso.gs).
4. Arriba de ese archivo, completá:
   ```js
   var GL_CLIENT_ID = 'lo-que-copiaste.apps.googleusercontent.com';
   ```
5. En tu archivo de siempre (`Código.gs`), buscá la línea:
   ```js
   function doGet(e) {
   ```
   y cambiala por:
   ```js
   function doGetOriginal_(e) {
   ```
   **Nada más.** El resto de tu código queda intacto.
6. Guardá. Ejecutá la función **`glProbar`** y mirá el registro:
   tiene que listar las hojas con la cantidad de filas de cada una.
   Si alguna dice `0 filas`, el nombre de la hoja está mal escrito en `GL_TABS`.
7. **Implementar → Administrar implementaciones → ✏️ (editar) → Versión: Nueva**
   → Implementar.
   *(Editá la implementación que ya existe. Si creás una nueva, cambia la URL
   y hay que tocar el `BACKEND_URL` del index.html.)*

---

## Parte 3 — Encender y probar

### 3a. Login con Google

En `index.html`, buscá y completá:

```js
const GOOGLE_CLIENT_ID = "lo-que-copiaste.apps.googleusercontent.com";
```

Subilo. Entrá vos primero. Después **que entre Martín desde su celular.**
Hasta que él no confirme, no sigas.

Si algo sale mal, la pantalla te dice qué:

| Mensaje | Qué pasó |
|---|---|
| Falta cargar el GOOGLE_CLIENT_ID | te olvidaste el paso de arriba |
| Esa cuenta no tiene acceso al panel | el mail no está en `GL_ALLOWED` |
| Falta publicar la versión nueva del Apps Script | falta la Parte 2 |
| No se pudo verificar (otro_client_id) | el Client ID del index y el del .gs no coinciden |

### 3b. Cerrar la planilla (recién cuando 3a funcione)

1. En `index.html` poné:
   ```js
   var USE_BACKEND_DATA = true;
   ```
   Subilo y confirmá que el dashboard sigue mostrando las pólizas.
   Ahora los datos ya no vienen del CSV público: van por el Apps Script.

2. **Ahora sí**, en la planilla CARTERA: **Compartir → Acceso general →
   Restringido**. Sumá a Martín y a Mary como editores por su mail.

3. Recargá el dashboard. Si sigue mostrando todo, terminaste:
   la cartera ya no es pública.

---

## Volver atrás

Si algo se rompe en pleno día de trabajo:

```powershell
cd C:\Users\javie\dashboard-cartera; git checkout main; git push -f origin main
```

Y en la planilla, volver a **Cualquier persona con el enlace → Lector**.
En dos minutos está como antes.

---

## Para sumar a alguien más adelante

1. Su mail en `GL_ALLOWED` dentro de `Acceso.gs` → guardar → **nueva versión** de la implementación.
2. Su mail en **Usuarios de prueba** de la pantalla de consentimiento.
3. Compartirle la planilla.
