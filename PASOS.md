# Login con Google — terminado

**Está todo hecho.** El panel pide cuenta de Google, los datos viajan por el
Apps Script y la planilla ya no es pública. Este archivo queda como registro
de cómo está armado y cómo volver atrás.

---

## Cómo quedó (1 dic 2026)

### Quién puede entrar
Javier, Martín y Mary, cada uno con su cuenta de Google. Nadie más, ni
sabiendo el link. La sesión dura 12 horas.

### Google Cloud
- Proyecto **Cartera Grupo Lafuente** (`cartera-grupo-lafuente`).
- Pantalla de consentimiento en modo **Prueba**, usuarios externos.
- Usuarios de prueba: `javierlafuente88@gmail.com`, `martinfr03@gmail.com`,
  `marypeverelli88@gmail.com`.
- Client ID de aplicación web **Dashboard cartera**, con orígenes
  `https://javierlafuente88-dotcom.github.io` y `http://127.0.0.1:8777`.

### Apps Script (el proyecto pegado a la planilla CARTERA)
- Archivo `Acceso.gs`: verifica el token de Google contra la lista `GL_ALLOWED`
  y entrega una sesión. También sirve las 13 hojas que el panel necesita.
- En `DashboardBackend.gs`, `doGet` se llama ahora `doGetOriginal_`.
  Nada más cambió del código de siempre.
- Implementación de siempre, **versión 17**. El `BACKEND_URL` del index.html
  no cambió.

### El dashboard
- `USE_BACKEND_DATA = true`: los datos ya no salen del CSV público,
  van por el Apps Script con la sesión del usuario.
- Comprobado: el panel no hace ni un pedido a `docs.google.com`.

### La planilla CARTERA
- **Acceso general: Restringido.**
- Con acceso: Martín (propietario), Javier (editor), Mary (editora).
- No está publicada en Internet (Archivo → Compartir → Publicar en la Web).
- Comprobado desde afuera: el export CSV da 401 y el gviz devuelve la
  pantalla de login en vez de datos.

**Ojo con esto:** la planilla es de **Martín**, no tuya. Vos sos editor.
Si Martín alguna vez te saca el acceso, el backend deja de poder leerla y el
panel se queda sin datos para los tres, porque el Apps Script corre con tu
cuenta.

---

## Volver atrás

Si algo se rompe en pleno día de trabajo, son dos cosas, y cada una se puede
hacer sola:

**1. Que los datos vuelvan a salir del CSV público** (la planilla sigue cerrada):
en `index.html`, `var USE_BACKEND_DATA=true;` → `false`. Subilo. Esto sólo
sirve si además reabrís la planilla.

**2. Sacar el login entero y volver a como estaba antes:**

```powershell
cd C:\Users\javie\dashboard-cartera; git revert --no-edit 2fd861e 7a1e47c; git push origin main
```

Y en la planilla: **Compartir → Acceso general → Cualquier persona con el
enlace → Lector**.

---

## Para sumar a alguien más adelante

Son tres lugares, y hacen falta los tres:

1. Su mail en `GL_ALLOWED` dentro de `Acceso.gs` → guardar → **Implementar →
   Administrar implementaciones → ✏️ → Versión: Nueva → Implementar**.
2. Su mail en **Usuarios de prueba** de la pantalla de consentimiento:
   <https://console.cloud.google.com/auth/audience?project=cartera-grupo-lafuente>
3. Compartirle la planilla (esto se lo tenés que pedir a Martín si él prefiere
   manejarlo, o lo hacés vos como editor).

Si falta el 1, le dice "Esa cuenta no tiene acceso al panel".
Si falta el 2, Google no lo deja ni elegir la cuenta.
El 3 sólo hace falta si va a abrir la planilla a mano; para el panel no.
