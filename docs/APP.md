# El sitio como aplicación para Mac, iPad y iPhone

El sitio ya está preparado para envolverse en una aplicación. No hay nada de esto construido todavía: aquí queda decidido cómo hacerlo.

## Qué está listo

- **Todo es estático.** HTML, CSS y módulos de JavaScript con rutas relativas, sin compilación ni servidor. Funciona dentro de un `WKWebView`.
- **Los datos pasan por un solo módulo.** `js/libro/plataforma.js` exporta `almacen`. Cada documento lleva `_t`, la hora de su última escritura, y al mezclar dos copias gana el más reciente.
- **Hay copia completa.** `exportar()` devuelve un objeto JSON con todos los documentos y las fotos, e `importar(obj)` lo mezcla con lo que haya. En la página se usan desde *Aa → Guardar una copia* y *Cargar una copia*.
- **Hay un puente con la app.** Si existe `window.webkit.messageHandlers.variedades`, la página le envía sus encargos en lugar de abrir el diálogo:

  ```js
  { accion: 'revisar', texto: '…', imagenes: [{ nombre: '…', datos: 'data:image/png;base64,…' }] }
  ```

## La envoltura

Un proyecto de Xcode con SwiftUI y un destino para macOS y otro para iPadOS y iOS.

1. La carpeta del sitio va dentro de la app y se sirve con un `WKURLSchemeHandler` propio, por ejemplo `variedades://`. Con `file://` los módulos de JavaScript y `fetch` no funcionan bien.
2. `accion: 'revisar'` abre la hoja de compartir del sistema con el texto y las imágenes. Quien estudia elige la app de Claude y usa su propia cuenta. **No hace falta una API de pago.**
3. La respuesta se copia en Claude y se pega en el taller, igual que en la página.

## Seguir estudiando en cualquier dispositivo

El trabajo se guarda en un repositorio **privado** de GitHub, distinto de este, que es público.

- Un archivo por documento, `v/<colección>/<id>.json`, con el mismo contenido que usa la página.
- Al abrir la app: leer lo que cambió desde el último commit conocido y pasarlo por `importar`.
- Al cambiar algo: esperar unos segundos y subir los documentos nuevos en un solo commit.
- Si dos dispositivos cambiaron el mismo documento, gana el `_t` mayor. Las hojas manuscritas son documentos separados, así que escribir en dos hojas distintas a la vez no produce conflictos.
- El permiso es un token de acceso limitado a ese repositorio, con lectura y escritura de contenido, guardado en el llavero (Keychain) de cada dispositivo. La página nunca lo ve.

Crear ese repositorio y ese permiso lo hace quien estudia, cuando decida construir la app.
