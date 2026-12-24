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
