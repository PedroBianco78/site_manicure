/**
 * Servidor da agenda (Cloudflare Worker).
 *
 * Rotas:
 *   GET  /api/availability?date=yyyy-MM-dd  → intervalos ocupados do dia (sem detalhes dos eventos)
 *   POST /api/request                       → cria um PEDIDO provisório na agenda da Andréa
 *   GET  /api/decision?e=…&a=accept|decline&s=…  → link assinado para a Andréa aceitar/recusar
 *   GET  /api/status?e=…&s=…                  → situação do pedido para a cliente (link assinado)
 *
 * Todo o resto do site é servido pelos arquivos estáticos (pasta dist).
 * Se os segredos do Google não estiverem configurados, as rotas respondem
 * { configured: false } e o site volta ao fluxo só com WhatsApp.
 */
import { DAYS_OFF, HOURS, SERVICES, SITE, TIME_ZONE, UTC_OFFSET, lastBookableDate } from "../src/data/catalog";
import { formatBRL, formatDuration } from "../src/lib/format";
import { type CalendarEvent, deleteEvent, freeBusy, type GoogleEnv, getEvent, insertEvent, patchEvent } from "./google";

interface Env extends GoogleEnv {
  ASSETS: Fetcher;
  /** Segredo para assinar os links de aceitar/recusar. */
  LINK_SECRET: string;
  /** Opcional: segredo do Cloudflare Turnstile. Sem ele, não há verificação anti-robô. */
  TURNSTILE_SECRET?: string;
}

const OFFSET_MIN = -180; // UTC-3 (Brasil sem horário de verão)

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const isConfigured = (env: Env) => !!(env.GOOGLE_CLIENT_EMAIL && env.GOOGLE_PRIVATE_KEY && env.CALENDAR_ID && env.LINK_SECRET);

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const pad = (n: number) => String(n).padStart(2, "0");
const minToTime = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

/** Data/hora atual no fuso da Andréa. */
function nowLocal() {
  const d = new Date(Date.now() + OFFSET_MIN * 60_000);
  return { date: d.toISOString().slice(0, 10), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
const weekdayOf = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();

/** Converte um instante RFC 3339 em minutos do dia local (pode ser <0 ou >1440 se for outro dia). */
function localMinutes(iso: string, date: string) {
  const t = Date.parse(iso) + OFFSET_MIN * 60_000;
  const dayStart = Date.parse(`${date}T00:00:00Z`);
  return Math.round((t - dayStart) / 60_000);
}

async function busyForDay(env: Env, date: string) {
  const busy = await freeBusy(env, `${date}T00:00:00${UTC_OFFSET}`, `${date}T23:59:59${UTC_OFFSET}`);
  return busy
    .map((b) => ({ start: Math.max(0, localMinutes(b.start, date)), end: Math.min(1440, localMinutes(b.end, date)) }))
    .filter((b) => b.end > b.start);
}

/* ------------------------------------------------------------ links assinados */

async function sign(env: Env, text: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.LINK_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text)));
  let s = "";
  for (const b of sig) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function verify(env: Env, text: string, signature: string) {
  const expected = await sign(env, text);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

/* ------------------------------------------------------------ anti-robô */

async function turnstileOk(env: Env, token: unknown, ip: string | null) {
  if (!env.TURNSTILE_SECRET) return true;
  if (typeof token !== "string" || !token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, ...(ip ? { remoteip: ip } : {}) }),
  });
  const data = (await res.json()) as { success: boolean };
  return data.success;
}

/* ------------------------------------------------------------ rotas */

async function availability(url: URL, env: Env) {
  if (!isConfigured(env)) return json({ configured: false }, 503);
  const date = url.searchParams.get("date") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: "data inválida" }, 400);
  const busy = await busyForDay(env, date);
  return json({ configured: true, busy });
}

interface RequestBody {
  name?: unknown;
  phone?: unknown;
  notes?: unknown;
  serviceIds?: unknown;
  date?: unknown;
  time?: unknown;
  turnstileToken?: unknown;
}

