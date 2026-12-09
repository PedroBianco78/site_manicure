import { Instagram, Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { Reveal } from "@/components/fx/Reveal";
import { Button } from "@/components/ui/button";
import { INSTAGRAM_POSTS, SITE } from "@/data/site";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

const IG_SCRIPT = "https://www.instagram.com/embed.js";

/** Posts do Instagram (incorporação oficial). Lista vazia = não renderiza nada. */
export function InstagramPosts({ limit }: { limit?: number }) {
  const posts = limit ? INSTAGRAM_POSTS.slice(0, limit) : INSTAGRAM_POSTS;

  useEffect(() => {
    if (!posts.length) return;
    if (window.instgrm) {
      window.instgrm.Embeds.process();
      return;
    }
    let s = document.querySelector<HTMLScriptElement>(`script[src="${IG_SCRIPT}"]`);
    if (!s) {
      s = document.createElement("script");
      s.src = IG_SCRIPT;
      s.async = true;
      document.body.appendChild(s);
    }
    const onLoad = () => window.instgrm?.Embeds.process();
    s.addEventListener("load", onLoad);
    return () => s?.removeEventListener("load", onLoad);
  }, [posts.length]);

  if (!posts.length) return null;
  return (
    <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((code, i) => (
        <Reveal key={code} variant="scale" delay={i * 80} className="flex justify-center">
          <blockquote
            className="instagram-media"
            data-instgrm-permalink={`https://www.instagram.com/p/${code}/?utm_source=ig_embed`}
            data-instgrm-version="14"
            style={{ background: "#fff", border: 0, borderRadius: 2, margin: 0, maxWidth: 540, minWidth: 280, width: "100%", padding: 0 }}
          >
            <a href={`https://www.instagram.com/p/${code}/`} target="_blank" rel="noreferrer" className="flex aspect-square items-center justify-center gap-2 text-sm text-muted">
              <Instagram className="size-4" /> Ver post no Instagram
            </a>
          </blockquote>
        </Reveal>
      ))}
    </div>
  );
}

/** Convite para seguir no Instagram (quando ainda não há posts cadastrados). */
export function InstagramInvite() {
  if (!SITE.instagram) return null;
  return (
    <Button asChild variant="outline" size="lg">
      <a href={SITE.instagramHref} target="_blank" rel="noreferrer">
        <Instagram /> Seguir {SITE.instagram}
      </a>
    </Button>
  );
}

/** Widget Trustindex (avaliações do Google). ID vazio = não renderiza nada. */
export function GoogleReviewsWidget() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !SITE.trustindexWidgetId) return;
    const s = document.createElement("script");
    s.src = `https://cdn.trustindex.io/loader.js?${SITE.trustindexWidgetId}`;
    s.defer = true;
    s.async = true;
    el.appendChild(s);
    return () => {
      el.innerHTML = "";
    };
  }, []);
  if (!SITE.trustindexWidgetId) return null;
  return <div ref={ref} className="min-h-40" />;
}

export function ReviewButton() {
  if (!SITE.googleReviewHref) return null;
  return (
    <Button asChild variant="outline" size="lg">
      <a href={SITE.googleReviewHref} target="_blank" rel="noreferrer">
        <Star /> Avaliar no Google
      </a>
    </Button>
  );
}

export const hasReviews = () => !!SITE.trustindexWidgetId;
export const hasInstagramPosts = () => INSTAGRAM_POSTS.length > 0;
