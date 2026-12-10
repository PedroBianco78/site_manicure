import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { format, parseISO, startOfDay } from "date-fns";
import { ArrowLeft, ArrowRight, CalendarCheck, Check, Clock, LoaderCircle, MessageCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { LiveBackground } from "@/components/fx/decor";
import { Reveal } from "@/components/fx/Reveal";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { Layout } from "@/components/site/Layout";
import { Turnstile } from "@/components/site/Turnstile";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input, Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, DAYS_OFF, HOURS, SERVICES, WORLDS, lastBookableDate, whatsappHref } from "@/data/site";
import { fmt, ptBR } from "@/lib/dates";
import { type Availability, fetchAvailability, sendBookingRequest } from "@/lib/booking/api";
import { parseTrackPath, saveTracked } from "@/lib/booking/tracking";
import { getAvailableSlots, isOpenDay, minToTime, timeToMin } from "@/lib/booking/scheduling";
import type { Appointment, Service } from "@/lib/booking/types";
import { formatBRL, formatDuration, formatServiceDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/agendar")({
  head: () => ({
    meta: [
      { title: "Agendar horário — Andréa Bianco" },
      { name: "description", content: "Escolha os serviços, o dia e o horário de preferência e envie seu pedido para a Andréa pelo WhatsApp." },
    ],
  }),
  component: BookingPage,
});

const STEPS = ["Serviços", "Data", "Horário", "Enviar"];

function totals(services: Service[]) {
  return services.reduce(
    (a, s) => ({
      minMin: a.minMin + (s.durationFromMin ?? s.durationMin),
      maxMin: a.maxMin + s.durationMin,
      priceCents: a.priceCents + s.priceCents,
      priceFrom: a.priceFrom || !!s.priceFrom,
    }),
    { minMin: 0, maxMin: 0, priceCents: 0, priceFrom: false },
  );
}
const durationLabel = (min: number, max: number) =>
  !max ? "—" : min < max ? `${formatDuration(min)} a ${formatDuration(max)}` : formatDuration(max);

function buildMessage(a: { name: string; services: Service[]; date: Date; time: string; notes?: string; requested?: boolean; track?: string }) {
  const t = totals(a.services);
  const lines = [
    a.requested
      ? `Olá, Andréa! Acabei de enviar um pedido de horário pelo site (já está na sua agenda aguardando confirmação).`
      : `Olá, Andréa! Gostaria de agendar um horário.`,
    ``,
    `*Nome:* ${a.name}`,
    `*Serviço${a.services.length > 1 ? "s" : ""}:* ${a.services.map((s) => s.name).join(", ")}`,
    `*Data:* ${fmt(a.date, "EEEE, d 'de' MMMM")}`,
    `*Horário de preferência:* ${a.time}`,
    `*Duração estimada:* ${durationLabel(t.minMin, t.maxMin)}`,
    `*Valor estimado:* ${t.priceFrom ? "a partir de " : ""}${formatBRL(t.priceCents)}`,
  ];
  if (a.notes?.trim()) lines.push(`*Observações:* ${a.notes.trim()}`);
  if (a.track) lines.push(``, `Acompanhar o pedido: ${a.track}`);
  lines.push(``, a.requested ? `Fico no aguardo da confirmação!` : `Esse horário está disponível?`);
  return lines.join("\n");
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Conta pra gente seu nome").max(80),
  notes: z.string().max(400).optional(),
});
type Contact = z.infer<typeof contactSchema>;

const requestSchema = contactSchema.extend({
  phone: z
    .string()
    .trim()
    .refine((v) => {
      const d = v.replace(/\D/g, "");
      return d.length >= 10 && d.length <= 13;
    }, "Informe seu WhatsApp com DDD"),
});
type RequestContact = z.infer<typeof requestSchema>;

/** Converte os intervalos ocupados da agenda em "agendamentos" para a regra de horários. */
const busyToAppointments = (date: Date, busy: { start: number; end: number }[]): Appointment[] =>
  busy.map((b, i) => ({
    id: `busy-${i}`,
    serviceIds: [],
    start: `${format(date, "yyyy-MM-dd")}T${minToTime(b.start)}`,
    durationMin: b.end - b.start,
    status: "confirmado",
  }));

type Done = { kind: "whatsapp"; url: string } | { kind: "request"; url: string; track?: string };

