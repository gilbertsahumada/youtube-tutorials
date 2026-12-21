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
