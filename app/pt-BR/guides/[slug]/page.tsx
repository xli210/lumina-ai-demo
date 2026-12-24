import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Navbar } from "../../../components/navbar";
import { Footer } from "../../../components/footer";
import { renderMarkdown } from "../../../components/markdown-content";
import { PT_GUIDES } from "@/lib/pt-guides";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { googleNoindex } from "@/lib/google-noindex";

/**
 * A Brazilian Portuguese guide; its English pair is /blog/<same slug> (lib/pt-guides.ts), where that post still exists.
 * Two English head swap guides were merged into /head-swap and /video-head-swap on 2026-12-23; their Portuguese guides stay.
 */
const hasEnglish = (slug: string) => BLOG_POSTS.some((p) => p.slug === slug);

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PT_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = PT_GUIDES.find((g) => g.slug === slug);
  if (!guide) return {};
  const url = `https://nanopocket.ai/pt-BR/guides/${guide.slug}`;
  return {
    ...googleNoindex(`/pt-BR/guides/${guide.slug}`),
    title: guide.metaTitle ?? guide.title,
    description: guide.description,
    keywords: guide.keywords,
    alternates: {
      canonical: `/pt-BR/guides/${guide.slug}`,
      languages: { ...(hasEnglish(guide.slug) ? { en: `https://nanopocket.ai/blog/${guide.slug}` } : {}), "pt-BR": url },
    },
    openGraph: {
      type: "article",
      url,
      title: guide.metaTitle ?? guide.title,
      description: guide.description,
      publishedTime: guide.date,
      locale: "pt_BR",
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    },
  };
}

export default async function PtGuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = PT_GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();
  const url = `https://nanopocket.ai/pt-BR/guides/${guide.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      inLanguage: "pt-BR",
      datePublished: guide.date,
      dateModified: guide.date,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "NanoPocket", url: "https://nanopocket.ai" },
      publisher: { "@type": "Organization", name: "NanoPocket", url: "https://nanopocket.ai" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "NanoPocket", item: "https://nanopocket.ai/pt-BR" },
        { "@type": "ListItem", position: 2, name: "Guias", item: "https://nanopocket.ai/pt-BR/guides" },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ],
    },
  ];

  return (
    <main className="relative min-h-screen">
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Navbar />
      <article className="px-6 pb-20 pt-28 sm:pt-32">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/pt-BR/guides"
            className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Todos os guias
          </Link>
          <p className="mb-3 text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
            Guia · atualizado em <time dateTime={guide.date}>{guide.date}</time>
          </p>
          <h1 className="mb-6 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{guide.title}</h1>
          <div>{renderMarkdown(guide.content)}</div>

          <div className="mt-12 rounded-2xl border border-border/60 bg-muted/20 p-6">
            <h2 className="mb-2 text-lg font-bold text-foreground">{guide.cta.title}</h2>
            <p className="mb-4 text-sm text-muted-foreground">{guide.cta.body}</p>
            <Link
              href={guide.cta.href}
              className="inline-block rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background hover:opacity-90"
            >
              {guide.cta.label}
            </Link>
          </div>
          {hasEnglish(guide.slug) && (
            <p className="mt-6 text-sm text-muted-foreground">
              Versão em inglês:{" "}
              <Link href={`/blog/${guide.slug}`} className="text-primary underline-offset-4 hover:underline">
                /blog/{guide.slug}
              </Link>
            </p>
          )}
        </div>
      </article>
      <Footer />
    </main>
  );
}