function BookingPage() {
  const [step, setStep] = useState(0);
  const [ids, setIds] = useState<string[]>([]);
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState<string>();
  const [done, setDone] = useState<Done | null>(null);
  /** null = carregando a agenda do dia escolhido */
  const [avail, setAvail] = useState<Availability | null>(null);
  const [reload, setReload] = useState(0);

  const selected = useMemo(() => SERVICES.filter((s) => ids.includes(s.id)), [ids]);
  const t = totals(selected);
  const canContinue = [selected.length > 0, !!date, !!time, true][step];

  // consulta a agenda da Andréa sempre que a data muda (ou quando um horário acaba de ser ocupado)
  const dateKey = date ? format(date, "yyyy-MM-dd") : "";
  useEffect(() => {
    if (!dateKey) return;
    let alive = true;
    setAvail(null);
    fetchAvailability(dateKey).then((a) => alive && setAvail(a));
    return () => {
      alive = false;
    };
  }, [dateKey, reload]);

  const slots =
    date && avail
      ? getAvailableSlots({
          date,
          durationMin: t.maxMin,
          hours: HOURS,
          daysOff: DAYS_OFF,
          appointments: avail.mode === "live" ? busyToAppointments(date, avail.busy) : [],
          now: new Date(),
        })
      : [];

  const toggle = (id: string) => {
    setIds((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
    setTime(undefined);
  };
  const go = (s: number) => {
    setStep(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (done) return <Sent done={done} services={selected} date={date!} time={time!} />;

  return (
    <Layout>
      <section className="relative -mt-24 overflow-hidden px-4 pt-32 pb-8 md:-mt-28 md:px-6 md:pt-40 lg:px-10">
        <LiveBackground className="opacity-60" />
        <div className="relative mx-auto max-w-site">
          <Reveal variant="blur" className="text-center md:text-left">
            <p className="font-script text-4xl text-rose">seu momento</p>
            <h1 className="text-5xl text-plum md:text-6xl">Agendar horário</h1>
          </Reveal>

          {/* barra de progresso */}
          <div className="mx-auto mt-10 max-w-2xl md:mx-0">
            <div className="relative h-px overflow-visible bg-gold/30">
              <div
                className="absolute -inset-y-px left-0 bg-gradient-to-r from-rose via-gold to-plum transition-[width] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
            <ol className="mt-3 grid grid-cols-4 text-center text-xs font-semibold">
              {STEPS.map((label, i) => (
                <li key={label}>
                  <button
                    disabled={i >= step}
                    onClick={() => go(i)}
                    className={cn("transition-colors", i === step ? "text-plum" : i < step ? "text-rose hover:underline" : "text-muted/60")}
                  >
                    {i < step && <Check className="mr-1 inline size-3" />}
                    {label}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-site gap-8 px-4 pb-32 md:px-6 lg:grid-cols-[1fr_380px] lg:px-10 lg:pb-20">
        <div key={step} className="min-w-0">
          {step === 0 && <PickServices selected={ids} onToggle={toggle} />}
          {step === 1 && (
            <PickDate
              date={date}
              onSelect={(d) => {
                setDate(d);
                setTime(undefined);
              }}
            />
          )}
          {step === 2 && date && (
            <PickTime
              date={date}
              label={durationLabel(t.minMin, t.maxMin)}
              time={time}
              onSelect={setTime}
              loading={avail === null}
              live={avail?.mode === "live"}
              slots={slots}
              onChangeDate={() => go(1)}
            />
          )}
          {step === 3 && date && time && avail?.mode === "live" && (
            <RequestForm
              services={selected}
              date={date}
              time={time}
              onDone={(contact, trackPath) => {
                const track = trackPath ? `${window.location.origin}${trackPath}` : undefined;
                // guarda no aparelho para o botão fixo "Meu agendamento" (até o fim do atendimento)
                const ids = trackPath ? parseTrackPath(trackPath) : null;
                if (ids) {
                  saveTracked({
                    ...ids,
                    services: selected.map((s) => s.name).join(", "),
                    date: format(date, "yyyy-MM-dd"),
                    time,
                    end: minToTime(timeToMin(time) + t.maxMin),
                  });
                }
                const url = `${whatsappHref}?text=${encodeURIComponent(
                  buildMessage({ ...contact, services: selected, date, time, requested: true, track }),
                )}`;
                setDone({ kind: "request", url, track: trackPath });
                window.scrollTo({ top: 0 });
              }}
              onTaken={() => {
                setTime(undefined);
                setReload((n) => n + 1);
                go(2);
              }}
            />
          )}
          {step === 3 && date && time && avail?.mode !== "live" && (
            <Send
              onSend={(c) => {
                const url = `${whatsappHref}?text=${encodeURIComponent(buildMessage({ ...c, services: selected, date, time }))}`;
                window.open(url, "_blank", "noopener");
                setDone({ kind: "whatsapp", url });
                window.scrollTo({ top: 0 });
              }}
            />
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <Summary services={selected} date={date} time={time} />
            {step < 3 && (
              <div className="mt-4 flex gap-2">
                {step > 0 && (
                  <Button variant="soft" size="lg" onClick={() => go(step - 1)} aria-label="Voltar">
                    <ArrowLeft />
                  </Button>
                )}
                <Button size="lg" className="flex-1" disabled={!canContinue} onClick={() => go(step + 1)}>
                  Continuar <ArrowRight />
                </Button>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* barra fixa no celular */}
      {step < 3 && (
        <div className="deco-shadow fixed inset-x-3 bottom-3 z-40 lg:hidden">
          <div className="chamfer deco-border flex items-center justify-between gap-3 py-2 pr-2 pl-5 [--cut:14px] [--deco-fill:color-mix(in_oklab,var(--c-cream)_94%,white)]">
            <div className="min-w-0 text-xs">
              <p className="truncate font-semibold text-plum">
                {selected.length} {selected.length === 1 ? "serviço" : "serviços"} · {durationLabel(t.minMin, t.maxMin)}
              </p>
              <p className="truncate text-muted">
                {t.priceFrom && "a partir de "}
                {formatBRL(t.priceCents)}
                {date && ` · ${fmt(date, "d MMM")}`}
                {time && ` ${time}`}
              </p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              {step > 0 && (
                <Button variant="soft" size="icon" aria-label="Voltar" onClick={() => go(step - 1)}>
                  <ArrowLeft />
                </Button>
              )}
              <Button disabled={!canContinue} onClick={() => go(step + 1)}>
                Continuar
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

function PickServices({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="space-y-12">
      <Reveal variant="up">
        <p className="text-muted">Escolha um ou mais serviços — pode misturar unhas e cabelo. Todos incluem finalização.</p>
      </Reveal>
      {WORLDS.map((w) => (
        <div key={w.id}>
          <Reveal variant="blur">
            <h2 className="text-3xl text-plum">
              {w.label} <em className="text-rose">·</em> <span className="text-xl text-muted italic">{w.headline.toLowerCase()}</span>
            </h2>
          </Reveal>
          {CATEGORIES.filter((c) => c.world === w.id).map((c) => (
            <div key={c.id} className="mt-6">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-rose uppercase">
                <CategoryIcon icon={c.icon} className="size-8 shadow-none [&_svg]:size-4" /> {c.name}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {SERVICES.filter((s) => s.categoryId === c.id).map((s, i) => {
                  if (s.byArrangement) return <ArrangeCard key={s.id} s={s} delay={i * 60} />;
                  const on = selected.includes(s.id);
                  return (
                    <Reveal key={s.id} variant="up" delay={i * 60}>
                      <button
                        onClick={() => onToggle(s.id)}
                        aria-pressed={on}
                        className={cn(
                          "chamfer flex w-full items-center gap-4 p-4 text-left transition-all duration-300",
                          on
                            ? "bg-plum text-cream"
                            : "deco-border hover:-translate-y-0.5 hover:[--deco-fill:white]",
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">{s.name}</p>
                          <p className={cn("mt-0.5 text-xs", on ? "text-cream/75" : "text-muted")}>
                            {formatServiceDuration(s)} · {s.priceFrom ? "a partir de " : ""}
                            {formatBRL(s.priceCents)}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "flex size-6 shrink-0 rotate-45 items-center justify-center border transition-all duration-300",
                            on ? "border-gold bg-gold text-plum" : "border-gold/60",
                          )}
                        >
                          {on && <Check className="size-3.5 -rotate-45" />}
                        </span>
                      </button>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Serviço sem horário fixo (ex.: pacote mensal): abre o WhatsApp com a mensagem pronta. */
function ArrangeCard({ s, delay }: { s: Service; delay: number }) {
  const text = `Olá, Andréa! Tenho interesse no *${s.name}* (${formatBRL(s.priceCents)}). Podemos combinar os dias e horários?`;
  const href = whatsappHref ? `${whatsappHref}?text=${encodeURIComponent(text)}` : undefined;
  return (
    <Reveal variant="up" delay={delay}>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="chamfer deco-border flex w-full items-center gap-4 p-4 text-left transition-all duration-300 [--deco-fill:var(--c-blush)] hover:-translate-y-0.5 hover:[--deco-fill:white]"
      >
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{s.name}</p>
          <p className="mt-0.5 text-xs text-muted">
            {formatBRL(s.priceCents)} · horário a combinar pelo WhatsApp
          </p>
        </div>
        <MessageCircle className="size-5 shrink-0 text-rose" />
      </a>
    </Reveal>
  );
}

function PickDate({ date, onSelect }: { date?: Date; onSelect: (d: Date | undefined) => void }) {
  const today = startOfDay(new Date());
  const last = parseISO(lastBookableDate());
  return (
    <Reveal variant="up">
      <p className="text-muted">
        Escolha o dia de sua preferência. A agenda abre semana a semana: os horários da próxima semana são liberados no
        sábado, às 19h.
      </p>
      <div className="mt-6 inline-block chamfer chamfer-lg deco-border p-3 md:p-6">
        <Calendar
          mode="single"
          locale={ptBR}
          selected={date}
          onSelect={onSelect}
          disabled={(d) => d < today || d > last || !isOpenDay(d, HOURS, DAYS_OFF)}
          startMonth={today}
          endMonth={last}
          defaultMonth={date ?? today}
          className="bg-transparent [--cell-size:2.6rem] sm:[--cell-size:3.1rem] [&_button]:rounded-none"
        />
      </div>
    </Reveal>
  );
}

function PickTime({
  date,
  label,
  time,
  onSelect,
  slots,
  onChangeDate,
  loading,
  live,
}: {
  date: Date;
  label: string;
  time?: string;
  onSelect: (t: string) => void;
  slots: string[];
  onChangeDate: () => void;
  loading: boolean;
  live: boolean;
}) {
  const groups = [
    { label: "Manhã", list: slots.filter((s) => s < "12:00") },
    { label: "Tarde", list: slots.filter((s) => s >= "12:00") },
  ];
  return (
    <div>
      <Reveal variant="up">
        <p className="text-muted">
          <span className="inline-block font-semibold text-plum first-letter:uppercase">{fmt(date, "EEEE, d 'de' MMMM")}</span> · horários
          que comportam <span className="font-semibold text-plum">{label}</span> de atendimento.{" "}
          {live ? "Mostramos só os horários livres na agenda da Andréa." : "A Andréa confirma pelo WhatsApp."}
        </p>
        {live && (
          <p className="chamfer chamfer-sm mt-3 inline-flex items-center gap-2 bg-blush/70 px-4 py-1.5 text-xs font-semibold text-rose">
            <CalendarCheck className="size-3.5" /> Agenda atualizada agora
          </p>
        )}
      </Reveal>
      {loading ? (
        <div className="mt-8 flex flex-wrap gap-2.5" aria-busy="true" aria-label="Carregando horários">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className="chamfer chamfer-sm h-11 w-[4.6rem] animate-pulse bg-blush/70" />
          ))}
        </div>
      ) : slots.length === 0 ? (
        <Reveal variant="scale" className="mt-8 chamfer chamfer-lg deco-border p-10 [--deco-fill:var(--c-cream)] text-center">
          <Clock className="mx-auto size-6 text-rose" />
          <p className="mt-4 text-plum">Não há horários neste dia que comportem essa duração.</p>
          <Button variant="soft" className="mt-6" onClick={onChangeDate}>
            Escolher outra data
          </Button>
        </Reveal>
      ) : (
        <div className="mt-8 space-y-8">
          {groups
            .filter((g) => g.list.length)
            .map((g) => (
              <div key={g.label}>
                <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-rose uppercase">{g.label}</p>
                <div className="flex flex-wrap gap-2.5">
                  {g.list.map((s, i) => (
                    <Reveal key={s} variant="scale" delay={i * 25}>
                      <button
                        onClick={() => onSelect(s)}
                        aria-pressed={time === s}
                        className={cn(
                          "chamfer chamfer-sm h-11 px-5 text-sm font-semibold transition-all duration-300",
                          time === s
                            ? "scale-105 bg-plum text-cream"
                            : "deco-border text-plum hover:-translate-y-0.5 hover:[--deco-fill:white]",
                        )}
                      >
                        {s}
                      </button>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function Send({ onSend }: { onSend: (c: Contact) => void }) {
  const form = useForm<Contact>({ resolver: zodResolver(contactSchema) });
  const errors = form.formState.errors;

  if (!whatsappHref) {
    return (
      <Reveal variant="scale" className="chamfer chamfer-lg deco-border p-10 [--deco-fill:var(--c-cream)] text-center">
        <p className="text-plum">O WhatsApp da Andréa ainda não foi configurado no site.</p>
      </Reveal>
    );
  }

  return (
    <Reveal variant="up" className="max-w-xl">
      <p className="text-muted">
        Ao enviar, abrimos o WhatsApp da Andréa com uma mensagem pronta com os serviços, o dia e o horário escolhidos. Ela responde
        confirmando a disponibilidade.
      </p>
      <form onSubmit={form.handleSubmit(onSend)} className="mt-8 space-y-5 chamfer chamfer-lg deco-border p-6 md:p-8" noValidate>
        <div className="space-y-2">
          <Label htmlFor="b-name" className="text-xs font-semibold tracking-[0.12em] text-rose uppercase">
            Seu nome
          </Label>
          <Input id="b-name" autoComplete="name" aria-invalid={!!errors.name} className="h-12 rounded-none border-0 border-b border-gold/60 bg-white/70 shadow-none focus-visible:border-plum focus-visible:ring-0" {...form.register("name")} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="b-notes" className="text-xs font-semibold tracking-[0.12em] text-rose uppercase">
            Observações (opcional)
          </Label>
          <Textarea
            id="b-notes"
            rows={3}
            className="rounded-none border-0 border-b border-gold/60 bg-white/70 shadow-none focus-visible:border-plum focus-visible:ring-0"
            placeholder="Ex.: formato de unha, cor desejada, comprimento do cabelo…"
            {...form.register("notes")}
          />
        </div>
        <Button type="submit" size="lg" className="w-full">
          <MessageCircle /> Enviar pelo WhatsApp
        </Button>
      </form>
    </Reveal>
  );
}

function Summary({ services, date, time }: { services: Service[]; date?: Date; time?: string }) {
  const t = totals(services);
  return (
    <div className="chamfer chamfer-lg deco-border p-6">
      <p className="text-xs font-semibold tracking-[0.16em] text-rose uppercase">Resumo</p>
      {services.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Nenhum serviço escolhido ainda.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {services.map((s) => (
            <li key={s.id} className="flex justify-between gap-4 text-sm">
              <span className="text-plum">{s.name}</span>
              <span className="shrink-0 text-muted">{formatServiceDuration(s)}</span>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Duração</dt>
          <dd className="font-semibold text-plum">{durationLabel(t.minMin, t.maxMin)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Data e hora</dt>
          <dd className="text-right font-semibold text-plum first-letter:uppercase">
            {date ? `${fmt(date, "EEE, d MMM")}${time ? ` · ${time}` : ""}` : "—"}
          </dd>
        </div>
      </dl>
      <div className="chamfer chamfer-sm mt-5 flex items-baseline justify-between bg-blush/60 px-4 py-3">
        <span className="text-xs font-semibold tracking-[0.12em] text-rose uppercase">{t.priceFrom ? "A partir de" : "Total"}</span>
        <span className="font-display text-3xl text-plum">{formatBRL(t.priceCents)}</span>
      </div>
    </div>
  );
}

/** Pedido com a agenda conectada: cria o pedido provisório na agenda da Andréa. */
function RequestForm({
  services,
  date,
  time,
  onDone,
  onTaken,
}: {
  services: Service[];
  date: Date;
  time: string;
  onDone: (c: RequestContact, track?: string) => void;
  onTaken: () => void;
}) {
  const form = useForm<RequestContact>({ resolver: zodResolver(requestSchema) });
  const errors = form.formState.errors;
  const [token, setToken] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ message: string; taken?: boolean } | null>(null);
  const onToken = useCallback((t: string) => setToken(t), []);

  const submit = form.handleSubmit(async (c) => {
    setSending(true);
    setError(null);
    const res = await sendBookingRequest({
      name: c.name,
      phone: c.phone,
      notes: c.notes,
      serviceIds: services.map((s) => s.id),
      date: format(date, "yyyy-MM-dd"),
      time,
      turnstileToken: token || undefined,
    });
    setSending(false);
    if (res.ok) onDone(c, res.track);
    else setError({ message: res.error, taken: res.taken });
  });

  return (
    <Reveal variant="up" className="max-w-xl">
      <p className="text-muted">
        Seu pedido vai direto para a agenda da Andréa e o horário fica <strong className="text-plum">reservado</strong> até ela
        confirmar. Você recebe a confirmação pelo WhatsApp e pode acompanhar o pedido por um link.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-5 chamfer chamfer-lg deco-border p-6 md:p-8" noValidate>
        <div className="space-y-2">
          <Label htmlFor="r-name" className="text-xs font-semibold tracking-[0.12em] text-rose uppercase">
            Seu nome
          </Label>
          <Input id="r-name" autoComplete="name" aria-invalid={!!errors.name} className="h-12 rounded-none border-0 border-b border-gold/60 bg-white/70 shadow-none focus-visible:border-plum focus-visible:ring-0" {...form.register("name")} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="r-phone" className="text-xs font-semibold tracking-[0.12em] text-rose uppercase">
            Seu WhatsApp
          </Label>
          <Input
            id="r-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(11) 99999-9999"
            aria-invalid={!!errors.phone}
            className="h-12 rounded-none border-0 border-b border-gold/60 bg-white/70 shadow-none focus-visible:border-plum focus-visible:ring-0"
            {...form.register("phone")}
          />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="r-notes" className="text-xs font-semibold tracking-[0.12em] text-rose uppercase">
            Observações (opcional)
          </Label>
          <Textarea
            id="r-notes"
            rows={3}
            className="rounded-none border-0 border-b border-gold/60 bg-white/70 shadow-none focus-visible:border-plum focus-visible:ring-0"
            placeholder="Ex.: formato de unha, cor desejada, comprimento do cabelo…"
            {...form.register("notes")}
          />
        </div>
        <Turnstile onToken={onToken} />
        {error && (
          <div role="alert" className="chamfer chamfer-sm bg-blush/70 px-4 py-3 text-sm text-plum">
            {error.message}
            {error.taken && (
              <button type="button" onClick={onTaken} className="mt-2 block font-semibold text-rose underline">
                Escolher outro horário
              </button>
            )}
          </div>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={sending}>
          {sending ? <LoaderCircle className="animate-spin" /> : <CalendarCheck />} Enviar pedido de horário
        </Button>
      </form>
    </Reveal>
  );
}

function Sent({ done, services, date, time }: { done: Done; services: Service[]; date: Date; time: string }) {
  const request = done.kind === "request";
  const url = done.url;
  return (
    <Layout>
      <section className="relative -mt-24 overflow-hidden px-6 pt-36 pb-24 text-center md:-mt-28 md:pt-44">
        <LiveBackground />
        <div className="relative mx-auto max-w-xl">
          <Reveal variant="scale">
            <span className="mx-auto flex size-16 rotate-45 items-center justify-center border border-gold bg-plum text-cream outline outline-1 outline-offset-4 outline-gold">
              {request ? <CalendarCheck className="size-8 -rotate-45" strokeWidth={1.4} /> : <MessageCircle className="size-8 -rotate-45" strokeWidth={1.4} />}
            </span>
          </Reveal>
          <Reveal variant="blur" delay={150}>
            <p className="mt-8 font-script text-5xl text-rose">{request ? "pedido enviado!" : "quase lá!"}</p>
            <h1 className="mt-1 text-4xl text-plum md:text-5xl">{request ? "Seu horário está reservado" : "Seu pedido está no WhatsApp"}</h1>
            <p className="mt-4 text-muted">
              {request ? (
                <>
                  O pedido já está na agenda da Andréa, aguardando a confirmação dela. Avise pelo{" "}
                  <strong className="text-plum">WhatsApp</strong> (a mensagem já vem pronta, com o link para acompanhar o pedido). A
                  confirmação chega por lá.
                </>
              ) : (
                <>
                  Toque em <strong className="text-plum">enviar</strong> na conversa. A Andréa responde confirmando a disponibilidade.
                </>
              )}
            </p>
          </Reveal>
          <Reveal variant="up" delay={300} className="mt-10 text-left">
            <Summary services={services} date={date} time={time} />
          </Reveal>
          <Reveal variant="up" delay={400}>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <a href={url} target="_blank" rel="noreferrer">
                  <MessageCircle /> {request ? "Avisar a Andréa no WhatsApp" : "Abrir o WhatsApp de novo"}
                </a>
              </Button>
              {request && done.track ? (
                <Button asChild variant="outline" size="lg">
                  <a href={done.track}>
                    <CalendarCheck /> Acompanhar meu pedido
                  </a>
                </Button>
              ) : (
                <Button asChild variant="outline" size="lg">
                  <Link to="/">Voltar ao início</Link>
                </Button>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
