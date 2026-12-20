# Demo: enviar WhatsApp desde Node con la API de Whaticket

Cuatro scripts sin dependencias que llaman a la API REST de Whaticket con `fetch`. Para entender cada paso, consulta la [guía del tema](../README.md).

## Requisitos

- Node.js 20.6 o superior (usa `fetch` y `--env-file`, que vienen incluidos).
- Una cuenta de Whaticket con una conexión WhatsApp QR Code activa. No hace falta la API de Meta.
- Un token creado en **Integraciones > Tokens**. Para `npm run send`, su perfil necesita **Crear** e **Iniciar** en **Campañas**. Para `npm run reply`, ver chats.
- Un segundo teléfono como destinatario de prueba.

## Instalación

Desde `videos/whaticket/demo`:

```bash
npm ci
cp .env.example .env
```

No hay dependencias que descargar: `npm ci` solo comprueba el lockfile.

## Configuración

Completa `.env`:

| Variable | Qué es | Dónde se obtiene |
| --- | --- | --- |
| `WHATICKET_TOKEN` | Clave del token | **Integraciones > Tokens > Nuevo token**. Solo se muestra una vez |
| `WHATICKET_CONNECTION_ID` | ID de la conexión WhatsApp | **Conexiones > Editar**, o `npm run ids` |
| `TEST_NUMBER` | Número de prueba | Solo dígitos, con código de país, sin `+` |

`.env` está en `.gitignore`: no lo subas al repositorio.

## Ejecución

Desde `videos/whaticket/demo`, en este orden:

```bash
npm run me
npm run ids
npm run send -- 5491199999999 "María López" "Hola, María. Recibimos tu pedido."
npm run reply -- 5491199999999 "Gracias por escribir."
```

| Script | Llamadas | Resultado esperado |
| --- | --- | --- |
| `npm run me` | `GET /me` | JSON con el nombre del token, la empresa, el usuario y los permisos |
| `npm run ids` | `GET /connections`, `/queues`, `/users`, `/kanbans` | Una línea por elemento con su ID; las rutas sin permiso muestran "No disponible" |
| `npm run send` | `POST /messages` | El cuerpo enviado y `Respuesta 200`. El mensaje llega en hasta 120 segundos y aparece en **Campañas** |
| `npm run reply` | `GET /tickets?searchParam=…` y `POST /tickets/{ticketId}/messages` | El chat encontrado y el mensaje creado |

Sin argumentos, `send` y `reply` usan `TEST_NUMBER` y un texto de ejemplo.

`send` en una conexión QR Code consume créditos de campaña. `reply` no consume créditos, pero solo funciona si el contacto escribió en los últimos 7 días.

## Comprobar el código sin cuenta

```bash
npm run check
```

Verifica la sintaxis de los cinco archivos de `src/` sin llamar a la API.

## Problemas frecuentes

- **`Falta la variable WHATICKET_TOKEN`:** no creaste `.env` o está vacío. Ejecuta los scripts desde esta carpeta.
- **`respondió 401`:** la clave es incorrecta o el token fue eliminado. Crea uno nuevo.
- **`respondió 403`:** el perfil del token no tiene el permiso de esa ruta.
- **`ERR_REPLY_WINDOW_CLOSED`:** el contacto no escribió en los últimos 7 días. Usa `npm run send`.
- **`node: bad option: --env-file`:** tu Node.js es anterior a 20.6. Actualízalo.
