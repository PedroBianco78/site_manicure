/**
 * Comunicação com o servidor da agenda (worker/index.ts).
 * Se o servidor não estiver configurado ou não responder, o site volta ao
 * fluxo só com WhatsApp (todos os horários do expediente, sem consultar a agenda).
 */

export type Availability =
  | { mode: "live"; busy: { start: number; end: number }[] }
  | { mode: "offline" };

export async function fetchAvailability(date: string): Promise<Availability> {
  try {
    const res = await fetch(`/api/availability?date=${date}`, { headers: { accept: "application/json" } });
    if (!res.ok) return { mode: "offline" };
    const data = (await res.json()) as { configured?: boolean; busy?: { start: number; end: number }[] };
    return data.configured && Array.isArray(data.busy) ? { mode: "live", busy: data.busy } : { mode: "offline" };
  } catch {
    return { mode: "offline" };
  }
}

export interface BookingRequest {
  name: string;
  phone: string;
  notes?: string;
  serviceIds: string[];
  date: string;
  time: string;
  turnstileToken?: string;
}

export type RequestResult = { ok: true } | { ok: false; error: string; taken?: boolean };

export async function sendBookingRequest(body: BookingRequest): Promise<RequestResult> {
  try {
    const res = await fetch("/api/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; taken?: boolean };
    if (res.ok && data.ok) return { ok: true };
    return { ok: false, error: data.error ?? "Não foi possível enviar agora. Tente de novo.", taken: data.taken };
  } catch {
    return { ok: false, error: "Sem conexão com a agenda. Verifique a internet e tente de novo." };
  }
}