async function createRequest(req: Request, env: Env) {
  if (!isConfigured(env)) return json({ configured: false }, 503);
  let body: RequestBody;
  try {
    body = (await req.json()) as RequestBody;
  } catch {
    return json({ error: "Pedido inválido." }, 400);
  }

  if (!(await turnstileOk(env, body.turnstileToken, req.headers.get("cf-connecting-ip")))) {
    return json({ error: "Não foi possível confirmar que você não é um robô. Recarregue a página e tente de novo." }, 403);
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phoneDigits = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 400) : "";
  const date = typeof body.date === "string" ? body.date : "";
  const time = typeof body.time === "string" ? body.time : "";
  const ids = Array.isArray(body.serviceIds) ? [...new Set(body.serviceIds.filter((x): x is string => typeof x === "string"))] : [];

  if (name.length < 2 || name.length > 80) return json({ error: "Informe seu nome." }, 400);
  if (phoneDigits.length < 10 || phoneDigits.length > 13) return json({ error: "Informe um WhatsApp válido com DDD." }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return json({ error: "Data ou horário inválido." }, 400);
  const services = SERVICES.filter((s) => ids.includes(s.id) && !s.byArrangement);
  if (!services.length || services.length !== ids.length || ids.length > 10) return json({ error: "Escolha serviços válidos." }, 400);

  // duração: o máximo de cada serviço (reserva o tempo suficiente)
  const duration = services.reduce((a, s) => a + s.durationMin, 0);
  const durationMin = services.reduce((a, s) => a + (s.durationFromMin ?? s.durationMin), 0);
  const price = services.reduce((a, s) => a + s.priceCents, 0);
  const priceFrom = services.some((s) => s.priceFrom);

  // regras de funcionamento
  const now = nowLocal();
  const start = toMin(time);
  const end = start + duration;
  const hours = HOURS.find((h) => h.weekday === weekdayOf(date));
  if (date < now.date || (date === now.date && start < now.minutes + 60)) return json({ error: "Escolha um horário futuro." }, 400);
  if (date > lastBookableDate()) {
    return json({ error: "A agenda dessa semana ainda não foi liberada. Os horários da próxima semana abrem no sábado, às 19h." }, 400);
  }
  if (!hours?.open || DAYS_OFF.some((d) => d.date === date)) return json({ error: "O salão não abre nesse dia." }, 400);
  if (start < toMin(hours.start) || end > toMin(hours.end)) return json({ error: "Esse horário não cabe no expediente." }, 400);
  if (hours.breakStart && hours.breakEnd && start < toMin(hours.breakEnd) && toMin(hours.breakStart) < end) {
    return json({ error: "Esse horário cai na pausa." }, 400);
  }

  // confere de novo na agenda (outra pessoa pode ter pedido o mesmo horário)
  const busy = await busyForDay(env, date);
  if (busy.some((b) => start < b.end && b.start < end)) {
    return json({ error: "Esse horário acabou de ser ocupado. Escolha outro, por favor.", taken: true }, 409);
  }

  const names = services.map((s) => s.name).join(", ");
  const durLabel = durationMin < duration ? `${formatDuration(durationMin)} a ${formatDuration(duration)}` : formatDuration(duration);
  const waNumber = phoneDigits.length <= 11 ? `55${phoneDigits}` : phoneDigits;
  const waClient = `https://wa.me/${waNumber}`;

  const event = await insertEvent(env, {
    summary: `⏳ PEDIDO — ${name} — ${names}`,
    colorId: "5", // amarelo: pendente
    transparency: "opaque",
    start: { dateTime: `${date}T${time}:00${UTC_OFFSET}`, timeZone: TIME_ZONE },
    end: { dateTime: `${date}T${minToTime(end)}:00${UTC_OFFSET}`, timeZone: TIME_ZONE },
    description: "(montando links…)",
    extendedProperties: { private: { siteStatus: "pending", source: "site", clientName: name, clientPhone: waNumber, services: names } },
  });

  // links de aceitar/recusar (assinados com o id do evento)
  const origin = new URL(req.url).origin;
  const link = async (a: "accept" | "decline") => `${origin}/api/decision?e=${encodeURIComponent(event.id)}&a=${a}&s=${await sign(env, `${event.id}.${a}`)}`;
  const description = [
    "Pedido feito pelo site.",
    "",
    `Cliente: ${name}`,
    `WhatsApp: ${waClient}`,
    `Serviços: ${names}`,
    `Duração estimada: ${durLabel}`,
    `Valor estimado: ${priceFrom ? "a partir de " : ""}${formatBRL(price)}`,
    ...(notes ? [`Observações: ${notes}`] : []),
    "",
    `✅ ACEITAR: ${await link("accept")}`,
    "",
    `❌ RECUSAR: ${await link("decline")}`,
  ].join("\n");
  await patchEvent(env, event.id, { description });

  // link para a cliente acompanhar o pedido (assinado, só abre este pedido)
  const track = `/pedido?e=${encodeURIComponent(event.id)}&s=${await sign(env, `${event.id}.track`)}`;
  return json({ ok: true, track });
}

/* ------------------------------------------------------------ mensagens para a cliente */

const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

/** Data e hora locais de um evento: { date: "2026-12-10", time: "14:00", label: "quinta, 10/12, às 14:00" }. */
function whenOf(event: CalendarEvent) {
  const iso = event.start?.dateTime;
  if (!iso) return null;
  const local = new Date(Date.parse(iso) + OFFSET_MIN * 60_000);
  const date = local.toISOString().slice(0, 10);
  const time = `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`;
  const endIso = event.end?.dateTime;
  const endLocal = endIso ? new Date(Date.parse(endIso) + OFFSET_MIN * 60_000) : null;
  const end = endLocal ? `${pad(endLocal.getUTCHours())}:${pad(endLocal.getUTCMinutes())}` : undefined;
  const label = `${WEEKDAYS[local.getUTCDay()]}, ${pad(local.getUTCDate())}/${pad(local.getUTCMonth() + 1)}, às ${time.replace(":00", "h")}`;
  return { date, time, end, label };
}

/** WhatsApp da cliente: guardado no evento ou, nos pedidos antigos, lido da descrição. */
function clientPhoneOf(event: CalendarEvent) {
  const saved = event.extendedProperties?.private?.clientPhone;
  if (saved) return saved;
  return event.description?.match(/wa\.me\/(\d{10,15})/)?.[1] ?? "";
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

function confirmText(client: string, services: string, when: string) {
  return [
    `Olá, ${firstName(client)}! Aqui é a Andréa 💕`,
    ``,
    `Seu horário está *confirmado*:`,
    `*${services}*`,
    `📅 ${when.charAt(0).toUpperCase()}${when.slice(1)}`,
    `📍 ${SITE.address}`,
    ``,
    `Se precisar remarcar, é só me avisar por aqui. Até lá!`,
  ].join("\n");
}

function declineText(client: string, services: string, when: string, origin: string) {
  return [
    `Olá, ${firstName(client)}! Aqui é a Andréa 💕`,
    ``,
    `Infelizmente não vou conseguir atender ${when ? `${/^(sábado|domingo)/.test(when) ? "no" : "na"} ${when}` : "no horário que você pediu"} (${services}).`,
    `Podemos combinar outro horário? Me diga o melhor dia para você, ou escolha um novo horário pelo site: ${origin}/agendar`,
  ].join("\n");
}

/* ------------------------------------------------------------ página de resposta (aceitar/recusar) */

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function page(title: string, message: string, ok = true, action?: { href: string; label: string }) {
  const color = ok ? "#5F3A46" : "#B0566B";
  const button = action
    ? `<a class="btn" href="${esc(action.href)}" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>${esc(action.label)}</a>
<p class="hint">Abre o WhatsApp da cliente com a mensagem pronta — é só tocar em enviar.</p>`
    : "";
  return new Response(
    `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — ${SITE.name}</title><link rel="icon" href="/favicon.png">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FFF8F7;font-family:system-ui,sans-serif;color:#4A3338}
.card{max-width:440px;margin:24px;padding:40px 30px;background:#fff;text-align:center;border:1px solid #DCAB9D;
clip-path:polygon(22px 0,calc(100% - 22px) 0,100% 22px,100% calc(100% - 22px),calc(100% - 22px) 100%,22px 100%,0 calc(100% - 22px),0 22px)}
.logo{width:72px;height:72px;border-radius:50%;box-shadow:0 0 0 1px #DCAB9D,0 0 0 4px #fff,0 0 0 5px #DCAB9D33}
h1{font-family:"Bodoni Moda",Georgia,serif;font-weight:400;color:${color};margin:18px 0 12px;font-size:1.7rem}
p{line-height:1.6;color:#7a6266;margin:0}
.btn{margin-top:26px;display:inline-flex;align-items:center;gap:10px;padding:16px 26px;background:#5F3A46;color:#FFF8F7;text-decoration:none;
font-weight:600;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;
clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px),0 9px)}
.btn:hover{background:#B0566B}.hint{margin-top:12px;font-size:.8rem}</style></head>
<body><div class="card"><img class="logo" src="/favicon.png" alt=""><h1>${esc(title)}</h1><p>${esc(message)}</p>${button}</div></body></html>`,
    { status: ok ? 200 : 400, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

async function decision(url: URL, env: Env) {
  if (!isConfigured(env)) return page("Agenda não configurada", "A conexão com o Google Agenda ainda não foi configurada.", false);
  const id = url.searchParams.get("e") ?? "";
  const action = url.searchParams.get("a");
  const sig = url.searchParams.get("s") ?? "";
  if (!id || (action !== "accept" && action !== "decline") || !(await verify(env, `${id}.${action}`, sig))) {
    return page("Link inválido", "Este link não é válido ou foi alterado.", false);
  }

  let event: CalendarEvent;
  try {
    event = await getEvent(env, id);
  } catch {
    return page("Pedido não encontrado", "Este pedido já foi recusado ou removido da agenda.", false);
  }
  if (event.status === "cancelled") return page("Pedido não encontrado", "Este pedido já foi recusado ou removido da agenda.", false);

  const client = event.extendedProperties?.private?.clientName ?? "Cliente";
  const services = event.extendedProperties?.private?.services ?? "";
  const phone = clientPhoneOf(event);
  const when = whenOf(event)?.label ?? "";
  const wa = (text: string) => (phone ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}` : "");
  const notify = (text: string, label: string) => (phone ? { href: wa(text), label } : undefined);

  const status = event.extendedProperties?.private?.siteStatus;
  if (status !== "pending") {
    if (status === "confirmed") {
      return page("Horário já confirmado", `O horário de ${client} já estava confirmado.`, true, notify(confirmText(client, services, when), `Avisar ${firstName(client)} no WhatsApp`));
    }
    return page("Pedido já respondido", "Este pedido já foi respondido.");
  }

  if (action === "accept") {
    await patchEvent(env, id, {
      summary: `✅ ${client} — ${services}`,
      colorId: "10", // verde: confirmado
      extendedProperties: { private: { siteStatus: "confirmed" } },
    });
    return page(
      "Horário confirmado ✅",
      `O horário de ${client} (${when}) foi confirmado na sua agenda. Agora avise a cliente:`,
      true,
      notify(confirmText(client, services, when), `Avisar ${firstName(client)} no WhatsApp`),
    );
  }
  await deleteEvent(env, id);
  return page(
    "Pedido recusado",
    `O pedido de ${client} foi removido da agenda e o horário ficou livre de novo. Que tal sugerir outro horário?`,
    true,
    notify(declineText(client, services, when, url.origin), "Sugerir outro horário"),
  );
}

/* ------------------------------------------------------------ acompanhamento do pedido (cliente) */

async function requestStatus(url: URL, env: Env) {
  if (!isConfigured(env)) return json({ configured: false }, 503);
  const id = url.searchParams.get("e") ?? "";
  const sig = url.searchParams.get("s") ?? "";
  if (!id || !(await verify(env, `${id}.track`, sig))) return json({ error: "Link inválido." }, 403);

  let event: CalendarEvent | null = null;
  try {
    event = await getEvent(env, id);
  } catch (err) {
    // 404/410 = o evento foi apagado (pedido recusado)
    if (!/: (404|410) /.test(String(err))) throw err;
  }
  if (!event || event.status === "cancelled") return json({ status: "declined" });

  const p = event.extendedProperties?.private ?? {};
  const when = whenOf(event);
  return json({
    status: p.siteStatus === "confirmed" ? "confirmed" : "pending",
    name: firstName(p.clientName ?? ""),
    services: p.services ?? "",
    date: when?.date,
    time: when?.time,
    end: when?.end,
  });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    try {
      if (url.pathname === "/api/availability" && req.method === "GET") return await availability(url, env);
      if (url.pathname === "/api/request" && req.method === "POST") return await createRequest(req, env);
      if (url.pathname === "/api/decision" && req.method === "GET") return await decision(url, env);
      if (url.pathname === "/api/status" && req.method === "GET") return await requestStatus(url, env);
      if (url.pathname.startsWith("/api/")) return json({ error: "não encontrado" }, 404);
    } catch (err) {
      console.error(err);
      if (url.pathname === "/api/decision") return page("Algo deu errado", "Não foi possível falar com o Google Agenda agora. Tente de novo em instantes.", false);
      return json({ error: "Não foi possível falar com a agenda agora. Tente de novo em instantes." }, 502);
    }
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;
