// Paso 1: comprueba que la clave funciona.
// GET /me devuelve el nombre del token, la empresa, el usuario y los permisos.
import { api, print, fail } from "./client.js";

try {
  const { data } = await api("GET", "/me");
  print(data);
} catch (error) {
  fail(error);
}
