import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { Magnetic, Tilt } from "@/components/fx/interactions";
import { Reveal } from "@/components/fx/Reveal";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { Layout } from "@/components/site/Layout";
import { PageHero } from "@/components/site/PageHero";
import { WorldSwitch } from "@/components/site/WorldSwitch";
import { Button } from "@/components/ui/button";
import { CATEGORIES, CATEGORY_EXAMPLES, SERVICES, WORLDS } from "@/data/site";
import type { Service, World } from "@/lib/booking/types";
import { formatBRL, formatServiceDuration } from "@/lib/format";

export const Route = createFileRoute("/servicos")({
  head: () => ({
    meta: [
      { title: "Serviços e preços — Andréa Bianco" },
      { name: "description", content: "Manicure, pedicure, unhas em gel, cortes, cor e tratamentos em Osasco: veja preços e duração de cada serviço." },
    ],
  }),
  component: ServicesPage,
});

function ServiceRow({ s, index }: { s: Service; index: number }) {
  return (
    <Reveal variant="up" delay={index * 70}>
      <div className="group flex items-start justify-between gap-6 px-4 py-5 transition-colors duration-300 hover:bg-blush/50 md:px-5">
        <div className="min-w-0">
          <h4 className="font-display text-xl text-plum md:text-2xl">{s.name}</h4>
          <p className="mt-1 text-sm leading-relaxed text-muted">{s.description}</p>
          <p className="chamfer chamfer-sm mt-2 inline-flex items-center gap-1.5 bg-blush/70 px-3 py-1 text-xs font-medium text-rose">
            <Clock className="size-3.5" /> {formatServiceDuration(s)}
          </p>
        </div>
        <p className="shrink-0 text-right">
          {s.priceFrom && <span className="block text-[0.65rem] font-semibold tracking-[0.12em] text-muted uppercase">a partir de</span>}
          <span className="font-display text-2xl text-plum">{formatBRL(s.priceCents)}</span>
        </p>
      </div>
    </Reveal>
  );
}

function ServicesPage() {
  const [world, setWorld] = useState<World>("unhas");

  // Se a página abrir com #categoria (vindo da página inicial), mostra o mundo certo e rola até ela.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const cat = CATEGORIES.find((c) => c.id === id);
    if (cat) {
      setWorld(cat.world);
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    }
  }, []);

  const cats = CATEGORIES.filter((c) => c.world === world);
  const info = WORLDS.find((w) => w.id === world)!;

  return (
    <Layout>
      <PageHero kicker="Serviços" title={"Feito com *capricho*"}>
        Todos os procedimentos acompanham finalização. Nos serviços de cabelo, os valores são "a partir de" e variam conforme o
        comprimento e o volume dos fios.
      </PageHero>

      <div className="sticky top-20 z-40 py-3 md:top-24">
        <div className="mx-auto max-w-site px-4 text-center md:px-6 md:text-left lg:px-10">
          <WorldSwitch value={world} onChange={setWorld} />
        </div>
      </div>

      <div key={world} className="mx-auto max-w-site px-4 pt-8 pb-16 md:px-6 lg:px-10">
        <Reveal variant="blur" className="text-center md:text-left">
          <h2 className="text-3xl text-plum italic md:text-4xl">{info.headline}</h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-8">
          {cats.map((c, ci) => {
            const list = SERVICES.filter((s) => s.categoryId === c.id);
            const examples = CATEGORY_EXAMPLES[c.id] ?? [];
            return (
              <Reveal key={c.id} variant="up" delay={ci * 80}>
                <section id={c.id} className="chamfer chamfer-lg deco-border scroll-mt-40 p-5 md:p-8">
                  <header className="flex items-center gap-5 px-2 pb-4 md:px-3">
                    <CategoryIcon icon={c.icon} className="size-14" />
                    <div>
                      <h3 className="text-3xl text-plum md:text-4xl">{c.name}</h3>
                      <p className="mt-1 text-sm text-muted">{c.tagline}</p>
                    </div>
                  </header>
                  <div className="divide-y divide-line/70">
                    {list.map((s, i) => (
                      <ServiceRow key={s.id} s={s} index={i} />
                    ))}
                  </div>
                  {examples.length > 0 && (
                    <div className="mt-6 px-2 md:px-3">
                      <p className="deco-label text-[0.72rem] text-rose">Exemplos</p>
                      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {examples.map((src, i) => (
                          <Tilt key={src} className="chamfer overflow-hidden">
                            <img src={src} alt={`Exemplo de ${c.name.toLowerCase()} ${i + 1}`} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                          </Tilt>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              </Reveal>
            );
          })}
        </div>

        <Reveal variant="scale" className="mt-16 text-center md:flex md:items-end md:justify-between md:gap-10 md:text-left">
          <div>
            <p className="font-script text-5xl text-rose">gostou?</p>
            <h2 className="mt-2 text-4xl text-plum">Monte seu atendimento</h2>
            <p className="mx-auto mt-3 max-w-md text-muted md:mx-0">Escolha unhas, cabelo ou os dois, e envie o pedido pelo WhatsApp.</p>
          </div>
          <Magnetic className="mt-8 md:mt-0 md:shrink-0">
            <Button asChild size="lg">
              <Link to="/agendar">
                Agendar horário <ArrowUpRight />
              </Link>
            </Button>
          </Magnetic>
        </Reveal>
      </div>
    </Layout>
  );
}
