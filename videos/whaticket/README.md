# API de WhatsApp para desarrolladores con Whaticket

Envía un WhatsApp desde tu propio código con la API REST de Whaticket: creas un token, lo pruebas en la documentación, haces los envíos con cURL y después los llevas a un script de Node.

La API también gestiona chats y contactos, mueve chats en el Kanban y consulta informes. Esta guía cubre el envío y la respuesta de mensajes. Incluye los comandos, los archivos completos y el resultado que debes comprobar en cada etapa, así que puedes seguirla sin ver el video.

| Etapa | Qué haces | Qué compruebas |
|---|---|---|
| [1. Crear el token](#etapa-1-crear-el-token) | Un token con solo los permisos necesarios | Tienes la clave guardada en una variable de entorno |
| [2. Probar en la documentación](#etapa-2-probar-en-la-documentación) | `GET /me` desde la documentación y desde cURL | La clave funciona |
| [3. Copiar los IDs](#etapa-3-copiar-los-ids) | `GET /connections` y las demás rutas de IDs | Tienes el `connectionId` |
| [4. Primer envío con cURL](#etapa-4-primer-envío-con-curl) | `POST /messages` | El mensaje llega al teléfono de prueba |
| [5. Variantes del envío](#etapa-5-variantes-del-envío) | Varios contactos, una imagen, chat asignado a un departamento | `messages scheduled` en cada envío |
| [6. Script de Node](#etapa-6-el-mismo-envío-desde-un-script-de-node) | Un solo archivo, `send.mjs`, con la clave en `.env` | `200 {"message":"messages scheduled"}` |
| [7. Enviar o responder](#etapa-7-enviar-o-responder) | `POST /tickets/{ticketId}/messages` | La respuesta llega sin consumir créditos |
| [8. Proyecto de Node](#etapa-8-un-proyecto-de-node-con-envío-y-respuesta) | Los mismos envíos desde código, con la clave en `.env` | `npm run me`, `send` y `reply` |

## Qué necesitas

- Una cuenta de Whaticket con una conexión **WhatsApp QR Code** activa. No hace falta configurar la API de Meta: [cómo conectar WhatsApp QR Code](https://help.whaticket.com/es/articles/20867-como-conectar-whatsapp-qr-code-a-whaticket).
- Un segundo teléfono para recibir los mensajes de prueba.
- `curl` y Node.js 20.6 o superior.

Los comandos están escritos para Bash o Zsh (macOS, Linux o WSL). Ejecútalos en la misma terminal, porque cada etapa reutiliza las variables que guardaste con `export`. Para usar los archivos incluidos, clona el repositorio y entra a esta carpeta:

```bash
git clone https://github.com/gilbertsahumada/youtube-tutorials.git
cd youtube-tutorials/videos/whaticket
```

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
2. Elige un perfil con solo los permisos que necesitas. Se editan en **Equipo > Perfiles y permisos**:

   | Para | Permiso |
   | --- | --- |
   | Listar conexiones | Ver conexiones (`connections:view`) |
   | Enviar mensajes | **Crear** e **Iniciar** en **Campañas** (`campaigns:create` y `campaigns:start`) |
   | Subir una imagen o un archivo | **Crear** en **Campañas** (`campaigns:create`) |
   | Listar departamentos y usuarios | `queues:view` y `users:view` |
   | Responder chats | Ver chats |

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

Resultado esperado:

```json
{"connections":[{"id":"ID_DE_LA_CONEXION","name":"WhatsApp Connection","status":"CONNECTED","channel":"WHATSAPP"}]}
```

Si responde `{"error":"ERR_INSUFFICIENT_PERMISSION","data":{}}`, al perfil del token le falta el permiso de conexiones. Agrégalo en **Equipo > Perfiles y permisos** y repite el comando: no hace falta crear otro token.

Guarda el `id` de la conexión y tus números de prueba en variables, para no copiarlos en cada comando:

```bash
export CONN="ID_DE_LA_CONEXION"
export N1="5491199999999"
export N2="5491188888888"
```

Los números van solo con dígitos, con código de país y sin `+`. `N2` se usa en la etapa 5; si no quieres escribirle a otra persona, repite el tuyo.

## Etapa 4: primer envío con cURL

Usa las variables de la etapa 3. En `'$CONN'` y `'$N1'`, las comillas simples cierran el texto del JSON para que la terminal ponga el valor de la variable.

```bash
curl -X POST https://api.whaticket.com/api/v1/messages \
  -H "Authorization: Bearer $WHATICKET_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"connectionId":"'$CONN'","messages":[{"number":"'$N1'","name":"Prueba 1","body":"Hola, este mensaje sale desde la API."}]}'
```

Resultado esperado:

```json
{"message":"messages scheduled"}
```

`scheduled` significa que el envío quedó programado, no que ya se entregó. Cada mensaje puede tardar hasta 120 segundos y el envío aparece en **Campañas**, donde puedes ver su estado.

Si responde `ERR_INSUFFICIENT_PERMISSION`, activa **Crear** e **Iniciar** en **Campañas** en el perfil del token y repite el envío. La documentación de cada ruta indica los permisos que pide.

## Etapa 5: variantes del envío

Todas usan el mismo `POST /messages`.

### 5.1 El mismo texto a varios contactos

`globalBody` va en la raíz y en `messages` quedan solo `number` y `name`:

```bash
curl -X POST https://api.whaticket.com/api/v1/messages \
  -H "Authorization: Bearer $WHATICKET_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"connectionId":"'$CONN'","globalBody":"Hola, este mensaje les llega a los dos.","messages":[{"number":"'$N1'","name":"Prueba 1"},{"number":"'$N2'","name":"Prueba 2"}]}'
```

`globalVariables` rellena `{{1}}`, `{{2}}`.

### 5.2 Una imagen

Descarga una imagen de ejemplo y súbela con `POST /medias`, en el campo `media`:

```bash
curl -L -o foto.jpg https://picsum.photos/600

curl -X POST https://api.whaticket.com/api/v1/medias \
  -H "Authorization: Bearer $WHATICKET_TOKEN" \
  -F "media=@foto.jpg"
```

La respuesta trae, entre otros campos:

```json
{"mediaId":"ID_DEL_ARCHIVO","mediaType":"image","originalFilename":"foto.jpg","mediaKey":"ID_DE_LA_EMPRESA/foto_abc123.jpg"}
```

Copia el valor de **`mediaKey`**, no el de `mediaId`: es el campo que pide el envío. También viene un `tempUrl` con un enlace firmado al archivo; no lo publiques.

```bash
export MEDIA="pega-aqui-el-mediaKey"
```

Comprueba con `echo $MEDIA` que quedó tu valor y envía:

```bash
curl -X POST https://api.whaticket.com/api/v1/messages \
  -H "Authorization: Bearer $WHATICKET_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"connectionId":"'$CONN'","messages":[{"number":"'$N1'","name":"Prueba 1","body":"Te mando una imagen.","mediaKey":"'$MEDIA'","mediaType":"image"}]}'
```

`messages scheduled` no confirma que el `mediaKey` sea correcto: comprueba que la imagen llegó al teléfono. Para otros archivos, cambia `mediaType` a `audio`, `video` o `document`.

### 5.3 Abrir el chat en un departamento y con un agente

Lista los departamentos y los usuarios:

```bash
curl https://api.whaticket.com/api/v1/queues \
  -H "Authorization: Bearer $WHATICKET_TOKEN"

curl https://api.whaticket.com/api/v1/users \
  -H "Authorization: Bearer $WHATICKET_TOKEN"
```

Guarda el `id` de cada uno:

```bash
export QUEUE="ID_DEL_DEPARTAMENTO"
export AGENT="ID_DEL_USUARIO"
```

`ticketData` asigna estado, departamento y agente. `contactData` crea o actualiza el contacto en el mismo envío:

```bash
curl -X POST https://api.whaticket.com/api/v1/messages \
  -H "Authorization: Bearer $WHATICKET_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"connectionId":"'$CONN'","messages":[{"number":"'$N2'","name":"Prueba 2","body":"Hola, un asesor te escribe en un momento.","ticketData":{"status":"open","queueId":"'$QUEUE'","userId":"'$AGENT'","force":true},"contactData":{"email":"prueba2@ejemplo.com","force":true}}]}'
```

Resultado esperado: `{"message":"messages scheduled"}` y, cuando sale el mensaje, el chat abierto en ese departamento y asignado a ese agente. Con `kanbanColumnId` dentro de `ticketData` también eliges la etapa del Kanban.

`status` acepta `pending`, `open` o `closed` (por defecto `closed`). En un chat que ya existe, `ticketData` se aplica solo con `"force": true`.

## Etapa 6: el mismo envío desde un script de Node

[`send.mjs`](send.mjs) hace el envío de la etapa 4 con `fetch`, sin instalar dependencias:

```javascript
const payload = {
  connectionId: process.env.CONN,
  messages: [{ number: process.env.N1, name: "Prueba 1", body: "Hola, este mensaje sale desde Node." }],
};

console.log(JSON.stringify(payload));

const res = await fetch("https://api.whaticket.com/api/v1/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.WHATICKET_TOKEN}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(payload),
});

console.log(res.status, await res.text());
```

Copia la plantilla y completa `.env` con tu clave, el ID de la conexión y tu número de prueba:

```bash
cp .env.example .env
```

| Variable | Qué es |
| --- | --- |
| `WHATICKET_TOKEN` | La clave del token de la etapa 1 |
| `CONN` | El ID de la conexión de la etapa 3 |
| `N1` | El número de prueba |

`.env` está en `.gitignore`: no lo subas a un repositorio. Ejecuta:

```bash
node --env-file=.env send.mjs
```

Resultado esperado: el cuerpo enviado y `200 {"message":"messages scheduled"}`. El script imprime el número de destino; si grabas o compartes la pantalla, tápalo. Las variables que ya exportaste en la terminal tienen prioridad sobre las de `.env`.

## Etapa 7: enviar o responder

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

## Etapa 8: un proyecto de Node con envío y respuesta

Construimos un proyecto pequeño, sin dependencias, que separa el cliente de la API y suma la respuesta a un chat. La clave vive en `.env` y nunca en el código. Necesitas Node.js 20.6 o superior, que ya trae `fetch` y la opción `--env-file`:

```bash
node --version
```

Si prefieres ejecutar la versión terminada que viene en el repositorio, sigue el [README de la demo](demo/README.md): contiene los mismos archivos que construimos aquí.

### 8.1 Crear el proyecto

En una carpeta nueva, fuera del repositorio:

```bash
mkdir whaticket-demo
cd whaticket-demo
mkdir src
```

Crea `package.json`:

```json
{
  "name": "whaticket-api-demo",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=20.6.0"
  },
  "scripts": {
    "me": "node --env-file=.env src/me.js",
    "ids": "node --env-file=.env src/ids.js",
    "send": "node --env-file=.env src/send.js",
    "reply": "node --env-file=.env src/reply.js",
    "check": "node --check src/client.js && node --check src/me.js && node --check src/ids.js && node --check src/send.js && node --check src/reply.js"
  }
}
```

`--env-file=.env` carga las variables de `.env` antes de ejecutar cada script.

### 8.2 Configurar la clave sin publicarla

Crea `.gitignore`, para que `.env` nunca llegue a un repositorio:

```text
.env
.env.*
!.env.example
node_modules/
```

Crea `.env.example` como plantilla:

```bash
# Clave del token: Integraciones > Tokens > Nuevo token. Solo se muestra una vez.
WHATICKET_TOKEN=
# ID de la conexión WhatsApp QR Code: Conexiones > Editar, o npm run ids.
WHATICKET_CONNECTION_ID=
# Número de prueba: solo dígitos, con código de país y sin "+".
TEST_NUMBER=5491199999999
```

Cópiala y completa `.env` con tu clave, el `connectionId` de la etapa 3 y tu número de prueba:

```bash
cp .env.example .env
```

### 8.3 El cliente de la API

Crea `src/client.js`. Arma cada solicitud con la URL base y el encabezado `Authorization`, convierte la respuesta en JSON cuando puede y lanza un error con el código HTTP cuando la API responde con error:

```javascript
// Cliente mínimo para la API REST de Whaticket.
// Lee la clave desde la variable de entorno WHATICKET_TOKEN (nunca la escribas en el código).

export const BASE_URL = process.env.WHATICKET_BASE_URL || "https://api.whaticket.com/api/v1";

export function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Falta la variable ${name}. Cópiala en .env (mira .env.example).`);
    process.exit(1);
  }
  return value;
}

export async function api(method, path, body) {
  const token = requireEnv("WHATICKET_TOKEN");
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = text;
  try {
    data = JSON.parse(text);
  } catch {
    // Algunas rutas responden texto plano.
  }

  if (!res.ok) {
    const error = new Error(`${method} ${path} respondió ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return { status: res.status, data };
}

export function print(value) {
  console.log(typeof value === "string" ? value : JSON.stringify(value, null, 2));
}

export function fail(error) {
  console.error(error.message);
  if (error.data !== undefined) print(error.data);
  process.exit(1);
}

// Solo dígitos, con código de país y sin "+": 5491199999999
export function cleanNumber(raw) {
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length < 8) {
    console.error(`El número "${raw}" no parece válido. Usa el código de país, por ejemplo 5491199999999.`);
    process.exit(1);
  }
  return digits;
}
```

`cleanNumber` deja solo los dígitos: `+54 9 11 9999-9999` se envía como `5491199999999`.

### 8.4 Comprobar el token

Crea `src/me.js`:

```javascript
// Paso 1: comprueba que la clave funciona.
// GET /me devuelve el nombre del token, la empresa, el usuario y los permisos.
import { api, print, fail } from "./client.js";

try {
  const { data } = await api("GET", "/me");
  print(data);
} catch (error) {
  fail(error);
}
```

Ejecuta:

```bash
npm run me
```

Resultado esperado: el mismo JSON que devolvió `GET /me` en la etapa 2. Si ves `Falta la variable WHATICKET_TOKEN`, revisa que `.env` exista y que ejecutas el comando desde la carpeta del proyecto.

### 8.5 Listar los IDs

Crea `src/ids.js`. Recorre las cuatro rutas de la etapa 3 y, si el token no tiene el permiso de alguna, lo informa y sigue con la siguiente:

```javascript
// Paso 2: lista los IDs que vas a usar al enviar.
// Cada ruta pide su propio permiso; si el token no lo tiene, se informa y se sigue con la siguiente.
import { api, print } from "./client.js";

const routes = [
  { path: "/connections", key: "connections", label: "Conexiones (connectionId)" },
  { path: "/queues", key: "queues", label: "Departamentos (queueId)" },
  { path: "/users", key: "users", label: "Usuarios (userId)" },
  { path: "/kanbans", key: "kanbans", label: "Kanbans (kanbanColumnId en columns[].id)" },
];

for (const route of routes) {
  console.log(`\n== ${route.label} ==`);
  try {
    const { data } = await api("GET", route.path);
    const list = data?.[route.key] ?? data;
    if (!Array.isArray(list)) {
      print(list);
      continue;
    }
    if (list.length === 0) {
      console.log("(vacío)");
      continue;
    }
    for (const item of list) {
      const extra = item.channel ? ` · ${item.channel}${item.status ? ` · ${item.status}` : ""}` : "";
      console.log(`${item.id}  ${item.name}${extra}`);
      for (const column of item.columns ?? []) {
        console.log(`    etapa ${column.id}  ${column.name}`);
      }
    }
  } catch (error) {
    console.log(`No disponible: ${error.message}. Revisa los permisos del perfil del token.`);
  }
}
```

Ejecuta:

```bash
npm run ids
```

Resultado esperado: una línea por conexión, departamento, usuario y tablero, con su ID; debajo de cada tablero, sus etapas. Copia el ID de tu conexión WhatsApp en `WHATICKET_CONNECTION_ID` si todavía no lo hiciste.

### 8.6 Enviar el mensaje

Crea `src/send.js`. Es el mismo `POST /messages` de la etapa 4:

```javascript
// Paso 3: primer envío con POST /messages.
// Uso: npm run send -- <numero> "<nombre>" "<mensaje>"
// Sin argumentos usa TEST_NUMBER de .env.
// En una conexión QR Code este envío consume créditos de campaña.
import { api, print, fail, requireEnv, cleanNumber } from "./client.js";

const [rawNumber = process.env.TEST_NUMBER, name = "Contacto de prueba", body = "Hola, este mensaje sale desde mi backend con la API de Whaticket."] =
  process.argv.slice(2);

if (!rawNumber) {
  console.error('Indica un número: npm run send -- 5491199999999 "María López" "Hola, María"');
  process.exit(1);
}

const payload = {
  connectionId: requireEnv("WHATICKET_CONNECTION_ID"),
  messages: [{ number: cleanNumber(rawNumber), name, body }],
};

console.log("Enviando:");
print(payload);

try {
  const { status, data } = await api("POST", "/messages", payload);
  console.log(`\nRespuesta ${status}:`);
  print(data);
  console.log("\nEl mensaje puede tardar hasta 120 segundos. Sigue el envío en Campañas.");
} catch (error) {
  fail(error);
}
```

Ejecuta:

```bash
npm run send -- 5491199999999 "María López" "Hola, María. Recibimos tu pedido."
```

Resultado esperado: el cuerpo enviado y `Respuesta 200`. El mensaje llega al teléfono de prueba en hasta 120 segundos y el envío aparece en **Campañas**. Sin argumentos, `npm run send` usa `TEST_NUMBER` y un texto de ejemplo.

### 8.7 Responder un chat existente

Crea `src/reply.js`. Hace las dos llamadas de la etapa 7: busca el chat por número y lo responde:

```javascript
// Paso 4: responder un chat que ya existe, sin consumir créditos.
// Uso: npm run reply -- <numero> "<mensaje>"
// 1. Busca el chat con GET /tickets?searchParam=<numero>.
// 2. Responde con POST /tickets/{ticketId}/messages.
// El contacto debe haber escrito en los últimos 7 días; si no, la API responde ERR_REPLY_WINDOW_CLOSED.
import { api, print, fail, cleanNumber } from "./client.js";

const [rawNumber = process.env.TEST_NUMBER, body = "Gracias por escribir. Te respondo desde mi backend."] = process.argv.slice(2);

if (!rawNumber) {
  console.error('Indica un número: npm run reply -- 5491199999999 "Gracias por escribir"');
  process.exit(1);
}

const number = cleanNumber(rawNumber);

try {
  const { data } = await api("GET", `/tickets?searchParam=${encodeURIComponent(number)}`);
  const tickets = (data?.tickets ?? []).filter((ticket) => !ticket.isGroup);

  if (tickets.length === 0) {
    console.error(`No hay un chat con el número ${number}. Pídele que escriba primero, o usa npm run send.`);
    process.exit(1);
  }

  // La lista viene ordenada por actualización: el primero es el chat más reciente.
  const ticket = tickets[0];
  console.log(`Chat encontrado: ${ticket.id} (${ticket.contact?.name ?? number}, ${ticket.status})`);

  const { status, data: sent } = await api("POST", `/tickets/${ticket.id}/messages`, { body });
  console.log(`\nRespuesta ${status}:`);
  print(sent);
} catch (error) {
  if (error.data?.error === "ERR_REPLY_WINDOW_CLOSED" || JSON.stringify(error.data ?? "").includes("ERR_REPLY_WINDOW_CLOSED")) {
    console.error("El contacto no escribió en los últimos 7 días: no se puede responder. Usa npm run send.");
    process.exit(1);
  }
  fail(error);
}
```

Pídele al teléfono de prueba que escriba un mensaje a tu WhatsApp y ejecuta:

```bash
npm run reply -- 5491199999999 "Gracias por escribir."
```

Resultado esperado: `Chat encontrado: …` y el mensaje creado. Esta ruta no consume créditos. Si el contacto no escribió en los últimos 7 días, el script lo indica y sugiere `npm run send`.

Al terminar, el proyecto queda así:

```text
whaticket-demo/
├── .env            # tu clave: no se sube
├── .env.example
├── .gitignore
├── package.json
└── src/
    ├── client.js
    ├── ids.js
    ├── me.js
    ├── reply.js
    └── send.js
```

## Lo que la API no hace

- No avisa a otros sistemas cuando pasa algo en Whaticket. Para eso están los **Flujos** con la acción **Enviar webhook**: [cómo crear un flujo para enviar mensajes a otro sistema](https://help.whaticket.com/es/articles/c%C3%B3mo-crear-un-flujo-para-enviar-mensajes-a-otro-sistema).
- Lo que no aparece en la definición OpenAPI no está disponible por API.

## Problemas frecuentes

- **401:** la clave es incorrecta o el token fue eliminado.
- **403 o `ERR_INSUFFICIENT_PERMISSION`:** el perfil del token no tiene el permiso de esa ruta. Agrégalo en **Equipo > Perfiles y permisos**.
- **La imagen no llega:** revisa que `MEDIA` tenga el `mediaKey` de la respuesta, no el `mediaId` ni el texto de ejemplo.
- **El mensaje no llega enseguida:** puede tardar hasta 120 segundos. Revisa el estado en **Campañas** y que la conexión QR siga conectada.
- **`ERR_REPLY_WINDOW_CLOSED`:** el contacto no escribió en los últimos 7 días. Usa `POST /messages`.
- **El número no se encuentra:** escríbelo solo con dígitos y con código de país.

## Validación

Los comandos de las etapas 2 a 6 se ejecutaron en Bash y Zsh, y `send.mjs` con Node, contra una API simulada en local: se comprobaron las rutas, el JSON que arma cada variable y la subida del archivo. No se comprobó con esa simulación la entrega real de los mensajes.

Los archivos de la etapa 8 son los mismos de [`demo/`](demo/README.md). Los cinco archivos de `src/` pasan `node --check` y los cuatro scripts se probaron con Node 22 contra una API simulada en local: cuerpo enviado, limpieza del número, rutas sin permiso, ventana de 7 días cerrada, chat inexistente y clave inválida.

Los envíos reales requieren tu cuenta de Whaticket y una conexión WhatsApp QR Code; los resultados esperados de cada etapa describen lo que debes ver.

## Documentación oficial

- [API de Whaticket: guía completa para integrar tus sistemas](https://help.whaticket.com/es/articles/api-de-whaticket-guia-completa)
- [Cómo integrar Whaticket con n8n, Make y Zapier](https://help.whaticket.com/es/articles/como-integrar-whaticket-con-n8n-make-y-zapier)
- [Cómo conectar WhatsApp QR Code a Whaticket](https://help.whaticket.com/es/articles/20867-como-conectar-whatsapp-qr-code-a-whaticket)
- [Definición OpenAPI pública](https://api.whaticket.com/api/v1/openapi.json)
