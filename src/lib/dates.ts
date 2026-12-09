import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export { ptBR };

/** Formata uma data (Date ou string ISO local) em pt-BR. */
export function fmt(date: Date | string, pattern: string) {
  return format(typeof date === "string" ? parseISO(date) : date, pattern, { locale: ptBR });
}

/** Agora, no formato usado pelos agendamentos: "yyyy-MM-ddTHH:mm". */
export function nowISO() {
  return format(new Date(), "yyyy-MM-dd'T'HH:mm");
}
