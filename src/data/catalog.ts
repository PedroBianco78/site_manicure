import type { BusinessHours, Category, DayOff, Service, World } from "../lib/booking/types";

/**
 * CATÁLOGO — textos, contatos, serviços e horários (sem imagens).
 * É lido pelo site E pelo servidor da agenda (worker/), então fica sem imports de imagem.
 * Itens marcados com "PROVISÓRIO" devem ser trocados pelo conteúdo real.
 */

/** Mostra a faixa "Prévia — conteúdo provisório" no topo. Desligue quando tudo for real. */
export const PREVIEW = false;

export const SITE = {
  name: "Andréa Bianco",
  fullName: "Andréa Passos Bianco",
  role: "Manicure & Cabeleireira",
  city: "Osasco — SP",
  address: "Rua Vicente Leporace, 91 — Osasco, SP",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=Rua%20Vicente%20Leporace%2C%2091%2C%20Osasco%20-%20SP",
  phone: "(11) 98403-0763",
  phoneHref: "tel:+5511984030763",
  /** Número do WhatsApp com DDI + DDD, só dígitos. */
  whatsappNumber: "5511984030763",
  email: "andrea_bianco@outlook.com",
  instagram: "@dea_bianco",
  instagramHref: "https://www.instagram.com/dea_bianco/",
  /** Link para avaliar no Google (g.page/r/…/review). Deixe "" para esconder o botão. */
  googleReviewHref: "",
  /** ID do widget Trustindex (avaliações do Google). Deixe "" para esconder a seção. */
  trustindexWidgetId: "",
  /** Chave pública do Cloudflare Turnstile (anti-robô do agendamento). "" = sem verificação. */
  turnstileSiteKey: "",
};

export const whatsappHref = SITE.whatsappNumber ? `https://wa.me/${SITE.whatsappNumber}` : "";

export const WORLDS: { id: World; label: string; headline: string; description: string }[] = [
  {
    id: "unhas",
    label: "Unhas",
    headline: "Mãos e pés impecáveis",
    description: "Cutilagem caprichada, esmaltação tradicional ou em gel, spa dos pés e pacotes mensais.",
  },
  {
    id: "cabelo",
    label: "Cabelo",
    headline: "Fios com vida e movimento",
    description: "Cortes, escovas, cor e tratamentos pensados para o seu estilo e a sua rotina.",
  },
];

/** Categorias (confirmadas com a Andréa). */
export const CATEGORIES: Category[] = [
  { id: "maos", world: "unhas", name: "Mãos", tagline: "Manicure com acabamento impecável", icon: "hand" },
  { id: "pes", world: "unhas", name: "Pés", tagline: "Pedicure e spa para pés leves e bonitos", icon: "footprints" },
  { id: "gel", world: "unhas", name: "Esmaltação em gel", tagline: "Brilho que dura semanas, com remoção cuidadosa", icon: "gem" },
  { id: "combos", world: "unhas", name: "Pé e mão", tagline: "Combos e pacote mensal para estar sempre impecável", icon: "sparkles" },
  { id: "cortes", world: "cabelo", name: "Cortes e escovas", tagline: "Formato e movimento que valorizam você", icon: "scissors" },
  { id: "cor", world: "cabelo", name: "Cor", tagline: "Coloração e mechas com brilho e personalidade", icon: "palette" },
  { id: "tratamentos", world: "cabelo", name: "Tratamentos", tagline: "Hidratação, reconstrução, botox e progressiva", icon: "droplets" },
];

/**
 * Serviços: preços e durações confirmados com a Andréa.
 * priceFrom = "a partir de" (cabelo varia com comprimento e volume).
 */
