# Que el cliente pueda abrir la póliza que le mandás por WhatsApp

> **APLICADO el 9/12/2026.** Ya está puesto en el Apps Script y publicado.
> Comprobado: el link del PDF abre desde afuera sin pedir cuenta (antes daba
> error 401) y la carpeta "Polizas Dashboard" sigue privada.
> Lo de abajo queda como registro de qué se cambió y dónde.

## El problema

El botón de WhatsApp le manda al cliente un link de Google Drive, pero el
archivo está **privado**. Del otro lado, Google le muestra "Necesitás acceso"
y no ve nada. Comprobado abriendo el link sin sesión: devuelve error 401.

*(El botón de **Enviar por email** no tiene este problema: ese manda el PDF
adjunto, no un link.)*

## El arreglo

Son dos líneas en el Apps Script, dentro de la función `driveFind`, en el
archivo `DashboardBackend.gs`.

### 1. Abrí el Apps Script

Planilla CARTERA → **Extensiones → Apps Script** → archivo
**`DashboardBackend.gs`**.

### 2. Buscá esta línea (Ctrl+F: `files:top`)

```js
  return { ok:true, files:top, count:scored.length };
```

### 3. Pegá esto JUSTO ARRIBA de esa línea

```js
  /* Abre por link SOLO las polizas que el asistente devuelve, que son las que
     estas por mandar. La carpeta y el resto de los archivos siguen privados. */
  top.forEach(function(x){ try{ if(x.id) DriveApp.getFileById(x.id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }catch(e){} });
```

Tiene que quedar así:

```js
  var top = scored.slice(0,15).map(function(x){ return { name:x.name, url:x.url, id:x.id }; });
  /* Abre por link SOLO las polizas que el asistente devuelve, que son las que
     estas por mandar. La carpeta y el resto de los archivos siguen privados. */
  top.forEach(function(x){ try{ if(x.id) DriveApp.getFileById(x.id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }catch(e){} });
  return { ok:true, files:top, count:scored.length };
```

### 4. Guardá y publicá la versión nueva

**Guardar** (Ctrl+S) → **Implementar → Administrar implementaciones → ✏️
(editar) → Versión: Nueva → Implementar**.

*(Editá la implementación que ya existe. Si creás una nueva cambia la URL y
hay que tocar el `BACKEND_URL` del index.html.)*

### 5. Probalo

En el panel, Asistente → *"pasame la póliza de (alguien)"* → copiá el link del
PDF y abrilo en una ventana de incógnito. Tiene que abrir sin pedir cuenta.

---

## Qué queda expuesto y qué no

| | Lo ve el cliente |
|---|---|
| La póliza que le mandaste | **Sí** |
| La carpeta "Polizas Dashboard" | No |
| Las pólizas de otros clientes | No |
| El resto de tu Google Drive | No |

El archivo queda **abierto por link**: cualquiera que tenga ese link puede
verlo, aunque no sea el cliente. Para un PDF que mandás al WhatsApp del
titular es lo normal, pero conviene saberlo.

Se abren los archivos que el asistente te **muestra**, no sólo el que mandás.
Si buscás una póliza y al final no la mandás, igual quedó abierta por link.
Para cerrar una: en Drive, clic derecho sobre el archivo → **Compartir** →
Acceso general → **Restringido**.
