import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Magnetic } from "@/components/fx/interactions";
import { Reveal } from "@/components/fx/Reveal";
import { hasInstagramPosts, InstagramInvite, InstagramPosts } from "@/components/site/Embeds";
import { PortfolioGallery } from "@/components/site/Gallery";
import { Layout } from "@/components/site/Layout";
import { PageHero } from "@/components/site/PageHero";
import { SectionTitle } from "@/components/site/SectionTitle";
import { WorldSwitch } from "@/components/site/WorldSwitch";
import { Button } from "@/components/ui/button";
import { PORTFOLIO } from "@/data/site";
import type { World } from "@/lib/booking/types";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfólio — Andréa Bianco" },
      { name: "description", content: "Unhas e cabelos feitos pela Andréa Bianco, manicure e cabeleireira em Osasco." },
    ],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const [world, setWorld] = useState<World>("unhas");
  const items = PORTFOLIO.filter((p) => p.world === world);

  return (
    <Layout>
      <PageHero kicker="Portfólio" title={"Detalhes que *encantam*"}>
        Unhas e cabelos feitos com carinho. Toque em uma foto para ver de pertinho.
      </PageHero>

      <div className="sticky top-20 z-40 py-3 md:top-24">
        <div className="mx-auto max-w-site px-4 text-center md:px-6 md:text-left lg:px-10">
          <WorldSwitch value={world} onChange={setWorld} />
        </div>
      </div>

      <section key={world} className="mx-auto max-w-site px-4 pt-8 pb-12 md:px-6 md:pb-16 lg:px-10">
        {items.length ? (
          <PortfolioGallery items={items} />
        ) : (
          <Reveal variant="scale" className="chamfer chamfer-lg deco-border mx-auto max-w-lg p-10 text-center md:flex md:max-w-none md:items-center md:justify-between md:gap-10 md:px-14 md:text-left">
            <div>
              <p className="font-script text-5xl text-rose">em breve</p>
              <p className="mt-3 text-muted">
                As fotos de {world === "cabelo" ? "cabelo" : "unhas"} vão aparecer aqui em breve. Enquanto isso, acompanhe no Instagram.
              </p>
            </div>
            <div className="mt-6 md:mt-0 md:shrink-0">
              <InstagramInvite />
            </div>
          </Reveal>
        )}
      </section>

      {hasInstagramPosts() && (
        <section className="px-6 pb-16 lg:px-10">
          <SectionTitle kicker="Instagram" title={<>Direto do <em className="text-rose">Instagram</em></>} aside={<InstagramInvite />} />
          <div className="mx-auto mt-12 max-w-site">
            <InstagramPosts />
          </div>
        </section>
      )}

      <Reveal variant="up" className="mx-auto max-w-site px-6 pb-16 text-center md:flex md:items-center md:justify-between md:gap-10 md:text-left lg:px-10">
        <h2 className="text-4xl text-plum">Gostou de algum resultado?</h2>
        <Magnetic className="mt-7 md:mt-0 md:shrink-0">
          <Button asChild size="lg">
            <Link to="/agendar">
              Agendar horário <ArrowUpRight />
            </Link>
          </Button>
        </Magnetic>
      </Reveal>
    </Layout>
  );
}
