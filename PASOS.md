# Login con Google — estado

**Las partes 1 y 2 ya están hechas y el login está andando en vivo.**
Lo único que falta es que Martín entre desde su celular, y recién después
cerrar la planilla.

**Regla de oro: no cierres la planilla hasta que Martín confirme que entra.**

---

## Lo que ya quedó hecho (1 dic 2026)

### Google Cloud
- Proyecto **Cartera Grupo Lafuente** (`cartera-grupo-lafuente`).
- Pantalla de consentimiento en modo **Prueba**, usuarios externos.
- Usuarios de prueba cargados: `javierlafuente88@gmail.com`,
  `martinfr03@gmail.com`, `marypeverelli88@gmail.com`.
  *Mientras esté "En prueba", sólo entran esos tres.*
- Client ID de aplicación web **Dashboard cartera**, con orígenes
  `https://javierlafuente88-dotcom.github.io` y `http://127.0.0.1:8777`.

### Apps Script (el proyecto pegado a la planilla CARTERA)
- Archivo nuevo `Acceso.gs` con el Client ID ya cargado.
- En `DashboardBackend.gs`, `doGet` pasó a llamarse `doGetOriginal_`.
  Nada más cambió de tu código.
- `glProbar()` corrido: CARTERA COMPLETA 456 filas, SINIESTROS 18, ART 212,
  retiro 50, RENOVACIONES 1, VR_FICHAS 7, VR_CONTACTOS 4, VR_VENTAS 1,
  VR_PROSPECTOS 3. *Comparativas da 0 porque la hoja está vacía de verdad,
  no por un error de nombre.*
- Publicada la **versión 17** sobre la implementación de siempre, así que el
  `BACKEND_URL` del index.html no cambió.

### El dashboard
- `main` ya tiene el login (commit `7a1e47c`) y GitHub Pages lo publicó.
- Probado de punta a punta: entra con Google, el backend verifica el token
  contra la lista y devuelve una sesión de 12 horas, y el panel carga las
  455 pólizas.
- El backend ya no atiende a nadie sin sesión: sin token contesta
  `sin_sesion`, también para guardar.

---

## Lo que falta

### 1. Que entre Martín (y Mary)

Pasale el link de siempre:
<https://javierlafuente88-dotcom.github.io/cartera/>

Tiene que apretar **Continuar con Google** y elegir `martinfr03@gmail.com`.
Si ya estaba instalado en el celular, que lo cierre y lo vuelva a abrir.

Si algo sale mal, la pantalla dice qué:

| Mensaje | Qué pasó |
|---|---|
| Esa cuenta no tiene acceso al panel | entró con otro mail, o falta en la lista |
| Falta publicar la versión nueva del Apps Script | se volvió atrás la implementación |
| No se pudo verificar (otro_client_id) | el Client ID del index y el del .gs no coinciden |

### 2. Cerrar la planilla (recién cuando Martín confirme)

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
cd C:\Users\javie\dashboard-cartera; git checkout main; git revert --no-edit 7a1e47c; git push origin main
```

Y en la planilla, volver a **Cualquier persona con el enlace → Lector**.
En dos minutos está como antes.

---

## Para sumar a alguien más adelante

1. Su mail en `GL_ALLOWED` dentro de `Acceso.gs` → guardar → **Implementar →
   Administrar implementaciones → ✏️ → Versión: Nueva → Implementar**.
2. Su mail en **Usuarios de prueba** de la pantalla de consentimiento
   (<https://console.cloud.google.com/auth/audience?project=cartera-grupo-lafuente>).
3. Compartirle la planilla.
