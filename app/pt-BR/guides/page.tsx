import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "../../components/navbar";
import { Footer } from "../../components/footer";
import { PT_GUIDES } from "@/lib/pt-guides";

const TITLE = "Guias de troca de cabeça e troca de rosto com IA";
const DESCRIPTION =
  "Guias da NanoPocket em português: como trocar a cabeça inteira (com o cabelo) em uma foto, como fazer uma troca de cabeça em vídeo e quando usar a troca de cabeça ou a troca de rosto. Com os passos, os créditos, os limites e a marca d'água explicados.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/pt-BR/guides",
    languages: { en: "https://nanopocket.ai/blog", "pt-BR": "https://nanopocket.ai/pt-BR/guides" },
  },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    type: "website",
    url: "https://nanopocket.ai/pt-BR/guides",
    title: TITLE,
    description: DESCRIPTION,
    locale: "pt_BR",
  },
};

export default function PtGuidesIndex() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: "https://nanopocket.ai/pt-BR/guides",
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: "pt-BR",
    hasPart: PT_GUIDES.map((g) => ({ "@type": "Article", headline: g.title, url: `https://nanopocket.ai/pt-BR/guides/${g.slug}` })),
  };
  return (
    <main className="relative min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <section className="px-6 pb-24 pt-32">
        <div className="mx-auto max-w-4xl">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-primary">Guias</p>
          <h1 className="mb-4 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{TITLE}</h1>
          <p className="mb-10 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Como trocar a cabeça inteira em uma foto ou em um vídeo, e quando a troca de rosto já basta. Os números são
            os mesmos das páginas dos produtos, com os limites explicados. Veja também{" "}
            <Link href="/pt-BR/head-swap" className="text-primary underline-offset-4 hover:underline">
              todas as ferramentas de troca de cabeça
            </Link>{" "}
            e o{" "}
            <Link href="/pt-BR/best-free-face-swap" className="text-primary underline-offset-4 hover:underline">
              comparativo de face swap grátis
            </Link>
            .
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            {PT_GUIDES.map((g) => (
              <Link
                key={g.slug}
                href={`/pt-BR/guides/${g.slug}`}
                className="group flex flex-col rounded-2xl border border-border/60 bg-card/40 p-6 transition-colors hover:border-primary/40"
              >
                <h2 className="mb-2 text-lg font-bold text-foreground">{g.title}</h2>
                <p className="mb-4 flex-1 text-sm leading-relaxed text-muted-foreground">{g.description}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Ler <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
