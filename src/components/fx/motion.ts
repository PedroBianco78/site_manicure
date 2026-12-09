import { useEffect, useState } from "react";

const query = (q: string) => (typeof window !== "undefined" ? window.matchMedia(q) : null);

/** true quando o sistema pede "reduzir movimento". */
export function prefersReducedMotion() {
  return !!query("(prefers-reduced-motion: reduce)")?.matches;
}

/** true no Android (classe "lite" posta no index.html): efeitos mais leves. */
export function isLite() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("lite");
}

/** true em dispositivos com mouse (ponteiro fino e hover). */
export function hasFinePointer() {
  return !!query("(hover: hover) and (pointer: fine)")?.matches;
}

/** Versão reativa: atualiza se a preferência mudar com a página aberta. */
export function useMediaQuery(q: string) {
  const [matches, setMatches] = useState(() => !!query(q)?.matches);
  useEffect(() => {
    const m = query(q);
    if (!m) return;
    const on = () => setMatches(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [q]);
  return matches;
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
export const useFinePointer = () => useMediaQuery("(hover: hover) and (pointer: fine)");
