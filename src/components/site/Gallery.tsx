import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Diamond } from "@/components/fx/artdeco";
import { Reveal } from "@/components/fx/Reveal";
import type { PortfolioItem } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Galeria do portfólio em mosaico (colunas), com moldura art déco.
 * Clicar abre a foto ampliada (setas / teclado / deslizar no celular).
 */
export function PortfolioGallery({ items, className }: { items: PortfolioItem[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!items.length) return null;
  return (
    <>
      <div className={cn("columns-2 gap-3 sm:gap-5 lg:columns-3 lg:gap-7", className)}>
        {items.map((it, i) => (
          <Reveal key={it.src} variant="up" delay={(i % 3) * 110} className="mb-3 break-inside-avoid sm:mb-5 lg:mb-7">
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Ampliar foto: ${it.title}`}
              className="group chamfer deco-border relative block w-full p-1.5 [--cut:18px] [--deco-fill:var(--c-cream)] sm:p-2"
            >
              <span className="chamfer relative block overflow-hidden [--cut:14px]">
                <img
                  src={it.src}
                  alt={it.alt}
                  width={it.width}
                  height={it.height}
                  loading="lazy"
                  className="block h-auto w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-plum/85 via-plum/30 to-transparent p-3 pt-12 text-left text-cream transition-opacity duration-500 sm:p-4 md:opacity-0 md:group-hover:opacity-100">
                  <span>
                    <span className="block text-[0.6rem] font-semibold tracking-[0.25em] text-gold uppercase">{it.world === "unhas" ? "Unhas" : "Cabelo"}</span>
                    <span className="mt-0.5 block font-display text-base italic sm:text-xl">{it.title}</span>
                  </span>
                  <Maximize2 className="mb-1 hidden size-4 shrink-0 text-gold sm:block" />
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>
      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: PortfolioItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const it = items[index];
  const many = items.length > 1;
  const go = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  useEffect(() => closeRef.current?.focus(), []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={it.title}
      className="fixed inset-0 z-[80] flex animate-[fade-in_.3s_ease-out] flex-col items-center justify-center bg-plum/95 p-4 backdrop-blur-sm md:p-10"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Fechar"
        className="chamfer chamfer-sm absolute top-4 right-4 flex size-11 items-center justify-center bg-cream/10 text-cream transition-colors hover:bg-cream/20"
      >
        <X className="size-5" />
      </button>

      <figure className="flex max-h-full flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <div className="chamfer deco-border p-2 [--cut:22px] [--deco-fill:var(--c-plum)] [--deco-line:var(--c-gold)]">
          <img
            key={it.src}
            src={it.src}
            alt={it.alt}
            className="chamfer block max-h-[74svh] w-auto max-w-[88vw] animate-[word-in_.4s_ease-out] object-contain [--cut:16px] md:max-h-[78svh]"
          />
        </div>
        <figcaption className="mt-4 flex items-center gap-3 text-cream">
          <Diamond />
          <span className="font-display text-xl italic">{it.title}</span>
          {many && <span className="text-xs tracking-[0.2em] text-cream/60">{index + 1} / {items.length}</span>}
          <Diamond />
        </figcaption>
      </figure>

      {many && (
        <>
          <button
            type="button"
            onClick={(e) => (e.stopPropagation(), go(-1))}
            aria-label="Foto anterior"
            className="chamfer chamfer-sm absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 items-center justify-center bg-cream/10 text-cream transition-colors hover:bg-cream/20 sm:flex md:left-6"
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            type="button"
            onClick={(e) => (e.stopPropagation(), go(1))}
            aria-label="Próxima foto"
            className="chamfer chamfer-sm absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 items-center justify-center bg-cream/10 text-cream transition-colors hover:bg-cream/20 sm:flex md:right-6"
          >
            <ChevronRight className="size-6" />
          </button>
        </>
      )}
    </div>
  );
}
