import { Link } from "@tanstack/react-router";
import emblema from "@/assets/logo-emblema.webp";
import { cn } from "@/lib/utils";

/** Emblema oficial redondo "AB". O tamanho vem do className (ex.: size-20). */
export function LogoEmblem({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <img
      src={emblema}
      alt=""
      width={160}
      height={160}
      className={cn(
        "shrink-0 rounded-full bg-white ring-1 ring-gold ring-offset-[3px] transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
        tone === "light" ? "ring-offset-plum" : "ring-offset-cream",
        className,
      )}
    />
  );
}

/** Logo: emblema + assinatura "Andréa Bianco" + "Studio de Beleza". */
export function Logo({
  className,
  tone = "dark",
  size = "md",
  emblem = true,
}: {
  className?: string;
  tone?: "dark" | "light";
  size?: "md" | "lg";
  /** false = só o nome (quando o emblema é mostrado à parte, como no topo). */
  emblem?: boolean;
}) {
  const lg = size === "lg";
  return (
    <Link to="/" aria-label="Andréa Bianco — Studio de Beleza — início" className={cn("group inline-flex items-center gap-4 leading-none", className)}>
      {emblem && (
        <LogoEmblem tone={tone} className={cn("group-hover:rotate-[8deg] group-hover:scale-105", lg ? "size-28 md:size-32" : "size-14")} />
      )}
      <span className="flex flex-col">
        <span
          className={cn(
            "font-script transition-colors duration-300 group-hover:text-rose",
            lg ? "text-[2.6rem]" : "text-[1.9rem] md:text-[2.1rem]",
            tone === "light" ? "text-cream" : "text-plum",
          )}
        >
          Andréa Bianco
        </span>
        <span
          className={cn(
            "mt-1 text-[0.6rem] font-semibold tracking-[0.32em] uppercase",
            lg ? "" : "hidden sm:block",
            tone === "light" ? "text-gold" : "text-rose",
          )}
        >
          Studio de Beleza
        </span>
      </span>
    </Link>
  );
}
