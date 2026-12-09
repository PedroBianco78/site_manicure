import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Peças do visual art déco: caixa chanfrada com filete dourado, raios de sol,
 * divisores com losango, cantoneiras e leque.
 */

/** Caixa com cantos chanfrados e filete dourado (inclusive nas diagonais), com sombra que segue o recorte. */
export function DecoBox({
  children,
  className,
  innerClassName,
  cut = "md",
  fill,
  line,
  shadow = true,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  cut?: "sm" | "md" | "lg" | "xl";
  fill?: string;
  line?: string;
  shadow?: boolean;
}) {
  const cutClass = { sm: "chamfer-sm", md: "", lg: "chamfer-lg", xl: "chamfer-xl" }[cut];
  return (
    <div className={cn(shadow && "deco-shadow", className)}>
      <div
        className={cn("chamfer deco-border h-full", cutClass, innerClassName)}
        style={{ ...(fill ? { ["--deco-fill" as string]: fill } : {}), ...(line ? { ["--deco-line" as string]: line } : {}) } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}

/** Raios de sol dourados (sunburst) saindo de um ponto. */
export function Sunburst({ className, rays = 36, spin = false }: { className?: string; rays?: number; spin?: boolean }) {
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" className={cn("pointer-events-none text-gold", spin && "animate-spin-slow", className)}>
      {Array.from({ length: rays }).map((_, i) => {
        const a = (i / rays) * Math.PI * 2;
        const long = i % 2 === 0;
        const r1 = long ? 30 : 42;
        const r2 = long ? 99 : 82;
        return (
          <line
            key={i}
            x1={Math.cos(a) * r1}
            y1={Math.sin(a) * r1}
            x2={Math.cos(a) * r2}
            y2={Math.sin(a) * r2}
            stroke="currentColor"
            strokeWidth={long ? 0.5 : 0.35}
          />
        );
      })}
      <circle r="24" fill="none" stroke="currentColor" strokeWidth="0.4" />
      <circle r="27" fill="none" stroke="currentColor" strokeWidth="0.25" />
    </svg>
  );
}

/** Divisor: linha dourada com losango no centro. */
export function DecoDivider({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-3 text-gold", className)}>
      <span className="deco-rule h-px w-16 md:w-24" />
      <svg viewBox="0 0 24 24" className="size-3">
        <path d="M12 0 24 12 12 24 0 12Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="size-2 opacity-60">
        <path d="M12 0 24 12 12 24 0 12Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="size-3">
        <path d="M12 0 24 12 12 24 0 12Z" fill="currentColor" />
      </svg>
      <span className="deco-rule h-px w-16 md:w-24" />
    </div>
  );
}

/** Leque art déco (ornamento de topo de seção). */
export function DecoFan({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 60" className={cn("text-gold", className)}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = Math.PI + (i / 8) * Math.PI;
        return <line key={i} x1="60" y1="58" x2={60 + Math.cos(a) * 54} y2={58 + Math.sin(a) * 54} stroke="currentColor" strokeWidth="0.8" />;
      })}
      <path d="M6 58 A54 54 0 0 1 114 58" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M22 58 A38 38 0 0 1 98 58" fill="none" stroke="currentColor" strokeWidth="0.6" />
      <path d="M60 46 66 58 54 58Z" fill="currentColor" />
    </svg>
  );
}

/** Cantoneiras douradas nos quatro cantos do elemento pai (que deve ser relative). */
export function DecoCorners({ className, size = 28 }: { className?: string; size?: number }) {
  const corner = (rot: number, pos: string) => (
    <svg key={rot} aria-hidden viewBox="0 0 40 40" className={cn("absolute text-gold", pos)} style={{ width: size, height: size, rotate: `${rot}deg` }}>
      <path d="M1 39V1h38" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 39V7h32" fill="none" stroke="currentColor" strokeWidth="0.6" />
      <path d="M1 1 9 9" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-3 md:inset-5", className)}>
      {corner(0, "top-0 left-0")}
      {corner(90, "top-0 right-0")}
      {corner(180, "right-0 bottom-0")}
      {corner(270, "bottom-0 left-0")}
    </div>
  );
}

/** Losango pequeno (marcador). */
export function Diamond({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("inline-block size-2 text-gold", className)}>
      <path d="M12 0 24 12 12 24 0 12Z" fill="currentColor" />
    </svg>
  );
}
