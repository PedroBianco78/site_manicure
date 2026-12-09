import type { ReactNode } from "react";
import { DecoDivider, Diamond, Sunburst } from "@/components/fx/artdeco";
import { AnimatedTitle, LiveBackground, Sparkles } from "@/components/fx/decor";
import { Reveal } from "@/components/fx/Reveal";

/** Topo das páginas internas: fundo vivo + raios de sol dourados + título animado. Use *texto* para o destaque. */
export function PageHero({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <section className="relative -mt-24 overflow-hidden px-6 pt-40 pb-16 lg:px-10 text-center md:-mt-28 md:text-left md:pt-48 md:pb-20">
      <LiveBackground className="opacity-70" />
      <Sunburst className="absolute top-full left-1/2 size-[56rem] -translate-x-1/2 -translate-y-[58%] opacity-30 md:top-1/2 md:left-[85%] md:-translate-y-1/2" spin />
      <Sparkles />
      <div className="relative mx-auto max-w-3xl md:max-w-site">
        <Reveal variant="blur">
          <span className="deco-label inline-flex items-center gap-3 text-[0.78rem] text-rose">
            <Diamond /> {kicker} <Diamond />
          </span>
        </Reveal>
        <AnimatedTitle text={title} className="mt-6 text-5xl leading-[1.04] text-plum sm:text-6xl md:max-w-3xl md:text-7xl" baseDelay={150} />
        <Reveal variant="scale" delay={380}>
          <DecoDivider className="mt-7 md:justify-start" />
        </Reveal>
        {children && (
          <Reveal variant="up" delay={500}>
            <div className="mx-auto mt-6 max-w-xl md:mx-0 text-base leading-relaxed text-muted md:text-lg">{children}</div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
