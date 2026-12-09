import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, CalendarX2 } from "lucide-react";
import { useEffect, useState } from "react";
import { LiveBackground } from "@/components/fx/decor";
import { Reveal } from "@/components/fx/Reveal";
import { Layout } from "@/components/site/Layout";
import { RequestTracker } from "@/components/site/RequestTracker";
import { Button } from "@/components/ui/button";
import { useTracked } from "@/lib/booking/tracking";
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
    </>
  );
}
