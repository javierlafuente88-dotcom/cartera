# Que el cliente pueda abrir la póliza que le mandás por WhatsApp

> **TERMINADO el 9/12/2026.** Anda y está probado de punta a punta.
> Lo de abajo queda como registro de cómo funciona y dónde está el código.

## El problema que había

El botón de WhatsApp le mandaba al cliente un link de Google Drive, pero el
archivo estaba **privado**. Del otro lado Google le mostraba "Necesitás
acceso". Comprobado abriendo el link sin sesión: devolvía error 401.

*(El botón de **Enviar por email** nunca tuvo este problema: ese manda el PDF
adjunto, no un link.)*

## Cómo funciona ahora

La póliza se abre por link **en el momento en que apretás el botón de
WhatsApp**, no cuando la buscás. Así, de una búsqueda que te devuelve tres
archivos, se abre sólo el que mandás.

- **En el panel** (`index.html`): el botón de WhatsApp lleva `class="ia-wa"` y
  el id del archivo. Al apretarlo, `_abrirParaElCliente()` le pide al backend
  `action:'driveShare'` con ese id. No frena la apertura de WhatsApp: el
  pedido viaja en paralelo y tarda un segundo. Si falla, avisa en amarillo
  debajo del botón, para que no mandes un link que no abre.
- **En el backend** (`DashboardBackend.gs`): la acción `driveShare` recibe el
  `fileId` y hace `setSharing(ANYONE_WITH_LINK, VIEW)` sobre ese archivo.

## Lo que se comprobó (9/12/2026)

| Prueba | Resultado |
|---|---|
| Buscar una póliza (sin enviarla) | No abre nada. La del otro cliente que apareció en la búsqueda siguió en 401 |
| Apretar enviar | `ok:true`, y el PDF pasó de 401 a **200** desde afuera, sin sesión |
| La póliza de otro cliente | Sigue en **401** |
| Carpeta "Polizas Dashboard" | Sigue **privada** |

## Qué ve el cliente y qué no

| | Lo ve |
|---|---|
| La póliza que le mandaste | **Sí** |
| La carpeta "Polizas Dashboard" | No |
| Las pólizas de otros clientes | No |
| El resto de tu Google Drive | No |

El archivo queda **abierto por link**: cualquiera que tenga ese link puede
verlo, aunque no sea el cliente. Para un PDF que mandás al WhatsApp del
titular es lo normal, pero conviene saberlo.

Para cerrar el acceso de una póliza ya mandada: en Drive, clic derecho sobre
el archivo → **Compartir** → Acceso general → **Restringido**.

## Si algún día hay que tocarlo

El código del backend está en el proyecto de Apps Script pegado a la planilla
CARTERA (Extensiones → Apps Script), archivo `DashboardBackend.gs`:

- la acción `driveShare`, arriba de todo, entre las otras acciones;
- `driveFind` NO toca permisos: sólo busca y devuelve los archivos.

Después de cualquier cambio: guardar y **Implementar → Administrar
implementaciones → ✏️ → Versión: Nueva → Implementar**. Editar la que ya
existe, no crear una nueva, porque cambia la URL.
