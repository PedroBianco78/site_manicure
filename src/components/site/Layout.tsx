import { Link } from "@tanstack/react-router";
import { CalendarClock, Download, Instagram, Mail, MapPin, Menu, MessageCircle, Phone, X } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { DecoFan, Diamond, Sunburst } from "@/components/fx/artdeco";
import { Magnetic } from "@/components/fx/interactions";
import { Button } from "@/components/ui/button";
import { PREVIEW, SITE, whatsappHref } from "@/data/site";
import { useTracked } from "@/lib/booking/tracking";
import { cn } from "@/lib/utils";
import { openInstall } from "./InstallApp";
import { Logo, LogoEmblem } from "./Logo";

const NAV = [
  { to: "/", label: "Início" },
  { to: "/servicos", label: "Serviços" },
  { to: "/portfolio", label: "Portfólio" },
] as const;

function PreviewBanner() {
  if (!PREVIEW) return null;
  return (
    <div className="relative z-[60] bg-plum px-4 py-2 text-center text-[0.72rem] font-medium tracking-wide text-cream/90">
      Prévia — alguns textos, serviços e preços ainda são provisórios.
    </div>
  );
}

/** Cabeçalho em cápsula flutuante, que encolhe ao rolar. */
function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className={cn("sticky top-0 z-50 px-3 transition-all duration-500 md:px-6", scrolled ? "pt-2" : "pt-4")}>
        <div className="deco-shadow relative mx-auto max-w-site">
        {/* emblema oficial em destaque: maior que a barra, como um selo */}
        <Link
          to="/"
          aria-hidden
          tabIndex={-1}
          className="group absolute top-1/2 left-3 z-10 -translate-y-1/2 md:left-5"
        >
          <LogoEmblem
            className={cn(
              "group-hover:rotate-[8deg] group-hover:scale-105",
              // no celular cabe dentro da barra; no computador fica maior, como um selo
              scrolled ? "size-12 md:size-16" : "size-[3.25rem] md:size-[5.75rem]",
            )}
          />
        </Link>
        <div
          className={cn(
            "chamfer deco-border flex items-center justify-between pr-2 [--cut:16px] [--deco-fill:color-mix(in_oklab,var(--c-cream)_92%,white)] transition-all duration-500",
            scrolled ? "h-14 pl-[4.5rem] md:pl-[5.5rem]" : "h-16 pl-[4.75rem] md:h-[4.5rem] md:pl-[7.75rem]",
          )}
        >
          <Logo emblem={false} />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: true }}
                className="px-4 py-2 text-[0.74rem] font-semibold tracking-[0.2em] uppercase text-plum/75 decoration-gold underline-offset-[10px] transition-colors hover:text-plum data-[status=active]:text-plum data-[status=active]:underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <MyBookingButton />
            <Magnetic className="hidden md:block">
              <Button asChild size={scrolled ? "sm" : "md"}>
                <Link to="/agendar">Agendar horário</Link>
              </Button>
            </Magnetic>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menu" onClick={() => setOpen(true)}>
              <Menu className="size-5" />
            </Button>
          </div>
        </div>
        </div>
      </header>

      {/* Menu de tela cheia no celular */}
      <div
        className={cn(
          "fixed inset-0 z-[65] flex flex-col bg-cream transition-[opacity,visibility] duration-500 md:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="flex h-20 items-center justify-between px-6">
          <Logo />
          <Button variant="ghost" size="icon" aria-label="Fechar menu" onClick={() => setOpen(false)}>
            <X className="size-6" />
          </Button>
        </div>
        <Sunburst className="pointer-events-none absolute -right-40 bottom-[-10rem] size-[30rem] opacity-25" spin />
        <nav className="relative flex flex-1 flex-col justify-center gap-2 px-8" aria-label="Menu móvel">
          {[...NAV, { to: "/agendar", label: "Agendar" } as const, { to: "/meu-agendamento", label: "Meu agendamento" } as const].map((item, i) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={cn(
                "font-display text-5xl text-plum transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]",
                open ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
              )}
              style={{ transitionDelay: open ? `${120 + i * 70}ms` : "0ms" }}
            >
              {item.label}
              <Diamond className="ml-2 size-2.5 -translate-y-2" />
            </Link>
          ))}
        </nav>
        <div className="px-8 pb-10 text-sm text-muted">
          <p>{SITE.address}</p>
          <p className="mt-1">{SITE.phone}</p>
        </div>
      </div>
    </>
  );
}

