import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DecoBox, DecoCorners, Diamond, Sunburst } from "@/components/fx/artdeco";
import { AnimatedTitle, LiveBackground, Marquee, Sparkles } from "@/components/fx/decor";
import { HeroHands } from "@/components/fx/HeroHands";
import { Magnetic, Parallax, Tilt } from "@/components/fx/interactions";
import { prefersReducedMotion } from "@/components/fx/motion";
import { Reveal } from "@/components/fx/Reveal";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { PortfolioGallery } from "@/components/site/Gallery";
import { GoogleReviewsWidget, hasInstagramPosts, hasReviews, InstagramPosts, ReviewButton } from "@/components/site/Embeds";
import { Layout } from "@/components/site/Layout";
import { SectionTitle } from "@/components/site/SectionTitle";
import { WorldSwitch } from "@/components/site/WorldSwitch";
import { Button } from "@/components/ui/button";
import { ABOUT, ABOUT_PHOTO, CATEGORIES, PORTFOLIO, SPACE_PHOTOS, HOURS, SERVICES, SITE, STEPS, WEEKDAY_LABELS, WORLDS, whatsappHref } from "@/data/site";
import type { World } from "@/lib/booking/types";
import { formatBRL } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <Layout>
      <Hero />
      <ServicesMarquee />
      <Worlds />
      <About />
      <HowItWorks />
      {(PORTFOLIO.length > 0 || hasInstagramPosts()) && <WorkSection />}
      {hasReviews() && <ReviewsSection />}
      <Space />
      <Visit />
    </Layout>
  );
}

/* ---------------------------------------------------------------- topo */

function Hero() {
  return (
    <section className="relative -mt-24 flex min-h-[100svh] items-center overflow-hidden pt-24 pb-16 md:-mt-28 md:pt-28 md:pb-36">
      <LiveBackground />
      <HeroHands className="lg:left-[42%]" />
      <Sunburst className="absolute top-[56%] left-1/2 size-[64rem] -translate-x-1/2 -translate-y-1/2 opacity-[0.16] lg:left-[72%]" spin />
      <Sparkles />

      {/* cartões flutuantes decorativos (computador) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="chamfer deco-border absolute top-[24%] right-[7%] animate-float px-6 py-4 [--cut:12px] [--deco-fill:color-mix(in_oklab,var(--c-cream)_90%,white)]">
          <p className="deco-label text-[0.7rem] text-rose">Unhas</p>
          <p className="mt-1 font-display text-xl text-plum italic">em gel & spa</p>
        </div>
        <div className="chamfer deco-border absolute right-[30%] bottom-[16%] animate-float px-6 py-4 [--cut:12px] [--deco-fill:color-mix(in_oklab,var(--c-cream)_90%,white)] [animation-delay:-3s]">
          <p className="deco-label text-[0.7rem] text-rose">Cabelo</p>
          <p className="mt-1 font-display text-xl text-plum italic">corte, cor & brilho</p>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-site px-6 text-center lg:px-10 lg:text-left">
        <div className="lg:max-w-[40rem] xl:max-w-[46rem]">
        <Reveal variant="blur">
          <span className="deco-label inline-flex items-center gap-3 text-[0.78rem] text-rose">
            <Diamond />
            {/* no celular: profissão e cidade em duas linhas, sem quebrar no meio */}
            <span className="flex flex-col items-center gap-1 sm:flex-row sm:gap-0">
              <span>{SITE.role}</span>
              <span>
                <span className="hidden sm:inline">&nbsp;·&nbsp;</span>
                {SITE.city}
              </span>
            </span>
            <Diamond />
          </span>
        </Reveal>

        <AnimatedTitle
          text={"Das unhas aos fios,\n*beleza que encanta.*"}
          className="mt-7 text-[3.1rem] leading-[0.98] text-plum sm:text-7xl md:text-8xl lg:text-[5.4rem] xl:text-[6.2rem]"
          baseDelay={250}
        />

        <Reveal variant="up" delay={900}>
          <p className="mx-auto mt-7 max-w-xl text-base lg:mx-0 leading-relaxed text-muted md:text-lg">
            Manicure e cabeleireira em Osasco. Cada detalhe feito com carinho, técnica e tempo para você se sentir linda do
            começo ao fim.
          </p>
        </Reveal>

        <Reveal variant="up" delay={1050}>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <Magnetic>
              <Button asChild size="lg">
                <Link to="/agendar">
                  Agendar horário <ArrowUpRight />
                </Link>
              </Button>
            </Magnetic>
            <Button asChild variant="outline" size="lg">
              <Link to="/servicos">Ver serviços</Link>
            </Button>
          </div>
        </Reveal>
        </div>
      </div>

      <a
        href="#mundos"
        className="deco-label absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[0.7rem] text-rose md:flex [@media(max-height:720px)]:hidden"
      >
        Descubra
        <span className="flex size-9 rotate-45 animate-float items-center justify-center border border-gold/70">
          <ArrowDown className="size-4 -rotate-45" />
        </span>
      </a>
    </section>
  );
}

