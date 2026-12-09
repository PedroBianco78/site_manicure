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

export type RequestResult = { ok: true; track?: string } | { ok: false; error: string; taken?: boolean };

export async function sendBookingRequest(body: BookingRequest): Promise<RequestResult> {
  try {
    const res = await fetch("/api/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; taken?: boolean; track?: string };
    if (res.ok && data.ok) return { ok: true, track: data.track };
    return { ok: false, error: data.error ?? "Não foi possível enviar agora. Tente de novo.", taken: data.taken };
  } catch {
    return { ok: false, error: "Sem conexão com a agenda. Verifique a internet e tente de novo." };
  }
}

export type RequestStatus =
  | { status: "pending" | "confirmed"; name: string; services: string; date?: string; time?: string; end?: string }
  | { status: "declined" }
  | { status: "invalid" }
  | { status: "error" };

/** Situação de um pedido feito pelo site (link de acompanhamento da cliente). */
export async function fetchRequestStatus(e: string, s: string): Promise<RequestStatus> {
  try {
    const res = await fetch(`/api/status?e=${encodeURIComponent(e)}&s=${encodeURIComponent(s)}`, { headers: { accept: "application/json" } });
    if (res.status === 403) return { status: "invalid" };
    if (!res.ok) return { status: "error" };
    return (await res.json()) as RequestStatus;
  } catch {
    return { status: "error" };
  }
}
