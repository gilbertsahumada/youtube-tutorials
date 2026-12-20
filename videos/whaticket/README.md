# API de WhatsApp para desarrolladores con Whaticket

Envía un WhatsApp desde tu propio código con la API REST de Whaticket: creas un token, lo pruebas en la documentación, haces el primer envío con cURL y después lo llevas a un proyecto de Node.

La API también gestiona chats y contactos, mueve chats en el Kanban y consulta informes. Esta guía cubre el envío y la respuesta de mensajes.

## Qué necesitas

- Una cuenta de Whaticket con una conexión **WhatsApp QR Code** activa. No hace falta configurar la API de Meta: [cómo conectar WhatsApp QR Code](https://help.whaticket.com/es/articles/20867-como-conectar-whatsapp-qr-code-a-whaticket).
- Un segundo teléfono para recibir los mensajes de prueba.
- `curl` y Node.js 20.6 o superior.

## Base y autenticación

| Dato | Valor |
| --- | --- |
| URL base | `https://api.whaticket.com/api/v1` |
| Autenticación | `Authorization: Bearer <clave del token>` |
| Formato | JSON (`Content-Type: application/json`) |
| Límite | 600 solicitudes por minuto en la mayoría de las rutas |
| Definición pública | [`/openapi.json`](https://api.whaticket.com/api/v1/openapi.json), sin token |

## Etapa 1: crear el token

1. En Whaticket, entra a **Integraciones > Tokens > Nuevo token**.
2. Elige un perfil con solo los permisos que necesitas. Para enviar mensajes: **Crear** e **Iniciar** en **Campañas**. Para responder chats: ver chats.
3. Copia la clave. No vuelve a aparecer.
4. Guárdala en una variable de entorno de tu terminal, sin escribirla en ningún archivo que vayas a compartir:

```bash
export WHATICKET_TOKEN="pega-aqui-la-clave"
```

## Etapa 2: probar en la documentación

1. Abre la pestaña **Documentación** de Whaticket.
2. Haz clic en **Authorize** y pega la clave.
3. Ejecuta `GET /me`. Si la clave funciona, responde con el nombre del token, la empresa, el usuario y los permisos.

Lo mismo desde la terminal:

```bash
curl https://api.whaticket.com/api/v1/me \
  -H "Authorization: Bearer $WHATICKET_TOKEN"
```

## Etapa 3: copiar los IDs

Para enviar necesitas el `connectionId`. Los demás IDs sirven para abrir el chat ya organizado (etapa 5).

| ID | En la app | Por API | Permiso |
| --- | --- | --- | --- |
| `connectionId` | **Conexiones > Editar** | `GET /connections` | `connections:view` |
| `queueId` | Departamentos | `GET /queues` | `queues:view` |
| `userId` | Usuarios | `GET /users` | `users:view` |
| `kanbanColumnId` | Kanban | `GET /kanbans` (`columns[].id`) | `kanbans:viewAll` |

```bash
curl https://api.whaticket.com/api/v1/connections \
  -H "Authorization: Bearer $WHATICKET_TOKEN"
```

## Etapa 4: primer envío con cURL

Reemplaza `ID_DE_LA_CONEXION` y el número. `number` va solo con dígitos, con código de país y sin `+`.

```bash
curl -X POST https://api.whaticket.com/api/v1/messages \
  -H "Authorization: Bearer $WHATICKET_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"connectionId":"ID_DE_LA_CONEXION","messages":[{"number":"5491199999999","name":"María López","body":"Hola, María. Recibimos tu pedido."}]}'
```

Resultado esperado: una respuesta 200 y el mensaje en el teléfono de prueba. Cada mensaje puede tardar hasta 120 segundos, y el envío aparece en **Campañas**.

## Etapa 5: variantes del envío

Todas usan el mismo `POST /messages`.

**El mismo texto a varios contactos:** `globalBody` en la raíz y en `messages` solo `number` y `name`. `globalVariables` rellena `{{1}}`, `{{2}}`.

```json
{
  "connectionId": "ID_DE_LA_CONEXION",
  "globalBody": "Hola, tu pedido ya salió.",
  "messages": [
    { "number": "5491199999999", "name": "María López" },
    { "number": "5491188888888", "name": "Juan Pérez" }
  ]
}
```

**Archivos:** sube el archivo con `POST /medias` como `multipart/form-data`, en el campo `media`. La respuesta trae un `mediaKey`, que se envía con `mediaType` (`image`, `audio`, `video` o `document`).

```bash
curl -X POST https://api.whaticket.com/api/v1/medias \
  -H "Authorization: Bearer $WHATICKET_TOKEN" \
  -F "media=@factura.pdf"
```

**Abrir el chat ya organizado y actualizar el contacto:** `ticketData` asigna estado, agente, departamento y etapa del Kanban. `contactData` crea o actualiza el contacto en el mismo envío.

```json
{
  "connectionId": "ID_DE_LA_CONEXION",
  "messages": [{
    "number": "5491199999999",
    "name": "María López",
    "body": "Hola, María. Un asesor te escribe en un momento.",
    "ticketData": { "status": "open", "userId": "ID_AGENTE", "queueId": "ID_DEPARTAMENTO", "kanbanColumnId": "ID_ETAPA" },
    "contactData": { "email": "maria@ejemplo.com", "force": true }
  }]
}
```

`status` acepta `pending`, `open` o `closed` (por defecto `closed`). En un chat que ya existe, `ticketData` se aplica solo con `"force": true`.

## Etapa 6: enviar o responder

| | `POST /messages` | `POST /tickets/{ticketId}/messages` |
| --- | --- | --- |
| Para qué | Escribir a alguien que no escribió, o a muchos | Responder un chat que ya existe |
| Créditos | En QR consume créditos de campaña | No consume |
| Ventana | No aplica | El contacto debe haber escrito en los últimos 7 días; si no, `ERR_REPLY_WINDOW_CLOSED` |
| Cuerpo | `connectionId` + `messages[]` | `body` (opcional: `mediaKey`, `isNote`, `sendAt`, `quotedMsgId`) |
| Permisos | Crear e Iniciar en Campañas | Ver chats |

El `ticketId` se obtiene buscando por número:

```bash
curl "https://api.whaticket.com/api/v1/tickets?searchParam=5491199999999" \
  -H "Authorization: Bearer $WHATICKET_TOKEN"

curl -X POST https://api.whaticket.com/api/v1/tickets/ID_DEL_CHAT/messages \
  -H "Authorization: Bearer $WHATICKET_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"body":"Gracias por escribir."}'
```

## Etapa 7: el mismo envío desde Node

La [demo en Node](demo/README.md) hace lo mismo desde un proyecto, con la clave en `.env`:

```bash
cd videos/whaticket/demo
npm ci
cp .env.example .env   # completa WHATICKET_TOKEN y WHATICKET_CONNECTION_ID
npm run me
npm run ids
npm run send -- 5491199999999 "María López" "Hola, María. Recibimos tu pedido."
npm run reply -- 5491199999999 "Gracias por escribir."
```

El núcleo de [`demo/src/send.js`](demo/src/send.js) es una sola llamada a `fetch` con el mismo cuerpo del cURL.

## Lo que la API no hace

- No avisa a otros sistemas cuando pasa algo en Whaticket. Para eso están los **Flujos** con la acción **Enviar webhook**: [cómo crear un flujo para enviar mensajes a otro sistema](https://help.whaticket.com/es/articles/c%C3%B3mo-crear-un-flujo-para-enviar-mensajes-a-otro-sistema).
- Lo que no aparece en la definición OpenAPI no está disponible por API.

## Problemas frecuentes

- **401:** la clave es incorrecta o el token fue eliminado.
- **403:** el perfil del token no tiene el permiso de esa ruta.
- **El mensaje no llega enseguida:** puede tardar hasta 120 segundos. Revisa el estado en **Campañas** y que la conexión QR siga conectada.
- **`ERR_REPLY_WINDOW_CLOSED`:** el contacto no escribió en los últimos 7 días. Usa `POST /messages`.
- **El número no se encuentra:** escríbelo solo con dígitos y con código de país.

## Documentación oficial

- [API de Whaticket: guía completa para integrar tus sistemas](https://help.whaticket.com/es/articles/api-de-whaticket-guia-completa)
- [Cómo integrar Whaticket con n8n, Make y Zapier](https://help.whaticket.com/es/articles/como-integrar-whaticket-con-n8n-make-y-zapier)
- [Cómo conectar WhatsApp QR Code a Whaticket](https://help.whaticket.com/es/articles/20867-como-conectar-whatsapp-qr-code-a-whaticket)
- [Definición OpenAPI pública](https://api.whaticket.com/api/v1/openapi.json)
