const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Formata centavos como moeda brasileira: 18000 → "R$ 180,00". */
export function formatBRL(cents: number) {
  return brl.format(cents / 100).replace(/ /g, " ");
}

/** 45 → "45 min", 60 → "1h", 90 → "1h30". */
export function formatDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

/** "Beatriz Lima" → "BL". */
export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

/** Duração exibida de um serviço: "1h" ou, se variar, "3h a 4h". */
export function formatServiceDuration(s: { durationMin: number; durationFromMin?: number; byArrangement?: boolean }) {
  if (s.byArrangement) return "Horário a combinar";
  return s.durationFromMin && s.durationFromMin < s.durationMin
    ? `${formatDuration(s.durationFromMin)} a ${formatDuration(s.durationMin)}`
    : formatDuration(s.durationMin);
}
