/**
 * Instalação do app (PWA).
 * - Android/Chrome: o navegador dispara "beforeinstallprompt"; guardamos o evento para abrir
 *   a janela de instalação do sistema quando a cliente tocar em "Instalar".
 * - iPhone/iPad: a Apple não tem esse botão; mostramos o passo a passo (Compartilhar → Tela de Início).
 */
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // nós mostramos o convite no momento certo
    deferred = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

const ua = () => (typeof navigator === "undefined" ? "" : navigator.userAgent);

/** Já está aberto como app instalado? */
export const isStandalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

/** iPhone/iPad (inclui iPad que se apresenta como Mac com toque). */
export const isIOS = () => /iPhone|iPad|iPod/.test(ua()) || (/Macintosh/.test(ua()) && navigator.maxTouchPoints > 1);

/** Navegador dentro de outro app (WhatsApp, Instagram, Facebook): não permite instalar. */
export const isInAppBrowser = () => /WhatsApp|Instagram|FBAN|FBAV|Line\//i.test(ua());

/** iPhone fora do Safari (Chrome, Firefox… no iOS só o Safari adiciona à Tela de Início com tela cheia garantida). */
export const isIOSNotSafari = () => isIOS() && /CriOS|FxiOS|EdgiOS/.test(ua());

export type InstallMode = "native" | "ios" | "inapp" | "manual" | "installed";

export function installMode(): InstallMode {
  if (isStandalone()) return "installed";
  if (isInAppBrowser()) return "inapp";
  if (deferred) return "native";
  if (isIOS()) return "ios";
  return "manual";
}

/** Abre a janela de instalação do sistema (Android/Chrome). */
export async function promptInstall() {
  if (!deferred) return false;
  const ev = deferred;
  await ev.prompt();
  const { outcome } = await ev.userChoice;
  deferred = null;
  notify();
  return outcome === "accepted";
}

/** Modo de instalação reativo (muda quando o Chrome libera o botão ou quando o app é instalado). */
export function useInstallMode() {
  const [mode, setMode] = useState<InstallMode>("manual");
  useEffect(() => {
    const update = () => setMode(installMode());
    update();
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, []);
  return mode;
}

/* "agora não": esconde o convite por 30 dias */
const KEY = "ab-install-dismissed";
const DAYS = 30;
export function wasDismissed() {
  try {
    const t = Number(localStorage.getItem(KEY) ?? 0);
    return Date.now() - t < DAYS * 86_400_000;
  } catch {
    return false;
  }
}
export function dismiss() {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* sem armazenamento: só fecha nesta visita */
  }
}
