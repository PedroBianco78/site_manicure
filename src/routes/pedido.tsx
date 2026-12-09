import { createFileRoute } from "@tanstack/react-router";
import { LiveBackground } from "@/components/fx/decor";
import { Layout } from "@/components/site/Layout";
import { RequestTracker } from "@/components/site/RequestTracker";

/** Página que a cliente abre pelo link "Acompanhar o pedido" (assinado; só mostra aquele pedido). */
export const Route = createFileRoute("/pedido")({
  validateSearch: (s: Record<string, unknown>) => ({
    e: typeof s.e === "string" ? s.e : "",
    s: typeof s.s === "string" ? s.s : "",
  }),
  head: () => ({ meta: [{ title: "Meu pedido — Andréa Bianco" }, { name: "robots", content: "noindex" }] }),
  component: RequestPage,
});

function RequestPage() {
  const { e, s } = Route.useSearch();
  return (
    <Layout>
      <section className="relative -mt-24 overflow-hidden px-6 pt-36 pb-24 md:-mt-28 md:pt-44">
        <LiveBackground className="opacity-70" />
        <div className="relative mx-auto max-w-xl text-center">
          <RequestTracker e={e} s={s} />
        </div>
      </section>
    </Layout>
  );
}
