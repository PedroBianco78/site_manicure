import { format } from "date-fns";
import type { Appointment, BusinessHours, DayOff, Service } from "./types";

/** "09:30" → 570 */
export function timeToMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** 570 → "09:30" */
export function minToTime(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function sumServices(services: Pick<Service, "durationMin" | "priceCents">[]) {
  return services.reduce(
    (acc, s) => ({ durationMin: acc.durationMin + s.durationMin, priceCents: acc.priceCents + s.priceCents }),
    { durationMin: 0, priceCents: 0 },
  );
}

export function hoursForDate(date: Date, hours: BusinessHours[]) {
  return hours.find((h) => h.weekday === date.getDay());
}

export function isDayOff(date: Date, daysOff: DayOff[]) {
  const key = format(date, "yyyy-MM-dd");
  return daysOff.some((d) => d.date === key);
}

export function isOpenDay(date: Date, hours: BusinessHours[], daysOff: DayOff[]) {
  return !!hoursForDate(date, hours)?.open && !isDayOff(date, daysOff);
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && bStart < aEnd;
}

/** Horários livres em um dia para um atendimento de `durationMin` minutos. */
export function getAvailableSlots(args: {
  date: Date;
  durationMin: number;
  hours: BusinessHours[];
  daysOff: DayOff[];
  appointments: Appointment[];
  now: Date;
  stepMin?: number;
}) {
  const { date, durationMin, hours, daysOff, appointments, now } = args;
  const step = args.stepMin ?? 30;
  if (durationMin <= 0) return [];
  const h = hoursForDate(date, hours);
  if (!h || !h.open || isDayOff(date, daysOff)) return [];

  const dayKey = format(date, "yyyy-MM-dd");
  const todayKey = format(now, "yyyy-MM-dd");
  if (dayKey < todayKey) return [];

  const open = timeToMin(h.start);
  const close = timeToMin(h.end);
  const pause = h.breakStart && h.breakEnd ? [timeToMin(h.breakStart), timeToMin(h.breakEnd)] : null;
  const busy = appointments
    .filter((a) => a.status !== "cancelado" && a.start.slice(0, 10) === dayKey)
    .map((a) => {
      const s = timeToMin(a.start.slice(11, 16));
      return [s, s + a.durationMin] as const;
    });
  // Hoje: só a partir de 1h depois de agora.
  const earliest = dayKey === todayKey ? now.getHours() * 60 + now.getMinutes() + 60 : 0;

  const slots: string[] = [];
  for (let t = open; t + durationMin <= close; t += step) {
    const end = t + durationMin;
    if (t < earliest) continue;
    if (pause && overlaps(t, end, pause[0], pause[1])) continue;
    if (busy.some(([s, e]) => overlaps(t, end, s, e))) continue;
    slots.push(minToTime(t));
  }
  return slots;
}

export function endTime(start: string, durationMin: number) {
  return minToTime(timeToMin(start.slice(11, 16)) + durationMin);
}

/** Retorna mensagem de erro do horário de um dia, ou null se válido. */
export function validateHours(h: BusinessHours): string | null {
  if (!h.open) return null;
  const s = timeToMin(h.start);
  const e = timeToMin(h.end);
  if (e <= s) return "O fechamento precisa ser depois da abertura.";
  const hasBS = !!h.breakStart;
  const hasBE = !!h.breakEnd;
  if (hasBS !== hasBE) return "Informe o início e o fim da pausa.";
  if (hasBS && hasBE) {
    const bs = timeToMin(h.breakStart!);
    const be = timeToMin(h.breakEnd!);
    if (be <= bs) return "A pausa precisa terminar depois de começar.";
    if (bs <= s || be >= e) return "A pausa precisa ficar dentro do horário de funcionamento.";
  }
  return null;
}

/** Agendamentos futuros que ficariam fora de um novo horário de funcionamento. */
export function findConflicts(appointments: Appointment[], hours: BusinessHours[], daysOff: DayOff[], now: Date) {
  const nowKey = format(now, "yyyy-MM-dd'T'HH:mm");
  return appointments.filter((a) => {
    if (a.status === "cancelado" || a.status === "concluido" || a.start < nowKey) return false;
    const day = new Date(`${a.start.slice(0, 10)}T12:00`);
    const h = hoursForDate(day, hours);
    if (!h || !h.open || isDayOff(day, daysOff)) return true;
    const s = timeToMin(a.start.slice(11, 16));
    const e = s + a.durationMin;
    return (
      s < timeToMin(h.start) ||
      e > timeToMin(h.end) ||
      (!!h.breakStart && !!h.breakEnd && overlaps(s, e, timeToMin(h.breakStart), timeToMin(h.breakEnd)))
    );
  });
}
