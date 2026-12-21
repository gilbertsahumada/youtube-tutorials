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
