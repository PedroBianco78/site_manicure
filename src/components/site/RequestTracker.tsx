import { Link } from "@tanstack/react-router";
import { Check, CalendarCheck, CalendarPlus, Clock, Link2, Hourglass, LoaderCircle, MapPin, MessageCircle, RefreshCw, XCircle } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Reveal } from "@/components/fx/Reveal";
import { Button } from "@/components/ui/button";
import { SITE, TIME_ZONE, whatsappHref } from "@/data/site";
import { fetchRequestStatus, type RequestStatus } from "@/lib/booking/api";
import { removeTracked, saveTracked } from "@/lib/booking/tracking";
import { fmt } from "@/lib/dates";
import { cn } from "@/lib/utils";

const POLL_MS = 30_000;

/**
 * Situação de um pedido (aguardando / confirmado / recusado), com atualização automática.
 * Também guarda o pedido no aparelho para o botão "Meu agendamento".
 */
export function RequestTracker({ e, s }: { e: string; s: string }) {
  const [data, setData] = useState<RequestStatus | null>(null);
  const [checking, setChecking] = useState(false);

  const load = useCallback(async () => {
    if (!e || !s) return setData({ status: "invalid" });
    setChecking(true);
    const res = await fetchRequestStatus(e, s);
    setData(res);
    setChecking(false);
    // guarda/atualiza no aparelho (data e horário vêm da agenda, caso a Andréa tenha mudado)
    if ((res.status === "pending" || res.status === "confirmed") && res.date && res.time) {
      saveTracked({ e, s, services: res.services, date: res.date, time: res.time, end: res.end ?? res.time });
    }
    if (res.status === "invalid") removeTracked(e);
  }, [e, s]);

  useEffect(() => {
    setData(null);
    load();
  }, [load]);

  // Enquanto estiver aguardando, confere de novo sozinho (e quando a cliente volta para a aba).
  useEffect(() => {
    if (data?.status !== "pending") return;
    const id = window.setInterval(() => document.visibilityState === "visible" && load(), POLL_MS);
    const onVis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [data?.status, load]);

  return !data ? <LoaderCircle className="mx-auto size-8 animate-spin text-rose" /> : <StatusView data={data} checking={checking} onRefresh={load} wa={whatsMessage(data, e, s)} link={trackLink(e, s)} />;
}

const STEPS = ["Pedido enviado", "Andréa confirma", "Seu momento"];

function StatusView({ data, checking, onRefresh, wa, link }: { data: RequestStatus; checking: boolean; onRefresh: () => void; wa: string; link: string }) {
  if (data.status === "invalid") {
    return (
      <Message icon={<XCircle />} script="ops!" title="Link inválido">
        Este link de acompanhamento não é válido. Confira se copiou o endereço inteiro ou fale com a Andréa pelo WhatsApp.
        <Actions wa={wa} />
      </Message>
    );
  }
  if (data.status === "error") {
    return (
      <Message icon={<RefreshCw />} script="um instante" title="Não deu para consultar agora">
        Não conseguimos falar com a agenda neste momento. Tente de novo em alguns segundos.
        <div className="mt-8">
          <Button size="lg" onClick={onRefresh} disabled={checking}>
            {checking ? <LoaderCircle className="animate-spin" /> : <RefreshCw />} Tentar de novo
          </Button>
        </div>
      </Message>
    );
  }
  if (data.status === "declined") {
    return (
      <Message icon={<XCircle />} script="que pena" title="Esse horário não deu certo">
        A Andréa não vai conseguir atender no horário pedido. Escolha outro horário ou fale com ela pelo WhatsApp.
        <Actions wa={wa} book />
      </Message>
    );
  }

  const confirmed = data.status === "confirmed";
  const day = data.date ? parseDay(data.date) : null;
  const step = confirmed ? 2 : 1;

  return (
    <>
      <Reveal variant="scale">
        <span
          className={cn(
            "mx-auto flex size-16 rotate-45 items-center justify-center border border-gold text-cream outline outline-1 outline-offset-4 outline-gold",
            confirmed ? "bg-plum" : "bg-rose",
          )}
        >
          {confirmed ? <CalendarCheck className="size-8 -rotate-45" strokeWidth={1.4} /> : <Hourglass className="size-7 -rotate-45" strokeWidth={1.4} />}
        </span>
      </Reveal>
      <Reveal variant="blur" delay={120}>
        <p className="mt-8 font-script text-5xl text-rose">{confirmed ? "tudo certo!" : "quase lá"}</p>
        <h1 className="mt-1 text-4xl text-plum md:text-5xl">{confirmed ? "Horário confirmado" : "Aguardando confirmação"}</h1>
        <p className="mt-4 text-muted">
          {confirmed
            ? `${data.name ? `${data.name}, seu` : "Seu"} horário está confirmado na agenda da Andréa. Te esperamos!`
            : "Seu pedido está na agenda da Andréa e o horário fica reservado até ela responder. Esta página se atualiza sozinha."}
        </p>
      </Reveal>

      {/* etapas */}
      <Reveal variant="up" delay={220}>
        <ol className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-2 text-[0.7rem] font-semibold tracking-[0.12em] uppercase">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  "size-3 rotate-45 border transition-colors",
                  i < step ? "border-gold bg-plum" : i === step ? "animate-pulse border-gold bg-gold/60" : "border-gold/50",
                )}
              />
              <span className={i <= step ? "text-plum" : "text-muted/60"}>{label}</span>
            </li>
          ))}
        </ol>
      </Reveal>

      {/* detalhes */}
      <Reveal variant="up" delay={300}>
        <div className="chamfer chamfer-lg deco-border mt-10 p-6 text-left [--deco-fill:color-mix(in_oklab,var(--c-cream)_94%,white)] md:p-8">
          <p className="font-display text-2xl text-plum">{data.services}</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ink">
            {day && (
              <li className="flex items-center gap-3">
                <CalendarCheck className="size-4 shrink-0 text-rose" />
                <span className="first-letter:uppercase">{fmt(day, "EEEE, d 'de' MMMM")}</span>
              </li>
            )}
            {data.time && (
              <li className="flex items-center gap-3">
                <Clock className="size-4 shrink-0 text-rose" />
                {data.time}
                {data.end ? ` às ${data.end}` : ""}
              </li>
            )}
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-rose" />
              <a href={SITE.mapsHref} target="_blank" rel="noreferrer" className="hover:text-rose">
                {SITE.address}
              </a>
            </li>
          </ul>
        </div>
      </Reveal>

      <Reveal variant="up" delay={380}>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {confirmed && data.date && data.time ? (
            <Button asChild size="lg">
              <a href={calendarLink(data.services, data.date, data.time, data.end)} target="_blank" rel="noreferrer">
                <CalendarPlus /> Salvar na minha agenda
              </a>
            </Button>
          ) : (
            <Button size="lg" variant="outline" onClick={onRefresh} disabled={checking}>
              {checking ? <LoaderCircle className="animate-spin" /> : <RefreshCw />} Atualizar agora
            </Button>
          )}
          {wa && (
            <Button asChild variant="outline" size="lg">
              <a href={wa} target="_blank" rel="noreferrer">
                <MessageCircle /> Falar com a Andréa
              </a>
            </Button>
          )}
        </div>
        <ShareLink link={link} services={data.services} />
      </Reveal>
    </>
  );
}

