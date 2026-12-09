import { HERO_BG_IMAGE } from "@/data/site";
import { cn } from "@/lib/utils";
import { Parallax } from "./interactions";

/**
 * Fundo do topo: duas mãos cruzadas, desfocadas e transparentes, atrás do título.
 * Enquanto não houver foto (HERO_BG_IMAGE), usa uma ilustração em SVG.
 */

const FINGERS = [
  { x: -34, len: 112, rot: -6 },
  { x: -11, len: 128, rot: -2 },
  { x: 12, len: 120, rot: 2 },
  { x: 33, len: 94, rot: 6 },
];

/** Uma mão apontando para cima, com o pulso na origem (0,0). */
function Hand({ id }: { id: string }) {
  return (
    <g>
      {/* antebraço e pulso */}
      <rect x="-34" y="-60" width="68" height="440" rx="34" fill={`url(#skin-${id})`} />
      {/* palma */}
      <ellipse cx="0" cy="-118" rx="54" ry="86" fill={`url(#skin-${id})`} />
      {/* dedos e unhas */}
      {FINGERS.map((f, i) => (
        <g key={i} transform={`translate(${f.x} -176) rotate(${f.rot})`}>
          <rect x="-11" y={-f.len} width="22" height={f.len + 34} rx="11" fill={`url(#skin-${id})`} />
          <rect x="-8" y={-f.len + 3} width="16" height="27" rx="8" fill="url(#nail)" />
        </g>
      ))}
      {/* polegar */}
      <g transform="translate(-46 -104) rotate(-28)">
        <rect x="-12" y="-86" width="24" height="104" rx="12" fill={`url(#skin-${id})`} />
        <rect x="-8" y="-83" width="16" height="25" rx="8" fill="url(#nail)" />
      </g>
    </g>
  );
}

function HandsIllustration() {
  return (
    <svg viewBox="0 0 900 820" className="h-full w-auto" aria-hidden>
      <defs>
        <linearGradient id="skin-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3D9CC" />
          <stop offset="1" stopColor="#DDB3A1" />
        </linearGradient>
        <linearGradient id="skin-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0D2C3" />
          <stop offset="1" stopColor="#D6A894" />
        </linearGradient>
        <linearGradient id="nail" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C46F7E" />
          <stop offset="1" stopColor="#8E4352" />
        </linearGradient>
      </defs>
      {/* mão de trás (direita, espelhada) e mão da frente (esquerda): cruzam nos pulsos */}
      <g transform="translate(520 690) rotate(20) scale(-1.3 1.3)">
        <Hand id="b" />
      </g>
      <g transform="translate(380 690) rotate(-20) scale(1.3)">
        <Hand id="a" />
      </g>
    </svg>
  );
}

export function HeroHands({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 flex items-end justify-center overflow-hidden", className)}>
      <Parallax speed={0.1} className="h-[88%] w-full">
        <div
          className={cn(
            "hero-float flex h-full animate-[float_12s_ease-in-out_infinite] items-end justify-center",
            HERO_BG_IMAGE ? "opacity-45 blur-[9px] mix-blend-multiply" : "opacity-30 blur-[7px] mix-blend-multiply",
          )}
        >
          {HERO_BG_IMAGE ? (
            <img
              src={HERO_BG_IMAGE}
              alt=""
              className="h-full w-auto max-w-none object-contain"
              // esfuma as bordas da foto em todos os lados, para ela se dissolver no fundo
              style={{
                WebkitMaskImage: "radial-gradient(closest-side, #000 55%, rgba(0,0,0,0.6) 75%, transparent 100%)",
                maskImage: "radial-gradient(closest-side, #000 55%, rgba(0,0,0,0.6) 75%, transparent 100%)",
              }}
            />
          ) : (
            <HandsIllustration />
          )}
        </div>
      </Parallax>
    </div>
  );
}
