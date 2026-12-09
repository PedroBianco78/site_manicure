/**
 * Acesso ao Google Agenda com uma "conta de serviço" (service account).
 * A Andréa compartilha a agenda dela com o e-mail da conta de serviço
 * ("Fazer alterações nos eventos"); o servidor se autentica com a chave privada
 * dessa conta (guardada como segredo na Cloudflare, nunca no código).
 */

export interface GoogleEnv {
  GOOGLE_CLIENT_EMAIL: string;
  GOOGLE_PRIVATE_KEY: string;
  CALENDAR_ID: string;
}

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://www.googleapis.com/calendar/v3";
const SCOPE = "https://www.googleapis.com/auth/calendar";

let cached: { token: string; exp: number } | null = null;

const b64url = (bytes: ArrayBuffer | Uint8Array) => {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const b64urlText = (text: string) => b64url(new TextEncoder().encode(text));

function pemToDer(pem: string) {
  const body = pem
    .replace(/\\n/g, "\n")
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s+/g, "");
  const bin = atob(body);
  const der = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) der[i] = bin.charCodeAt(i);
  return der.buffer;
}

/** Token de acesso (JWT assinado em RS256 → troca por access_token). Fica em cache por ~55 min. */
async function accessToken(env: GoogleEnv) {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.exp > now + 60) return cached.token;

  const header = b64urlText(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64urlText(
    JSON.stringify({ iss: env.GOOGLE_CLIENT_EMAIL, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 }),
  );
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToDer(env.GOOGLE_PRIVATE_KEY),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${header}.${claim}`));
  const jwt = `${header}.${claim}.${b64url(sig)}`;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
  });
  if (!res.ok) throw new Error(`Google token: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: data.access_token, exp: now + Math.min(data.expires_in, 3300) };
  return cached.token;
}

async function gfetch<T>(env: GoogleEnv, path: string, init: RequestInit = {}): Promise<T> {
  const token = await accessToken(env);
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...(init.headers ?? {}) },
  });
  if (res.status === 204) return undefined as T;
  if (!res.ok) throw new Error(`Google Calendar ${init.method ?? "GET"} ${path}: ${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

const calPath = (env: GoogleEnv) => `/calendars/${encodeURIComponent(env.CALENDAR_ID)}`;

/** Intervalos ocupados entre timeMin e timeMax (RFC 3339). */
export async function freeBusy(env: GoogleEnv, timeMin: string, timeMax: string) {
  const data = await gfetch<{ calendars: Record<string, { busy: { start: string; end: string }[]; errors?: unknown[] }> }>(
    env,
    "/freeBusy",
    { method: "POST", body: JSON.stringify({ timeMin, timeMax, items: [{ id: env.CALENDAR_ID }] }) },
  );
  const cal = data.calendars[env.CALENDAR_ID];
  if (!cal || cal.errors?.length) throw new Error(`freeBusy: agenda inacessível (${JSON.stringify(cal?.errors ?? "sem dados")})`);
  return cal.busy;
}

export interface CalendarEvent {
  id: string;
  summary?: string;
  description?: string;
  colorId?: string;
  /** "confirmed" | "tentative" | "cancelled" (evento apagado) */
  status?: string;
  start?: { dateTime?: string };
  end?: { dateTime?: string };
  extendedProperties?: { private?: Record<string, string> };
}

export const insertEvent = (env: GoogleEnv, event: Record<string, unknown>) =>
  gfetch<CalendarEvent>(env, `${calPath(env)}/events`, { method: "POST", body: JSON.stringify(event) });

export const getEvent = (env: GoogleEnv, id: string) =>
  gfetch<CalendarEvent>(env, `${calPath(env)}/events/${encodeURIComponent(id)}`);

export const patchEvent = (env: GoogleEnv, id: string, patch: Record<string, unknown>) =>
  gfetch<CalendarEvent>(env, `${calPath(env)}/events/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(patch) });

export const deleteEvent = (env: GoogleEnv, id: string) =>
  gfetch<void>(env, `${calPath(env)}/events/${encodeURIComponent(id)}`, { method: "DELETE" });
