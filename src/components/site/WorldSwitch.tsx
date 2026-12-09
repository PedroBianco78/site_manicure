import { WORLDS } from "@/data/site";
import type { World } from "@/lib/booking/types";
import { cn } from "@/lib/utils";

/** Seletor Unhas / Cabelo art déco: moldura chanfrada com o destaque deslizando entre as opções. */
export function WorldSwitch({ value, onChange }: { value: World; onChange: (w: World) => void }) {
  return (
    <div
      role="tablist"
      aria-label="Especialidade"
      className="chamfer deco-border relative mx-auto inline-flex p-1.5 [--cut:12px] [--deco-fill:var(--c-cream)] [--deco-line:var(--c-gold)]"
    >
      <span
        aria-hidden
        className={cn(
          "chamfer absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-0.375rem)] bg-plum [--cut:9px] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
          value === "cabelo" && "translate-x-full",
        )}
      />
      {WORLDS.map((w) => (
        <button
          key={w.id}
          role="tab"
          aria-selected={value === w.id}
          onClick={() => onChange(w.id)}
          className={cn(
            "relative z-10 w-32 py-3 text-[0.78rem] font-semibold tracking-[0.22em] uppercase transition-colors duration-300 sm:w-40",
            value === w.id ? "text-cream" : "text-plum/80 hover:text-plum",
          )}
        >
          {w.label}
        </button>
      ))}
    </div>
  );
}
