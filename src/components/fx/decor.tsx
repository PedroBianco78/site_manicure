import { Fragment } from "react";
import { cn } from "@/lib/utils";

/** Fundo vivo: formas em degradê que flutuam e mudam de forma devagar. */
export function LiveBackground({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const blobs =
    tone === "light"
      ? [
          { c: "var(--c-blush)", s: "w-[46vw] h-[46vw] -left-[10vw] -top-[12vw]", d: "0s" },
          { c: "var(--c-nude)", s: "w-[38vw] h-[38vw] right-[-8vw] top-[8vh]", d: "-6s" },
          { c: "color-mix(in oklab, var(--c-gold) 45%, var(--c-cream))", s: "w-[26vw] h-[26vw] left-[38%] bottom-[-6vw]", d: "-12s" },
          { c: "color-mix(in oklab, var(--c-rose-soft) 60%, var(--c-cream))", s: "w-[22vw] h-[22vw] left-[12%] bottom-[10%]", d: "-3s" },
        ]
      : [
          { c: "color-mix(in oklab, var(--c-rose) 70%, var(--c-plum))", s: "w-[50vw] h-[50vw] -left-[12vw] -top-[18vw]", d: "0s" },
          { c: "color-mix(in oklab, var(--c-gold) 40%, var(--c-plum))", s: "w-[36vw] h-[36vw] right-[-10vw] bottom-[-10vw]", d: "-8s" },
          { c: "color-mix(in oklab, var(--c-rose-soft) 45%, var(--c-plum))", s: "w-[24vw] h-[24vw] left-[45%] top-[20%]", d: "-14s" },
        ];
  return (
    <div aria-hidden className={cn("grain pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {blobs.map((b, i) => (
        <div
          key={i}
          className={cn("blob min-h-56 min-w-56", b.s)}
          style={{ background: b.c, animationDelay: `${b.d}, ${b.d}` }}
        />
      ))}
    </div>
  );
}

/** Brilhos dourados de 4 pontas que piscam devagar. */
export function Sparkles({ className }: { className?: string }) {
  const spots = [
    { l: "12%", t: "22%", s: 14, d: "0s" },
    { l: "84%", t: "18%", s: 10, d: "1.2s" },
    { l: "72%", t: "72%", s: 16, d: "2.1s" },
    { l: "22%", t: "78%", s: 9, d: "0.6s" },
    { l: "50%", t: "12%", s: 8, d: "1.8s" },
  ];
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {spots.map((p, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="absolute animate-float text-gold"
          style={{ left: p.l, top: p.t, width: p.s, height: p.s, animationDelay: p.d }}
        >
          <path
            fill="currentColor"
            d="M12 0c.6 5.4 1.9 9.1 6.6 11.1L24 12l-5.4.9C13.9 14.9 12.6 18.6 12 24c-.6-5.4-1.9-9.1-6.6-11.1L0 12l5.4-.9C10.1 9.1 11.4 5.4 12 0z"
          />
        </svg>
      ))}
    </div>
  );
}

/** Faixa com texto rolando sem parar (pausa ao passar o cursor). */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((t, i) => (
        <Fragment key={i}>
          <span className="font-display text-3xl italic text-plum md:text-4xl">{t}</span>
          <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-gold" aria-hidden>
            <path fill="currentColor" d="M12 0c.6 5.4 1.9 9.1 6.6 11.1L24 12l-5.4.9C13.9 14.9 12.6 18.6 12 24c-.6-5.4-1.9-9.1-6.6-11.1L0 12l5.4-.9C10.1 9.1 11.4 5.4 12 0z" />
          </svg>
        </Fragment>
      ))}
    </div>
  );
  return (
    <div className={cn("group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]", className)}>
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row}
        <div aria-hidden className="flex">{row}</div>
      </div>
    </div>
  );
}

/** Título com as palavras surgindo uma a uma. Use *texto* para destacar. */
export function AnimatedTitle({ text, className, baseDelay = 150 }: { text: string; className?: string; baseDelay?: number }) {
  const lines = text.split("\n");
  let i = 0;
  return (
    <h1 className={className} aria-label={text.replace(/\*/g, "").replace(/\n/g, " ")}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(/(\*[^*]+\*)/).filter(Boolean).flatMap((chunk, ci) => {
            const em = chunk.startsWith("*");
            const words = chunk.replace(/\*/g, "").trim().split(/\s+/);
            return words.map((w, wi) => {
              const delay = baseDelay + i++ * 90;
              return (
                <span key={`${ci}-${wi}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                  <span
                    className={cn("inline-block animate-word-in", em && "text-shimmer italic")}
                    style={{ animationDelay: `${delay}ms` }}
                  >
                    {w}
                    {" "}
                  </span>
                </span>
              );
            });
          })}
        </span>
      ))}
    </h1>
  );
}
