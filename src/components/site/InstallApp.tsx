import { useRouterState } from "@tanstack/react-router";
import { Download, Plus, Share, SquarePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useFinePointer } from "@/components/fx/motion";
import { Button } from "@/components/ui/button";
import { dismiss, isIOSNotSafari, promptInstall, useInstallMode, wasDismissed } from "@/lib/pwa";

const OPEN_EVENT = "ab-install-open";

/** Abre o convite de instalação (usado pelo link "Instalar o app" do rodapé). */
export const openInstall = () => window.dispatchEvent(new Event(OPEN_EVENT));

/**
 * Convite para instalar o app:
 *  - aparece sozinho no celular, depois de alguns segundos (não aparece na página de agendar);
 *  - "Agora não" esconde por 30 dias;
 *  - no Android abre a instalação do sistema; no iPhone mostra o passo a passo.
 */
export function InstallApp() {
  const mode = useInstallMode();
  const fine = useFinePointer();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [banner, setBanner] = useState(false);
  const [sheet, setSheet] = useState(false);

  // convite automático (só toque, só quando dá para instalar)
  useEffect(() => {
    if (fine || wasDismissed() || (mode !== "native" && mode !== "ios")) return;
    const id = window.setTimeout(() => setBanner(true), 6000);
    return () => window.clearTimeout(id);
  }, [fine, mode]);

  // link do rodapé
  useEffect(() => {
    const open = () => (mode === "native" ? promptInstall() : setSheet(true));
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, [mode]);

  const close = () => {
    dismiss();
    setBanner(false);
  };
  const install = async () => {
    if (mode === "native") {
      await promptInstall();
      setBanner(false);
    } else {
      setBanner(false);
      setSheet(true);
    }
  };

  const showBanner = banner && mode !== "installed" && !path.startsWith("/agendar");

  return (
    <>
      {showBanner && (
        <div className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[75] animate-[word-in_.5s_ease-out] md:hidden">
          <div className="deco-shadow">
            <div className="chamfer deco-border flex items-center gap-3 p-3 pr-2 [--cut:14px] [--deco-fill:color-mix(in_oklab,var(--c-cream)_94%,white)]">
              <img src="/icons/icon-192.png" alt="" className="size-12 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-plum">Instale o app da Andréa</p>
                <p className="text-xs leading-snug text-muted">Agende e acompanhe seu horário direto da tela do celular.</p>
              </div>
              <Button size="sm" onClick={install} className="shrink-0 px-4">
                Instalar
              </Button>
              <button type="button" onClick={close} aria-label="Agora não" className="flex size-9 shrink-0 items-center justify-center text-muted">
                <X className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      {sheet && <InstallSheet mode={mode} onClose={() => setSheet(false)} />}
    </>
  );
}

/** Passo a passo (iPhone, navegador de outro app, ou navegador sem botão automático). */
function InstallSheet({ mode, onClose }: { mode: ReturnType<typeof useInstallMode>; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const steps =
    mode === "installed"
      ? null
      : mode === "inapp"
        ? [
            <>Toque nos <strong>três pontinhos</strong> (ou no ícone de compartilhar) no canto da tela.</>,
            <>Escolha <strong>Abrir no navegador</strong> (Safari ou Chrome).</>,
            <>No navegador, toque de novo em <strong>Instalar o app</strong>, no fim da página.</>,
          ]
        : mode === "ios"
          ? [
              ...(isIOSNotSafari() ? [<>Abra este site no <strong>Safari</strong>.</>] : []),
              <>Toque no botão <strong>Compartilhar</strong> <Share className="inline size-4 -translate-y-0.5 text-rose" /> na barra do Safari.</>,
              <>Role e toque em <strong>Adicionar à Tela de Início</strong> <SquarePlus className="inline size-4 -translate-y-0.5 text-rose" />.</>,
              <>Toque em <strong>Adicionar</strong>. Pronto: o ícone “AB” aparece na sua tela.</>,
            ]
          : [
              <>Abra o <strong>menu do navegador</strong> (os três pontinhos).</>,
              <>Toque em <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong> <Plus className="inline size-4 -translate-y-0.5 text-rose" />.</>,
              <>Confirme. O ícone “AB” aparece na sua tela.</>,
            ];

  return (
    <div role="dialog" aria-modal="true" aria-label="Instalar o app" className="fixed inset-0 z-[85] flex items-end justify-center bg-plum/60 p-3 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="w-full max-w-md animate-[word-in_.4s_ease-out]" onClick={(e) => e.stopPropagation()}>
        <div className="chamfer deco-border relative p-7 [--cut:20px] [--deco-fill:var(--c-cream)]">
          <button type="button" onClick={onClose} aria-label="Fechar" className="absolute top-3 right-3 flex size-9 items-center justify-center text-muted">
            <X className="size-5" />
          </button>
          <div className="flex items-center gap-4">
            <img src="/icons/icon-192.png" alt="" className="size-14 rounded-full" />
            <div>
              <p className="deco-label text-[0.68rem] text-rose">App</p>
              <h2 className="font-display text-2xl text-plum">Instalar o app</h2>
            </div>
          </div>
          {steps ? (
            <ol className="mt-6 space-y-4">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-4 text-sm leading-relaxed text-ink">
                  <span className="flex size-7 shrink-0 rotate-45 items-center justify-center border border-gold bg-blush text-xs font-semibold text-plum">
                    <span className="-rotate-45">{i + 1}</span>
                  </span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-6 text-sm text-muted">O app já está instalado neste aparelho. 💕</p>
          )}
          <p className="mt-6 flex items-center gap-2 text-xs text-muted">
            <Download className="size-3.5 text-rose" /> Grátis, leve e sem cadastro.
          </p>
        </div>
      </div>
    </div>
  );
}
