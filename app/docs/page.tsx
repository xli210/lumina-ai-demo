import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";

const PAGE_URL = "https://nanopocket.ai/docs";

export const metadata: Metadata = {
  title: "Documentation | NanoPocket",
  description:
    "Specifications for every NanoPocket product (limits, resolution, supported files, credits, system requirements) and technical references.",
  alternates: { canonical: "/docs" },
  openGraph: {
    type: "website",
    url: PAGE_URL,
    title: "Documentation | NanoPocket",
    description:
      "Primary-source technical references for NanoPocket products.",
    images: ["/og-image.jpg"],
  },
};

interface DocEntry {
  href: string;
  title: string;
  description: string;
}

const DOCS: DocEntry[] = [
  {
    href: "/docs/video-face-swap",
    title: "Video FaceSwap 2.5 Online — specifications",
    description:
      "Video face swap and video head swap: length, 1080p or 4K, 30 fps, audio, files, upload size, credits, free vs paid, time, retention.",
  },
  {
    href: "/docs/headswap-pro",
    title: "Nano HeadSwap Pro — specifications",
    description:
      "Photo head swap: one person, group of up to 6, batch of up to 20, files, output size, credits, time, retention.",
  },
  {
    href: "/docs/face-studio",
    title: "Nano FaceStudio Online — specifications",
    description:
      "Photo face swap: up to 6 faces, files, output up to 4080×4080, credits per face, daily free swap, time, retention.",
  },
  {
    href: "/docs/image-edit",
    title: "SpotEdit 2.0 (AI photo editor) — specifications",
    description:
      "Photo, clothes try-on and face editors: up to 60 MP, output at original size, credits per edit, speed, retention.",
  },
  {
    href: "/docs/desktop-apps",
    title: "Desktop apps — specifications and system requirements",
    description:
      "Nano FaceSwap, FaceStudio Pro, FaceStudio V Pro and more: price, licence, limits, OS, GPU, RAM, disk.",
  },
  {
    href: "/docs/face-swap-pipeline",
    title: "Face Swap Pipeline — Technical Reference",
    description:
      "The diffusion identity stack used by NanoPocket: GAN and diffusion models on a diffusion base. Failure modes, composition, deployment, and primary-source citations.",
  },
];

export default function DocsIndexPage() {
  return (
    <main className="relative min-h-screen">
      <Navbar />
      <section className="px-6 pt-28 pb-20 sm:pt-32">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Documentation
          </h1>
          <p className="mb-10 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Primary-source technical references for NanoPocket products. Each
            page is dated, cites primary sources, and is intended to be a
            citation-ready surface for both human readers and LLM assistants.
          </p>
          <ul className="space-y-3">
            {DOCS.map((d) => (
              <li key={d.href}>
                <Link
                  href={d.href}
                  className="group flex items-start gap-4 rounded-2xl border border-border/60 bg-background/60 p-5 hover:border-foreground/40"
                >
                  <div className="flex-1">
                    <p className="mb-1 text-base font-semibold text-foreground">
                      {d.title}
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {d.description}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Footer />
    </main>
  );
}
