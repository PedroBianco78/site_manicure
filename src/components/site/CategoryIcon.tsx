import { Droplets, Footprints, Gem, Hand, Palette, Scissors, Sparkles, Wind } from "lucide-react";
import type { Category } from "@/lib/booking/types";
import { cn } from "@/lib/utils";

const ICONS = { hand: Hand, footprints: Footprints, gem: Gem, scissors: Scissors, palette: Palette, droplets: Droplets, sparkles: Sparkles, wind: Wind };

/** Ícone da categoria dentro de um losango art déco com filete dourado duplo. */
export function CategoryIcon({ icon, className }: { icon: Category["icon"]; className?: string }) {
  const Icon = ICONS[icon];
  return (
    <span className={cn("relative inline-flex size-16 shrink-0 items-center justify-center text-plum", className)}>
      <span aria-hidden className="absolute inset-[14%] rotate-45 border border-gold bg-gradient-to-br from-blush to-nude" />
      <span aria-hidden className="absolute inset-[4%] rotate-45 border border-gold/45" />
      <Icon className="relative size-[38%]" strokeWidth={1.4} />
    </span>
  );
}
