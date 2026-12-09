import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "./motion";

const INTERACTIVE = "a, button, [role='button'], [data-cursor], label, select, summary";

/**
 * Efeito de cursor (só computador, desligado com "reduzir movimento"):
 * o cursor do sistema continua igual (seta / mãozinha); por trás dele segue
 * um brilho rosado suave, que fica mais intenso e dourado sobre links e botões.
 * O rastro de brilhos fica no FxLayer.
 */
export function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const glow = glowRef.current!;
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const cur = { ...pos };
    let hover = false;
    let raf = 0;

    const loop = () => {
      cur.x += (pos.x - cur.x) * 0.14;
      cur.y += (pos.y - cur.y) * 0.14;
      glow.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -50%) scale(${hover ? 1.35 : 1})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      glow.style.opacity = "1";
      const h = !!(e.target as Element | null)?.closest(INTERACTIVE);
      if (h !== hover) {
        hover = h;
        glow.dataset.hover = String(h);
      }
    };
    const onLeave = () => (glow.style.opacity = "0");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={glowRef}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[60] size-72 rounded-full opacity-0 mix-blend-multiply transition-[opacity,background] duration-500 [background:radial-gradient(circle,rgba(217,154,163,0.32)_0%,rgba(242,218,214,0.18)_35%,transparent_68%)] data-[hover=true]:[background:radial-gradient(circle,rgba(201,164,106,0.38)_0%,rgba(217,154,163,0.22)_35%,transparent_68%)]"
    />
  );
}
