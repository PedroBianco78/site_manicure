import type { ReactNode } from "react";
import { DecoDivider, Diamond } from "@/components/fx/artdeco";
import { Reveal } from "@/components/fx/Reveal";
import { cn } from "@/lib/utils";

/**
 * Título de seção art déco: rótulo entre losangos + título + divisor.
 * - align="center" (padrão): centralizado no celular; no computador fica à esquerda e,
 *   se houver descrição/ação (`aside`), vira duas colunas: título | descrição.
 * - align="left": sempre à esquerda, numa coluna (para usar dentro de grades).
 */
export function SectionTitle({
  kicker,
  title,
  description,
  aside,
  align = "center",
  tone = "dark",
  className,
}: {
  kicker: string;
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  align?: "center" | "left";
  tone?: "dark" | "light";
  className?: string;
}) {
  const split = align === "center";
  const hasSide = !!(description || aside);
  return (
    <div
      className={cn(
        split
          ? cn(
              "mx-auto max-w-2xl text-center md:max-w-site md:text-left",
              hasSide && "md:grid md:grid-cols-[1.2fr_1fr] md:items-end md:gap-x-16",
            )
          : "max-w-2xl",
        className,
      )}
    >
      <div>
        <Reveal variant="blur">
          <span className={cn("deco-label inline-flex items-center gap-3 text-[0.78rem]", tone === "dark" ? "text-rose" : "text-gold")}>
            <Diamond /> {kicker} <Diamond />
          </span>
        </Reveal>
        <Reveal variant="up" delay={80}>
          <h2
            className={cn(
              "mt-5 text-4xl leading-[1.08] text-balance sm:text-5xl md:text-6xl",
              split && "md:max-w-2xl",
              tone === "dark" ? "text-plum" : "text-cream",
            )}
          >
            {title}
          </h2>
        </Reveal>
        <Reveal variant="scale" delay={140}>
          <DecoDivider className={cn("mt-6", split ? "md:justify-start" : "justify-start")} />
        </Reveal>
      </div>
      {hasSide && (
        <div className={cn(split && "md:pb-1")}>
          {description && (
            <Reveal variant="up" delay={200}>
              <p
                className={cn(
                  "mt-6 text-base leading-relaxed md:text-lg",
                  split && "md:mt-0",
                  tone === "dark" ? "text-muted" : "text-cream/75",
                )}
              >
                {description}
              </p>
            </Reveal>
          )}
          {aside && (
            <Reveal
              variant="up"
              delay={240}
              className={cn("mt-8", split && "md:flex md:justify-end", split && (description ? "md:mt-6" : "md:mt-0"))}
            >
              {aside}
            </Reveal>
          )}
        </div>
      )}
    </div>
  );
}
