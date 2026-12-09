/** Os dois "mundos" de atendimento da Andréa. */
export type World = "unhas" | "cabelo";

export interface Category {
  id: string;
  world: World;
  name: string;
  tagline: string;
  /** Ícone usado nos cartões ilustrados. */
  icon: "hand" | "footprints" | "gem" | "scissors" | "palette" | "droplets" | "sparkles" | "wind";
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  priceCents: number;
  /** Duração máxima, usada para reservar a agenda. */
  durationMin: number;
  /** Duração mínima, quando o tempo varia (ex.: 2h a 2h30). */
  durationFromMin?: number;
  /** Preço "a partir de". */
  priceFrom?: boolean;
  /** Sem horário fixo (ex.: pacote): não entra na agenda, é combinado pelo WhatsApp. */
  byArrangement?: boolean;
  image?: string;
}

/** weekday: 0 = domingo … 6 = sábado. Horários "HH:mm". */
export interface BusinessHours {
  weekday: number;
  open: boolean;
  start: string;
  end: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface DayOff {
  /** yyyy-MM-dd */
  date: string;
  reason: string;
}

/** Usado só pela regra de horários (a agenda não é pública: a lista fica vazia). */
export interface Appointment {
  id: string;
  serviceIds: string[];
  /** yyyy-MM-ddTHH:mm */
  start: string;
  durationMin: number;
  status: "confirmado" | "pendente" | "concluido" | "cancelado";
}
