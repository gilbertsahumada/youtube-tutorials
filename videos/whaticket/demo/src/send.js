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