/** Copiar/compartilhar o link do pedido, para abrir em outro aparelho. */
function ShareLink({ link, services }: { link: string; services: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch && navigator.share) {
      try {
        await navigator.share({ title: `Meu pedido — ${SITE.name}`, text: `Acompanhar meu pedido (${services}):`, url: link });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      window.prompt("Copie o link do seu pedido:", link);
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };
  return (
    <div className="mt-8 text-center">
      <button
        type="button"
        onClick={share}
        className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-rose uppercase underline-offset-4 hover:underline"
      >
        {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
        {copied ? "Link copiado!" : "Copiar link do pedido"}
      </button>
      <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-muted">
        Guarde este link para acompanhar o pedido em outro celular, computador ou no app.
      </p>
    </div>
  );
}

function trackLink(e: string, s: string) {
  return `${window.location.origin}/pedido?${new URLSearchParams({ e, s })}`;
}

function Message({ icon, script, title, children }: { icon: ReactNode; script: string; title: string; children: ReactNode }) {
  return (
    <>
      <Reveal variant="scale">
        <span className="mx-auto flex size-16 rotate-45 items-center justify-center border border-gold bg-plum text-cream outline outline-1 outline-offset-4 outline-gold [&_svg]:size-7 [&_svg]:-rotate-45">
          {icon}
        </span>
      </Reveal>
      <Reveal variant="blur" delay={120}>
        <p className="mt-8 font-script text-5xl text-rose">{script}</p>
        <h1 className="mt-1 text-4xl text-plum md:text-5xl">{title}</h1>
        <div className="mt-4 text-muted">{children}</div>
      </Reveal>
    </>
  );
}

function Actions({ wa, book }: { wa?: string; book?: boolean }) {
  return (
    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
      {book && (
        <Button asChild size="lg">
          <Link to="/agendar">
            <CalendarCheck /> Escolher outro horário
          </Link>
        </Button>
      )}
      {wa && (
        <Button asChild variant="outline" size="lg">
          <a href={wa} target="_blank" rel="noreferrer">
            <MessageCircle /> Falar com a Andréa
          </a>
        </Button>
      )}
    </div>
  );
}

/**
 * Link do WhatsApp com a mensagem pronta (serviço, dia, horário e link do pedido),
 * para a cliente cobrar a Andréa caso ela ainda não tenha visto a agenda.
 */
function whatsMessage(data: RequestStatus, e: string, s: string) {
  if (!whatsappHref) return "";
  const link = trackLink(e, s);
  const wa = (lines: string[]) => `${whatsappHref}?text=${encodeURIComponent(lines.join("\n"))}`;

  if (data.status === "declined") {
    return wa(["Oi, Andréa! Meu pedido de horário pelo site não deu certo. Teria outro horário pra mim?", "", `Pedido: ${link}`]);
  }
  if (data.status !== "pending" && data.status !== "confirmed") return whatsappHref;

  const details = [`*${data.services}*`];
  if (data.date) {
    const day = fmt(parseDay(data.date), "EEEE, d 'de' MMMM");
    details.push(day.charAt(0).toUpperCase() + day.slice(1));
  }
  if (data.time) details.push(`Das ${data.time}${data.end ? ` às ${data.end}` : ""}`);
  if (data.name) details.push(`Nome: ${data.name}`);

  return data.status === "pending"
    ? wa([
        "Oi, Andréa! Fiz um pedido de horário pelo site e ele ainda está aguardando sua confirmação:",
        "",
        ...details,
        "",
        `Pedido: ${link}`,
        "",
        "Consegue confirmar pra mim? Obrigada!",
      ])
    : wa(["Oi, Andréa! Sobre o meu horário confirmado:", "", ...details, "", `Pedido: ${link}`]);
}

/** "2026-12-10" → Date local (meio-dia, para não mudar de dia por fuso). */
function parseDay(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

/** Link "adicionar ao Google Agenda" com o horário confirmado. */
function calendarLink(services: string, date: string, time: string, end?: string) {
  const stamp = (t: string) => `${date.replace(/-/g, "")}T${t.replace(":", "")}00`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${services} — ${SITE.name}`,
    dates: `${stamp(time)}/${stamp(end ?? time)}`,
    ctz: TIME_ZONE,
    location: SITE.address,
    details: `Atendimento com ${SITE.name}. WhatsApp: ${SITE.phone}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
