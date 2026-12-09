import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarCheck, CalendarX2, ClipboardPaste } from "lucide-react";
import { useEffect, useState } from "react";
import { LiveBackground } from "@/components/fx/decor";
import { Reveal } from "@/components/fx/Reveal";
import { Layout } from "@/components/site/Layout";
import { RequestTracker } from "@/components/site/RequestTracker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseTrackPath, useTracked } from "@/lib/booking/tracking";
import { fmt } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** Botão fixo "Meu agendamento": mostra os pedidos guardados neste aparelho até o horário de término. */
export const Route = createFileRoute("/meu-agendamento")({
  head: () => ({ meta: [{ title: "Meu agendamento — Andréa Bianco" }, { name: "robots", content: "noindex" }] }),
  component: MyBookingPage,
});

function MyBookingPage() {
  const list = useTracked();
  const [ready, setReady] = useState(false);
  const [pick, setPick] = useState<string>();
  useEffect(() => setReady(true), []);

  const current = list.find((t) => t.e === pick) ?? list[0];

  return (
    <Layout>
      <section className="relative -mt-24 overflow-hidden px-6 pt-36 pb-24 md:-mt-28 md:pt-44">
        <LiveBackground className="opacity-70" />
        <div className="relative mx-auto max-w-xl text-center">
          {!ready ? null : !current ? (
            <Empty />
          ) : (
            <>
              {list.length > 1 && (
                <Reveal variant="up" className="mb-10">
                  <p className="deco-label text-[0.72rem] text-rose">Seus agendamentos</p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    {list.map((t) => (
                      <button
                        key={t.e}
                        type="button"
                        onClick={() => setPick(t.e)}
                        className={cn(
                          "chamfer chamfer-sm px-4 py-2 text-xs font-semibold transition-colors",
                          t.e === current.e ? "bg-plum text-cream" : "deco-border text-plum [--deco-fill:var(--c-cream)]",
                        )}
                      >
                        {fmt(new Date(`${t.date}T12:00:00`), "dd/MM")} · {t.time}
                      </button>
                    ))}
                  </div>
                </Reveal>
              )}
              <RequestTracker key={current.e} e={current.e} s={current.s} />
            </>
          )}
        </div>
      </section>
    </Layout>
  );
}

function Empty() {
  return (
    <>
      <Reveal variant="scale">
        <span className="mx-auto flex size-16 rotate-45 items-center justify-center border border-gold bg-cream text-rose outline outline-1 outline-offset-4 outline-gold/60">
          <CalendarX2 className="size-7 -rotate-45" strokeWidth={1.4} />
        </span>
      </Reveal>
      <Reveal variant="blur" delay={120}>
        <p className="mt-8 font-script text-5xl text-rose">por enquanto, nada</p>
        <h1 className="mt-1 text-4xl text-plum md:text-5xl">Nenhum agendamento para acompanhar</h1>
        <p className="mt-4 text-muted">
          Quando você pedir um horário pelo site, ele aparece aqui até o dia do atendimento. Se pediu em outro aparelho, abra o link
          de acompanhamento que foi junto na sua mensagem do WhatsApp.
        </p>
      </Reveal>
      <Reveal variant="up" delay={260}>
        <div className="mt-9">
          <Button asChild size="lg">
            <Link to="/agendar">
              <CalendarCheck /> Agendar horário
            </Link>
          </Button>
        </div>
      </Reveal>
      <Reveal variant="up" delay={340}>
        <PasteLink />
      </Reveal>
    </>
  );
}

/**
 * "Colar link do pedido": para quem pediu em outro aparelho ou navegador
 * (no iPhone, o app instalado não enxerga o que foi salvo no Safari).
 */
function PasteLink() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  const open = (text: string) => {
    const ids = parseTrackPath(text.trim());
    if (!ids) return setError(true);
    navigate({ to: "/pedido", search: ids });
  };
  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setValue(text);
      open(text);
    } catch {
      setError(false);
    }
  };

  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        open(value);
      }}
      className="chamfer chamfer-lg deco-border mt-12 p-6 text-left [--deco-fill:color-mix(in_oklab,var(--c-cream)_94%,white)]"
    >
      <p className="text-sm font-semibold text-plum">Já pediu um horário em outro aparelho?</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        Cole aqui o link do pedido. Ele está no botão “Copiar link do pedido”, na tela do pedido do outro aparelho, e também na mensagem que você mandou para a Andréa no WhatsApp (“Acompanhar o pedido”).
      </p>
      <div className="mt-4 flex gap-2">
        <Input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
          placeholder="Cole o link aqui"
          inputMode="url"
          aria-invalid={error}
          className="h-11 flex-1 rounded-none border-0 border-b border-gold/60 bg-white/70 shadow-none focus-visible:border-plum focus-visible:ring-0"
        />
        {value ? (
          <Button type="submit" className="shrink-0">
            Abrir
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={paste} className="shrink-0" aria-label="Colar da área de transferência">
            <ClipboardPaste /> Colar
          </Button>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-rose">Esse não parece ser um link de acompanhamento. Confira se copiou o link inteiro.</p>}
    </form>
  );
}
