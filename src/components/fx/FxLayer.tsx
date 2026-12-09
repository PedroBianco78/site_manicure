import { useEffect, useRef } from "react";
import { hasFinePointer, prefersReducedMotion, useFinePointer } from "./motion";

/**
 * Camada única de partículas (um <canvas> fixo, sem bloquear cliques):
 *  - rastro de brilhos que segue o mouse (só computador);
 *  - explosão de brilhos e pétalas a cada clique.
 * Só no computador (mouse): no celular os efeitos de toque deixavam a rolagem pesada.
 * O loop só roda enquanto existem partículas na tela.
 */

type Shape = "dot" | "star" | "petal" | "ring";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 0..1 (1 = nasceu agora)
  decay: number;
  size: number;
  color: string;
  shape: Shape;
  rot: number;
  vr: number;
  gravity: number;
}

const COLORS = ["#EE9EAA", "#DCAB9D", "#B0566B", "#FDE8EA", "#F6C4BA"];
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  // brilho de 4 pontas
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.28;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

function drawPetal(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.9, -r * 0.1, 0, r);
  ctx.quadraticCurveTo(-r * 0.9, -r * 0.1, 0, -r);
  ctx.fill();
}

export function FxLayer() {
  // celular/tablet (toque): sem camada de partículas
  return useFinePointer() ? <Particles /> : null;
}

function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const fine = hasFinePointer();
    const particles: Particle[] = [];
    let raf = 0;
    let dpr = 1;
    let lastTrail = { x: 0, y: 0 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        const s = p.size * (p.shape === "ring" ? 1 + (1 - p.life) * 5 : 0.6 + p.life * 0.4);
        if (p.shape === "dot") {
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "star") {
          drawStar(ctx, s);
        } else if (p.shape === "petal") {
          drawPetal(ctx, s);
        } else {
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      raf = particles.length ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const spawn = (p: Partial<Particle> & Pick<Particle, "x" | "y">) => {
      particles.push({
        vx: 0,
        vy: 0,
        life: 1,
        decay: 0.02,
        size: 4,
        color: pick(COLORS),
        shape: "dot",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.2,
        gravity: 0,
        ...p,
      });
      if (particles.length > 260) particles.splice(0, particles.length - 260);
      kick();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const dx = e.clientX - lastTrail.x;
      const dy = e.clientY - lastTrail.y;
      if (dx * dx + dy * dy < 140) return; // só a cada ~12px
      lastTrail = { x: e.clientX, y: e.clientY };
      spawn({
        x: e.clientX + (Math.random() - 0.5) * 6,
        y: e.clientY + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.6,
        vy: Math.random() * 0.6 + 0.2,
        size: Math.random() * 3 + 2,
        shape: Math.random() < 0.45 ? "star" : "dot",
        decay: 0.028,
      });
    };

    const onDown = (e: PointerEvent) => {
      const { clientX: x, clientY: y } = e;
      spawn({ x, y, shape: "ring", size: 8, decay: 0.035, color: "#DCAB9D" });
      const count = 14;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const speed = Math.random() * 3.2 + 2;
        spawn({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 1,
          size: Math.random() * 4 + 3,
          shape: pick<Shape>(["star", "petal", "petal", "dot"]),
          decay: Math.random() * 0.012 + 0.016,
          gravity: 0.06,
          vr: (Math.random() - 0.5) * 0.3,
        });
      }
    };

    // Com "reduzir movimento": só um anel discreto no toque, sem rastro.
    const onDownReduced = (e: PointerEvent) =>
      spawn({ x: e.clientX, y: e.clientY, shape: "ring", size: 10, decay: 0.05, color: "#B0566B" });

    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", reduced ? onDownReduced : onDown, { passive: true });
    if (fine && !reduced) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", reduced ? onDownReduced : onDown);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[70]" />;
}
