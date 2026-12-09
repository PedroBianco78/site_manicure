import { createRootRoute, type ErrorComponentProps, HeadContent, Link, Outlet } from "@tanstack/react-router";
import { CustomCursor } from "@/components/fx/CustomCursor";
import { FxLayer } from "@/components/fx/FxLayer";
import { InstallApp } from "@/components/site/InstallApp";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { title: "Andréa Bianco — Manicure & Cabeleireira em Osasco" },
      {
        name: "description",
        content: "Manicure e cabeleireira em Osasco - SP: unhas, unhas em gel, cortes, cor e tratamentos. Peça seu horário pelo WhatsApp.",
      },
      { name: "author", content: "Andréa Passos Bianco" },
      { property: "og:title", content: "Andréa Bianco — Manicure & Cabeleireira" },
      { property: "og:description", content: "Das unhas aos fios, beleza que encanta. Osasco - SP." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Root,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});

function Root() {
  return (
    <>
      <HeadContent />
      <Outlet />
      <FxLayer />
      <CustomCursor />
      <InstallApp />
    </>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
      <p className="font-script text-6xl text-rose">Ops!</p>
      <h1 className="mt-4 text-4xl text-plum">Página não encontrada</h1>
      <p className="mt-3 text-muted">O endereço que você procura não existe ou mudou de lugar.</p>
      <Link to="/" className="chamfer chamfer-sm mt-8 inline-flex h-12 items-center bg-plum px-8 text-xs font-semibold tracking-[0.18em] text-cream uppercase">
        Voltar ao início
      </Link>
    </div>
  );
}

function RootError({ error, reset }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
      <h1 className="text-4xl text-plum">Algo não carregou</h1>
      <p className="mt-3 text-muted">Tente novamente ou volte ao início.</p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="chamfer chamfer-sm h-12 bg-plum px-8 text-xs font-semibold tracking-[0.18em] text-cream uppercase">Tentar novamente</button>
        <a href="/" className="chamfer chamfer-sm deco-border inline-flex h-12 items-center px-8 text-xs font-semibold tracking-[0.18em] text-plum uppercase [--deco-fill:var(--c-cream)]">Início</a>
      </div>
    </div>
  );
}