/**
 * Botão fixo "Meu agendamento" no topo. Sempre visível; com um ponto rosa pulsando quando há
 * um agendamento para acompanhar neste aparelho (até o horário de término).
 */
function MyBookingButton() {
  const active = useTracked().length > 0;
  return (
    <Link
      to="/meu-agendamento"
      aria-label={active ? "Meu agendamento (você tem um agendamento)" : "Meu agendamento"}
      title="Meu agendamento"
      className={cn(
        "relative inline-flex h-10 items-center gap-2 px-3 text-[0.68rem] font-semibold tracking-[0.16em] uppercase transition-colors",
        active ? "text-rose hover:text-plum" : "text-plum/70 hover:text-plum",
        "data-[status=active]:text-plum",
      )}
    >
      <span className="relative">
        <CalendarClock className="size-5" strokeWidth={1.6} />
        {active && (
          <span aria-hidden className="absolute -top-0.5 -right-0.5 flex size-2.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-rose opacity-60" />
            <span className="relative size-2.5 rounded-full border border-cream bg-rose" />
          </span>
        )}
      </span>
      <span className="hidden xl:inline">Meu agendamento</span>
    </Link>
  );
}

function Footer() {
  return (
    <footer className="relative mt-16 bg-plum text-cream">
      {/* filete dourado + leque no topo do rodapé */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-1.5 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      <DecoFan className="absolute top-0 left-1/2 w-28 -translate-x-1/2 -translate-y-full" />
      <div className="mx-auto grid max-w-site gap-12 px-6 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr] md:px-10 md:pt-20">
        <div>
          <Logo tone="light" size="lg" />
          <p className="mt-6 font-script text-2xl text-gold">Realce sua beleza, reflita sua essência!</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/70">
            {SITE.role}. Unhas e cabelo com carinho, técnica e atenção a cada detalhe.
          </p>
        </div>
        <div>
          <p className="deco-label text-[0.75rem] text-gold">Navegue</p>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="transition-colors hover:text-gold">{n.label}</Link>
              </li>
            ))}
            <li><Link to="/agendar" className="transition-colors hover:text-gold">Agendar horário</Link></li>
          </ul>
        </div>
        <div>
          <p className="deco-label text-[0.75rem] text-gold">Contato</p>
          <ul className="mt-4 space-y-3 text-sm text-cream/80">
            <li>
              <a href={SITE.mapsHref} target="_blank" rel="noreferrer" className="flex gap-2.5 transition-colors hover:text-gold">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" /> {SITE.address}
              </a>
            </li>
            <li>
              <a href={SITE.phoneHref} className="flex gap-2.5 transition-colors hover:text-gold">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" /> {SITE.phone}
              </a>
            </li>
            {whatsappHref && (
              <li>
                <a href={whatsappHref} target="_blank" rel="noreferrer" className="flex gap-2.5 transition-colors hover:text-gold">
                  <MessageCircle className="mt-0.5 size-4 shrink-0 text-gold" /> WhatsApp
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${SITE.email}`} className="flex gap-2.5 break-all transition-colors hover:text-gold">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold" /> {SITE.email}
              </a>
            </li>
            {SITE.instagram && (
              <li>
                <a href={SITE.instagramHref} target="_blank" rel="noreferrer" className="flex gap-2.5 transition-colors hover:text-gold">
                  <Instagram className="mt-0.5 size-4 shrink-0 text-gold" /> {SITE.instagram}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-site flex-col gap-3 border-t border-cream/10 px-6 py-6 text-xs text-cream/50 sm:flex-row sm:items-center sm:justify-between md:px-10">
        <span>
          © {new Date().getFullYear()} {SITE.fullName}. Todos os direitos reservados.
        </span>
        <button type="button" onClick={openInstall} className="inline-flex items-center gap-2 self-start font-semibold tracking-[0.14em] text-gold uppercase hover:text-cream sm:self-auto">
          <Download className="size-3.5" /> Instalar o app
        </button>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PreviewBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