export const SERVICES: Service[] = [
  { id: "manicure", categoryId: "maos", name: "Mão", description: "Cutilagem, lixamento e esmaltação tradicional.", priceCents: 4000, durationMin: 60 },
  { id: "pedicure", categoryId: "pes", name: "Pedicure", description: "Cutilagem, lixamento e esmaltação dos pés.", priceCents: 4000, durationMin: 60 },
  { id: "spa-pes", categoryId: "pes", name: "Spa dos pés", description: "Escalda-pés, esfoliação, hidratação e pedicure.", priceCents: 6000, durationMin: 75 },
  { id: "esmalte-gel", categoryId: "gel", name: "Esmaltação em gel", description: "Brilho intenso e duração de até três semanas.", priceCents: 7000, durationMin: 90 },
  { id: "remocao-gel-cutilagem", categoryId: "gel", name: "Remoção do gel + cutilagem", description: "Remoção cuidadosa da esmaltação em gel, com cutilagem.", priceCents: 5000, durationMin: 60 },
  { id: "remocao-gel", categoryId: "gel", name: "Somente remoção do gel", description: "Remoção da esmaltação em gel, sem cutilagem.", priceCents: 2500, durationMin: 30 },
  { id: "pe-mao", categoryId: "combos", name: "Pé e mão", description: "Manicure e pedicure no mesmo atendimento.", priceCents: 7000, durationMin: 120 },
  { id: "pe-mao-gel", categoryId: "combos", name: "Pé e mão com esmaltação em gel", description: "Pedicure e manicure com esmaltação em gel.", priceCents: 12500, durationMin: 180 },
  { id: "pacote-mensal", categoryId: "combos", name: "Pacote mensal pé e mão", description: "4 mãos e 2 pés no mês, nos dias e horários que você preferir — combine direto com a Andréa.", priceCents: 20500, durationMin: 0, byArrangement: true },
  { id: "corte", categoryId: "cortes", name: "Corte + finalização (escova)", description: "Corte pensado para o seu rosto, textura e rotina, com escova.", priceCents: 9000, durationMin: 75, priceFrom: true },
  { id: "escova", categoryId: "cortes", name: "Escova", description: "Escova modelada com volume e movimento.", priceCents: 4000, durationMin: 40, priceFrom: true },
  { id: "coloracao-raiz", categoryId: "cor", name: "Coloração (raiz)", description: "Retoque da cor na raiz, com brilho uniforme.", priceCents: 11000, durationMin: 90, priceFrom: true },
  { id: "coloracao", categoryId: "cor", name: "Coloração (cabelo completo)", description: "Cor do comprimento às pontas, com brilho duradouro.", priceCents: 17000, durationMin: 120, priceFrom: true },
  { id: "mechas", categoryId: "cor", name: "Mechas", description: "Iluminação com tons personalizados.", priceCents: 50000, durationMin: 480, priceFrom: true },
  { id: "hidratacao", categoryId: "tratamentos", name: "Hidratação", description: "Máscara nutritiva e finalização.", priceCents: 7000, durationMin: 60, priceFrom: true },
  { id: "reconstrucao", categoryId: "tratamentos", name: "Reconstrução", description: "Reposição de massa para fios danificados.", priceCents: 13000, durationMin: 75, priceFrom: true },
  { id: "botox", categoryId: "tratamentos", name: "Botox capilar", description: "Redução de volume e frizz, com fios macios e alinhados.", priceCents: 12000, durationMin: 120, priceFrom: true },
  { id: "progressiva", categoryId: "tratamentos", name: "Progressiva", description: "Alisamento com fios lisos, leves e brilhantes.", priceCents: 18000, durationMin: 150, priceFrom: true },
];


/** Códigos de posts do Instagram (instagram.com/p/<CÓDIGO>/). Vazio = seção escondida. */
export const INSTAGRAM_POSTS: string[] = [];



/** Horário de funcionamento: terça a sábado, 8h às 20h (confirmado). */
export const HOURS: BusinessHours[] = [
  { weekday: 0, open: false, start: "08:00", end: "20:00" },
  { weekday: 1, open: false, start: "08:00", end: "20:00" },
  { weekday: 2, open: true, start: "08:00", end: "20:00" },
  { weekday: 3, open: true, start: "08:00", end: "20:00" },
  { weekday: 4, open: true, start: "08:00", end: "20:00" },
  { weekday: 5, open: true, start: "08:00", end: "20:00" },
  { weekday: 6, open: true, start: "08:00", end: "20:00" },
];

export const DAYS_OFF: DayOff[] = [
  { date: "2026-12-25", reason: "Natal" },
  { date: "2027-01-01", reason: "Ano-novo" },
];

export const WEEKDAY_LABELS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

/** Etapas da seção "Como funciona" — PROVISÓRIO, confirmar com a Andréa. */
export const STEPS = [
  { title: "Você escolhe", description: "Selecione os serviços, o dia e o horário de preferência aqui no site." },
  { title: "Confirmamos", description: "Seu pedido chega no WhatsApp da Andréa, que confirma a disponibilidade." },
  { title: "Seu momento", description: "Atendimento sem pressa, com produtos de qualidade e todo o capricho." },
  { title: "Volte sempre", description: "Dicas de cuidado para o resultado durar muito mais." },
];

export const ABOUT = {
  title: "Cuidado que começa nas mãos e vai até os fios",
  paragraphs: [
    "São 30 anos cuidando de unhas e 10 anos dedicados aos cabelos. Andréa Bianco une as duas experiências para que você saia completa: unhas impecáveis e cabelo do jeito que você gosta.",
    "Cada atendimento é feito com calma, atenção aos detalhes e produtos de qualidade, para que o resultado combine com você e dure.",
  ],
  highlights: ["30 anos de unhas", "10 anos de cabelo", "Atendimento personalizado"],
};

/** Fuso horário da Andréa (Brasil sem horário de verão: UTC-3 fixo). */
export const TIME_ZONE = "America/Sao_Paulo";
export const UTC_OFFSET = "-03:00";

/**
 * Agenda aberta só para a semana atual (domingo a sábado).
 * A semana seguinte é liberada no sábado a partir deste horário (horário de Brasília).
 */
export const NEXT_WEEK_OPENS = { weekday: 6, hour: 19 };

/** Último dia que pode ser agendado agora, no formato "yyyy-MM-dd". */
export function lastBookableDate(nowMs: number = Date.now()) {
  const local = new Date(nowMs - 3 * 60 * 60_000); // UTC-3
  const weekday = local.getUTCDay();
  let days = 6 - weekday; // até o sábado desta semana
  if (weekday === NEXT_WEEK_OPENS.weekday && local.getUTCHours() >= NEXT_WEEK_OPENS.hour) days += 7;
  return new Date(local.getTime() + days * 86_400_000).toISOString().slice(0, 10);
}