function ServicesMarquee() {
  return (
    <div className="relative border-y border-line bg-blush/50 py-6">
      <Marquee items={SERVICES.map((s) => s.name)} />
    </div>
  );
}

/* ---------------------------------------------------------------- dois mundos */

function Worlds() {
  const [world, setWorld] = useState<World>("unhas");
  const info = WORLDS.find((w) => w.id === world)!;
  const cats = CATEGORIES.filter((c) => c.world === world);

  return (
    <section id="mundos" className="scroll-mt-24 px-6 py-24 md:py-32 lg:px-10">
      <SectionTitle
        kicker="Especialidades"
        title={<>Dois mundos, <em className="text-rose">um só cuidado</em></>}
        aside={<WorldSwitch value={world} onChange={setWorld} />}
      />

      <div key={world} className="mx-auto mt-12 max-w-site">
        <Reveal variant="blur" className="text-center md:flex md:items-baseline md:gap-6 md:text-left">
          <h3 className="text-2xl text-plum italic md:shrink-0 md:text-3xl">{info.headline}</h3>
          <p className="mx-auto mt-2 max-w-lg text-muted md:mx-0 md:mt-0 md:border-l md:border-gold/50 md:pl-6">{info.description}</p>
        </Reveal>

        <div className={cn("mt-10 grid gap-5 md:grid-cols-2", cats.length > 3 ? "xl:grid-cols-4" : "lg:grid-cols-3")}>
          {cats.map((c, i) => {
            const list = SERVICES.filter((s) => s.categoryId === c.id);
            const min = list.length ? Math.min(...list.map((s) => s.priceCents)) : null;
            return (
              <Reveal key={c.id} variant="up" delay={i * 110}>
                <Tilt className="h-full">
                  <DecoBox cut="lg" className="h-full">
                  <Link
                    to="/servicos"
                    hash={c.id}
                    className="group flex h-full flex-col p-8"
                  >
                    <CategoryIcon icon={c.icon} className="transition-transform duration-500 group-hover:scale-110" />
                    <h4 className="mt-6 text-2xl text-plum">{c.name}</h4>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{c.tagline}</p>
                    <div className="mt-6 flex items-center justify-between">
                      {min !== null && (
                        <span className="text-sm text-ink">
                          a partir de <strong className="font-semibold text-plum">{formatBRL(min)}</strong>
                        </span>
                      )}
                      <span className="chamfer chamfer-sm flex size-10 items-center justify-center bg-blush text-plum transition-colors duration-500 group-hover:bg-plum group-hover:text-cream">
                        <ArrowUpRight className="size-4" />
                      </span>
                    </div>
                  </Link>
                  </DecoBox>
                </Tilt>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- sobre */

function About() {
  return (
    <section className="relative overflow-hidden px-6 py-24 md:py-32 lg:px-10">
      <div className="mx-auto grid max-w-site items-center gap-16 md:grid-cols-[0.9fr_1.1fr]">
        <Reveal variant="scale" className="relative mx-auto w-full max-w-sm lg:max-w-md">
          <Parallax speed={0.06} className="relative">
            {/* raios de sol dourados girando devagar atrás da foto (art déco) */}
            <Sunburst className="absolute top-1/2 left-1/2 size-[165%] -translate-x-1/2 -translate-y-1/2 opacity-60" spin />
            <div className="relative aspect-square overflow-hidden rounded-full border-[3px] border-cream bg-gradient-to-br from-blush via-nude to-[color-mix(in_oklab,var(--c-gold)_40%,var(--c-cream))] outline outline-1 outline-offset-[6px] outline-gold">
              {ABOUT_PHOTO ? (
                <img src={ABOUT_PHOTO} alt={SITE.fullName} className="size-full object-cover object-[44%_8%]" loading="lazy" />
              ) : (
                <div className="flex size-full flex-col items-center justify-center">
                  <span className="font-script text-[7rem] leading-none text-plum/80">Ab</span>
                  <span className="mt-2 text-[0.65rem] font-semibold tracking-[0.2em] text-rose uppercase">foto em breve</span>
                </div>
              )}
            </div>
          </Parallax>
          <div className="chamfer deco-border absolute -right-4 -bottom-6 animate-float px-6 py-4 [--cut:12px] [--deco-fill:color-mix(in_oklab,var(--c-cream)_92%,white)] md:-right-10">
            <p className="font-script text-3xl text-rose">com carinho,</p>
            <p className="text-sm font-semibold text-plum">{SITE.name}</p>
          </div>
        </Reveal>

        <div>
          <SectionTitle align="left" kicker="Sobre" title={<>{ABOUT.title.split(" e vai")[0]} <em className="text-rose">e vai até os fios</em></>} />
          {ABOUT.paragraphs.map((p, i) => (
            <Reveal key={i} variant="up" delay={200 + i * 100}>
              <p className="mt-5 text-base leading-relaxed text-muted md:text-lg">{p}</p>
            </Reveal>
          ))}
          <Reveal variant="up" delay={420}>
            <ul className="mt-8 flex flex-wrap gap-2">
              {ABOUT.highlights.map((h) => (
                <li key={h} className="chamfer chamfer-sm deco-border px-5 py-2 text-sm font-medium text-plum [--deco-fill:var(--c-cream)]">
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- como funciona */

function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(prefersReducedMotion() ? 1 : 0);

  // A linha que liga as etapas se "desenha" conforme a seção é rolada.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.85 - r.top) / (r.height + vh * 0.2);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section className="bg-gradient-to-b from-cream via-blush/40 to-cream px-6 py-24 md:py-32 lg:px-10">
      <SectionTitle kicker="Como funciona" title={<>Do pedido ao <em className="text-rose">seu momento</em></>} />

      <div ref={ref} className="relative mx-auto mt-16 max-w-site">
        {/* linha (horizontal no computador, vertical no celular) */}
        <div aria-hidden className="absolute top-7 right-[calc(25%-42px)] left-6 hidden h-0.5 rounded-full bg-line md:block">
          <div className="h-full origin-left rounded-full bg-gradient-to-r from-rose via-gold to-rose" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <div aria-hidden className="absolute top-7 bottom-7 left-6 w-0.5 rounded-full bg-line md:hidden">
          <div className="w-full origin-top rounded-full bg-gradient-to-b from-rose via-gold to-rose" style={{ height: "100%", transform: `scaleY(${progress})` }} />
        </div>

        <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
          {STEPS.map((s, i) => {
            const lit = progress >= (i + 0.2) / STEPS.length;
            return (
              <Reveal key={s.title} as="li" variant="up" delay={i * 120} className="flex gap-5 md:flex-col md:items-start md:gap-7">
                <span
                  className={cn(
                    "relative z-10 flex size-12 shrink-0 rotate-45 items-center justify-center border font-display text-xl transition-all duration-700 md:mt-1",
                    lit ? "border-gold bg-plum text-cream outline outline-1 outline-offset-4 outline-gold" : "border-gold/50 bg-cream text-rose",
                  )}
                >
                  <span className="-rotate-45">{i + 1}</span>
                </span>
                <div>
                  <h3 className="text-2xl text-plum">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.description}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- instagram e avaliações */

/** Prévia do portfólio na página inicial: alterna unhas e cabelo (até 6 fotos). */
function homeWork() {
  const unhas = PORTFOLIO.filter((p) => p.world === "unhas");
  const cabelo = PORTFOLIO.filter((p) => p.world === "cabelo");
  const mix = [];
  for (let i = 0; i < 3; i++) mix.push(...[unhas[i], cabelo[i]].filter(Boolean));
  return mix.length >= 6 ? mix.slice(0, 6) : PORTFOLIO.slice(0, 6);
}

/** Trabalhos recentes: fotos do portfólio (ou, se não houver, posts do Instagram). */
function WorkSection() {
  return (
    <section className="px-6 py-24 md:py-32 lg:px-10">
      <SectionTitle
        kicker="Portfólio"
        title={<>Trabalhos <em className="text-rose">recentes</em></>}
        aside={
          <Button asChild variant="outline" size="lg">
            <Link to="/portfolio">
              Ver portfólio <ArrowUpRight />
            </Link>
          </Button>
        }
      />
      <div className="mx-auto mt-12 max-w-site">
        {PORTFOLIO.length > 0 ? <PortfolioGallery items={homeWork()} /> : <InstagramPosts limit={3} />}
      </div>
    </section>
  );
}

function ReviewsSection() {
  return (
    <section className="px-6 py-24 md:py-32 lg:px-10">
      <SectionTitle kicker="Avaliações" title={<>Quem vem, <em className="text-rose">volta</em></>} aside={<ReviewButton />} />
      <div className="mx-auto mt-12 max-w-site">
        <GoogleReviewsWidget />
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- o espaço */

function Space() {
  return (
    <section className="px-6 py-24 md:py-32 lg:px-10">
      <SectionTitle
        kicker="O espaço"
        title={<>Um cantinho feito <em className="text-rose">para você</em></>}
        description="Ambiente aconchegante, pensado para você relaxar enquanto cuida das unhas e do cabelo."
      />
      <div className="mx-auto mt-14 grid max-w-site gap-8 sm:grid-cols-2 md:gap-12">
        {SPACE_PHOTOS.map((p, i) => (
          <Reveal key={p.label} variant="up" delay={i * 140} className={cn(i === 1 && "sm:mt-16")}>
            <Tilt max={5}>
              <DecoBox cut="xl" fill="var(--c-cream)" innerClassName="p-2.5">
                <div className="chamfer relative overflow-hidden [--cut:28px]">
                  <Parallax speed={0.05}>
                    <img
                      src={p.src}
                      alt={p.alt}
                      loading="lazy"
                      width={1100}
                      height={1467}
                      className="aspect-[4/5] w-full scale-110 object-cover lg:aspect-square"
                      style={{ objectPosition: p.position }}
                    />
                  </Parallax>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum/85 via-plum/35 to-transparent p-6 pt-16 text-cream">
                    <p className="deco-label flex items-center gap-2 text-[0.75rem] text-gold">
                      <Diamond /> {p.label}
                    </p>
                    <p className="mt-1 font-display text-2xl italic">{p.caption}</p>
                  </div>
                </div>
              </DecoBox>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- visite + chamada final */

function Visit() {
  const days = [2, 3, 4, 5, 6, 0, 1];
  return (
    <section className="px-4 pt-12 pb-24 md:px-6 md:pb-32 lg:px-10">
      <div className="deco-shadow mx-auto max-w-site">
      <div className="chamfer chamfer-xl relative overflow-hidden bg-plum px-6 py-16 text-cream md:px-14 md:py-20">
        <LiveBackground tone="dark" className="opacity-70" />
        <Sunburst className="absolute -right-48 -bottom-48 size-[44rem] opacity-20" spin />
        <DecoCorners />
        <div className="relative grid gap-14 md:grid-cols-[1.1fr_1fr]">
          <div>
            <SectionTitle
              align="left"
              tone="light"
              kicker="Vamos marcar?"
              title={<>Seu horário está <em className="text-gold">a um toque</em></>}
              description="Escolha os serviços, o dia e o horário de preferência. A Andréa confirma pelo WhatsApp."
            />
            <Reveal variant="up" delay={250}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Magnetic>
                  <Button asChild variant="light" size="lg">
                    <Link to="/agendar">Agendar horário</Link>
                  </Button>
                </Magnetic>
                {whatsappHref && (
                  <Button asChild variant="dark" size="lg">
                    <a href={whatsappHref} target="_blank" rel="noreferrer">
                      <MessageCircle /> Falar no WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            </Reveal>
            <Reveal variant="up" delay={350}>
              <ul className="mt-10 space-y-3 text-sm text-cream/85">
                <li>
                  <a href={SITE.mapsHref} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-gold">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-gold" /> {SITE.address}
                  </a>
                </li>
                <li>
                  <a href={SITE.phoneHref} className="flex gap-3 hover:text-gold">
                    <Phone className="mt-0.5 size-4 shrink-0 text-gold" /> {SITE.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${SITE.email}`} className="flex gap-3 break-all hover:text-gold">
                    <Mail className="mt-0.5 size-4 shrink-0 text-gold" /> {SITE.email}
                  </a>
                </li>
              </ul>
            </Reveal>
          </div>

          <Reveal variant="right" delay={200}>
            <div className="chamfer chamfer-lg deco-border p-7 text-cream [--deco-fill:color-mix(in_oklab,var(--c-plum)_90%,white)] [--deco-line:var(--c-gold)] md:p-9">
              <p className="deco-label flex items-center gap-2 text-[0.75rem] text-gold">
                <Clock className="size-4" /> Horário de funcionamento
              </p>
              <dl className="mt-6 divide-y divide-white/10">
                {days.map((wd) => {
                  const h = HOURS.find((x) => x.weekday === wd)!;
                  return (
                    <div key={wd} className="flex justify-between py-3 text-sm">
                      <dt className="text-cream/80">{WEEKDAY_LABELS[wd]}</dt>
                      <dd className={h.open ? "font-semibold" : "text-cream/45"}>{h.open ? `${h.start} — ${h.end}` : "Fechado"}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
      </div>
    </section>
  );
}
