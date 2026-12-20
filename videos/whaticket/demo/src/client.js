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
