/**
 * Agendamentos que a cliente pode acompanhar, guardados no próprio aparelho dela (localStorage).
 * Cada item vale até o horário de término do atendimento; depois some sozinho.
 * Nada aqui é sigiloso: o link (e + s) só permite VER a situação daquele pedido.
 */
import { useEffect, useState } from "react";
import { UTC_OFFSET } from "@/data/catalog";

export interface Tracked {
  /** id do evento na agenda */
  e: string;
  /** assinatura do link de acompanhamento */
  s: string;
  services: string;
  /** yyyy-MM-dd */
  date: string;
  /** HH:mm */
  time: string;
  /** HH:mm (término) */
  end: string;
}

const KEY = "ab-agendamentos";
const EVENT = "ab-agendamentos-change";

/** Instante (ms) em que o atendimento termina, no horário de Brasília. */
export const endsAt = (t: Pick<Tracked, "date" | "end">) => Date.parse(`${t.date}T${t.end}:00${UTC_OFFSET}`);
export const startsAt = (t: Pick<Tracked, "date" | "time">) => Date.parse(`${t.date}T${t.time}:00${UTC_OFFSET}`);

function read(): Tracked[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is Tracked => !!x && typeof x.e === "string" && typeof x.s === "string") : [];
  } catch {
    return [];
  }
}

function write(list: Tracked[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* navegação anônima ou armazenamento bloqueado: segue sem guardar */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Agendamentos ainda válidos (não terminaram), do mais próximo ao mais distante. Remove os vencidos. */
export function activeTracked(now = Date.now()): Tracked[] {
  const all = read();
  const active = all.filter((t) => endsAt(t) > now).sort((a, b) => startsAt(a) - startsAt(b));
  if (active.length !== all.length) write(active);
  return active;
}

/** Guarda (ou atualiza) um agendamento para acompanhar. */
export function saveTracked(item: Tracked) {
  const list = read().filter((t) => t.e !== item.e);
  list.push(item);
  write(list);
}

/** Atualiza data/horário se a Andréa mudou o evento na agenda. */
export function updateTracked(e: string, patch: Partial<Omit<Tracked, "e" | "s">>) {
  const list = read();
  const i = list.findIndex((t) => t.e === e);
  if (i < 0) return;
  list[i] = { ...list[i], ...patch };
  write(list);
}

export function removeTracked(e: string) {
  write(read().filter((t) => t.e !== e));
}

/** Lê "/pedido?e=…&s=…" e devolve { e, s }. */
export function parseTrackPath(path: string) {
  const q = new URLSearchParams(path.split("?")[1] ?? "");
  const e = q.get("e") ?? "";
  const s = q.get("s") ?? "";
  return e && s ? { e, s } : null;
}

/** Lista reativa (atualiza ao salvar, em outra aba e a cada minuto, para sumir quando vencer). */
export function useTracked() {
  const [list, setList] = useState<Tracked[]>([]);
  useEffect(() => {
    const refresh = () => setList(activeTracked());
    refresh();
    window.addEventListener(EVENT, refresh);
    window.addEventListener("storage", refresh);
    const id = window.setInterval(refresh, 60_000);
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.clearInterval(id);
    };
  }, []);
  return list;
}
