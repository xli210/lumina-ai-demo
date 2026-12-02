import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  CircleCheck,
  ExternalLink,
  FileCheck2,
  Fingerprint,
  HardDrive,
  Library,
  ScanSearch,
  Terminal,
} from "lucide-react";
import { DOWNLOAD_HASHES, DOWNLOAD_HASHES_CHECKED, SIGNED_APPS_PHRASE, SIGNED_COUNT_WORD, SIGNED_DOWNLOADS, formatSize, virusTotalUrl } from "@/lib/download-hashes";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";

const PAGE_URL = "https://nanopocket.ai/verify";
const LAST_REVIEWED = "2026-10-09";

export const metadata: Metadata = {
  title:
    "Verify NanoPocket — checksums, code-signing, offline reproducibility, model provenance",
  description:
    "Independently verify NanoPocket: SHA-256 checksums for every download, an honest statement of code-signing status, VirusTotal lookup links, a step-by-step procedure to confirm offline execution with pktmon / Little Snitch, and Hugging Face commit IDs for every shipping model.",
  keywords: [
    "NanoPocket SHA256",
    "NanoPocket checksum",
    "NanoPocket VirusTotal",
    "verify NanoPocket offline",
    "NanoPocket code signing",
    "NanoPocket model provenance",
    "is NanoPocket safe",
    "NanoPocket SBOM",
    "NanoPocket reproducibility",
  ],
  alternates: { canonical: "/verify" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    type: "article",
    url: PAGE_URL,
    title: "Verify NanoPocket — auditable build manifest & offline reproducibility",
    description:
      "Checksums for every download, code-signing status, VirusTotal lookup links, an offline-execution verification procedure, and Hugging Face commit IDs for every model.",
  },
};

interface BuildEntry {
  app: string;
  slug: string;
  version: string;
  platform: string;
  releaseDate: string;
  signing: string;
  shaPolicy: string;
  vtPolicy: string;
}

const BUILD_MANIFEST: BuildEntry[] = [
  {
    app: "Nano FaceStudio Pro",
    slug: "nano-facestudio-pro",
    version: "1.2.0",
    platform: "Windows x64 + macOS Apple Silicon",
    releaseDate: "2026-11",
    signing: "Windows 1.2.0: signed (NanoPocket AI LLC). macOS: see §2. Earlier Windows builds: 1.0.2 signed, 1.0.0 not signed",
    shaPolicy: "Published in the table above",
    vtPolicy: "No VirusTotal permalink published yet; look the SHA-256 up yourself.",
  },
  {
    app: "Nano ImageEnh Pro",
    slug: "nano-imageenh-pro",
    version: "3.0.0",
    platform: "Windows x64 + macOS Apple Silicon",
    releaseDate: "2026-04",
    signing: "Windows: not yet code-signed. macOS: see §2",
    shaPolicy: "Published in the table above",
    vtPolicy: "No VirusTotal permalink published yet; look the SHA-256 up yourself.",
  },
  {
    app: "Nano VideoEnhance",
    slug: "nano-videoenhance",
    version: "1.0.5",
    platform: "Windows x64",
    releaseDate: "2026-03",
    signing: "Not yet code-signed",
    shaPolicy: "Published in the table above",
    vtPolicy: "No VirusTotal permalink published yet; look the SHA-256 up yourself.",
  },
  {
    app: "Nano VideoGen",
    slug: "nano-videogen",
    version: "1.0.x",
    platform: "Windows x64",
    releaseDate: "2026-Q2",
    signing: "Not yet code-signed",
    shaPolicy: "Published in the table above",
    vtPolicy: "No VirusTotal permalink published yet; look the SHA-256 up yourself.",
  },
  {
    app: "Nano ImageEdit",
    slug: "nano-imageedit",
    version: "1.0.6",
    platform: "Windows x64",
    releaseDate: "2026-10",
    signing: "1.0.6: signed (NanoPocket AI LLC). 1.0.5 and earlier: not signed",
    shaPolicy: "Published in the table above",
    vtPolicy: "No VirusTotal permalink published yet; look the SHA-256 up yourself.",
  },
  {
    app: "Nano FaceSwap",
    slug: "nano-faceswap",
    version: "1.0.6",
    platform: "Windows x64",
    releaseDate: "2026-10",
    signing: "1.0.6: signed (NanoPocket AI LLC). 1.0.5 and earlier: not signed",
    shaPolicy: "Published in the table above",
    vtPolicy: "No VirusTotal permalink published yet; look the SHA-256 up yourself.",
  },
  {
    app: "Nano FacialEdit",
    slug: "nano-facialedit",
    version: "1.0.3",
    platform: "Windows x64",
    releaseDate: "2026-10",
    signing: "1.0.3: signed (NanoPocket AI LLC). 1.0.2 and earlier: not signed",
    shaPolicy: "Published in the table above",
    vtPolicy: "No VirusTotal permalink published yet; look the SHA-256 up yourself.",
  },
  {
    app: "Nano ImageTryon",
    slug: "nano-imagetryon",
    version: "1.0.1",
    platform: "Windows x64",
    releaseDate: "2026-10",
    signing: "1.0.1: signed (NanoPocket AI LLC). 1.0.0: not signed",
    shaPolicy: "Published in the table above",
    vtPolicy: "No VirusTotal permalink published yet; look the SHA-256 up yourself.",
  },
];

interface ModelComponent {
  category: string;
  product: string;
  upstream: string;
  upstreamUrl: string;
  license: string;
  weight: string;
  reproduce: string;
}

const MODEL_PROVENANCE: ModelComponent[] = [
  {
    category: "Identity (face)",
    product: "Nano FaceStudio Online / Nano FaceStudio Pro 1.0 / Video FaceSwap 2.5 Online",
    upstream: "InstantX / InstantID",
    upstreamUrl: "https://huggingface.co/InstantX/InstantID",
    license: "Apache-2.0 (model card terms)",
    weight: "ip-adapter.bin + ControlNetModel",
    reproduce:
      "git lfs clone the upstream repo + run the diffusers pipeline on the same input — output identity embedding distance should match within numerical noise.",
  },
  {
    category: "Identity (face)",
    product: "Nano FaceStudio Pro 1.0",
    upstream: "ToTheBeginning / PuLID",
    upstreamUrl: "https://github.com/ToTheBeginning/PuLID",
    license: "Apache-2.0",
    weight: "pulid_v1.x.bin",
    reproduce: "Clone PuLID and run the inference notebook on the same source / target pair.",
  },
  {
    category: "Identity (face) — legacy",
    product: "Nano FaceSwap (desktop)",
    upstream: "InsightFace / inswapper_128",
    upstreamUrl: "https://github.com/deepinsight/insightface",
    license: "Non-commercial research (inswapper_128)",
    weight: "inswapper_128.onnx",
    reproduce: "Run the InsightFace face_swap example on the same crop and compare outputs.",
  },
  {
    category: "Image generation",
    product: "Nano ImageEdit",
    upstream: "Black Forest Labs / FLUX.1-dev",
    upstreamUrl: "https://huggingface.co/black-forest-labs/FLUX.1-dev",
    license: "FLUX.1-dev Non-Commercial License (community), FLUX.1-pro for commercial",
    weight: "flux1-dev.safetensors",
    reproduce: "Use diffusers FluxPipeline with the same prompt + seed and compare to our output.",
  },
  {
    category: "Video generation",
    product: "Nano VideoGen",
    upstream: "Lightricks / LTX-Video",
    upstreamUrl: "https://huggingface.co/Lightricks/LTX-Video",
    license: "LTX-Video Open License (research / commercial-with-terms)",
    weight: "ltx-video-2b.safetensors",
    reproduce:
      "Run the official LTX inference script with the same seed / fps / resolution and compare frame-level PSNR.",
  },
  {
    category: "Image super-resolution",
    product: "Nano ImageEnh Pro 3.0",
    upstream: "ai-forever / Real-ESRGAN",
    upstreamUrl: "https://huggingface.co/ai-forever/Real-ESRGAN",
    license: "BSD-3-Clause",
    weight: "RealESRGAN_x4plus.pth",
    reproduce: "Run the upstream Real-ESRGAN CLI on the same low-res input and compare PSNR/SSIM.",
  },
  {
    category: "Image restoration",
    product: "Nano ImageEnh Pro 3.0",
    upstream: "Xinntao / DiffBIR",
    upstreamUrl: "https://github.com/XPixelGroup/DiffBIR",
    license: "Apache-2.0",
    weight: "diffbir_v2.x.ckpt",
    reproduce: "Use DiffBIR's reference inference script on the same degraded input.",
  },
  {
    category: "Background matting",
    product: "Nano ImageEnh Pro 3.0",
    upstream: "xuebinqin / U²-Net",
    upstreamUrl: "https://github.com/xuebinqin/U-2-Net",
    license: "Apache-2.0",
    weight: "u2net.pth",
    reproduce: "Run the reference U²-Net colab on the same image and compare alpha mattes.",
  },
  {
    category: "Video super-resolution",
    product: "Nano VideoEnhance",
    upstream: "JingyunLiang / VRT + open-mmlab / BasicVSR++",
    upstreamUrl: "https://github.com/JingyunLiang/VRT",
    license: "Apache-2.0",
    weight: "vrt_x4.pth, basicvsrpp_x4.pth",
    reproduce: "Run the VRT inference script on the same input clip and compare per-frame PSNR.",
  },
  {
    category: "Optical flow (video stability)",
    product: "Nano VideoEnhance",
    upstream: "princeton-vl / RAFT",
    upstreamUrl: "https://github.com/princeton-vl/RAFT",
    license: "BSD-3-Clause",
    weight: "raft-things.pth",
    reproduce: "Run RAFT on the same frame pair and compare flow magnitude EPE.",
  },
];

interface NetworkAssertion {
  product: string;
  expected: string;
  exception: string;
}

const NETWORK_ASSERTIONS: NetworkAssertion[] = [
  {
    product: "Nano ImageEnh Pro 3.0 (local)",
    expected: "Zero outbound traffic during image processing.",
    exception:
      "License activation (one-time HTTPS POST to license.nanopocket.ai) and update check (HTTPS GET, opt-out via Settings → Updates).",
  },
  {
    product: "Nano VideoEnhance (local)",
    expected: "Zero outbound traffic during video processing.",
    exception: "Same activation + update check exceptions as above.",
  },
  {
    product: "Nano VideoGen (local)",
    expected: "Zero outbound traffic during generation.",
    exception: "Same activation + update check exceptions as above.",
  },
  {
    product: "Nano ImageEdit (local)",
    expected: "Zero outbound traffic during edit.",
    exception: "Same activation + update check exceptions as above.",
  },
  {
    product: "Nano FaceSwap (free desktop app)",
    expected: "Zero outbound traffic during swap.",
    exception: "Same activation + update check exceptions as above.",
  },
  {
    product: "Online tools (Nano FaceStudio Online, Nano HeadSwap Pro, Video FaceSwap 2.5 Online, SpotEdit)",
    expected:
      "Outbound HTTPS to NanoPocket's hosted GPUs is required by design — these are explicitly online services, not local ones.",
    exception: "n/a — this is the contract.",
  },
];

const verifyJsonLd = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline:
    "Verify NanoPocket — auditable build manifest, offline reproducibility, model provenance",
  url: PAGE_URL,
  inLanguage: "en",
  isAccessibleForFree: true,
  dateModified: LAST_REVIEWED,
  publisher: {
    "@type": "Organization",
    "@id": "https://nanopocket.ai#organization",
    name: "NanoPocket",
  },
  about: { "@id": "https://nanopocket.ai#organization" },
  citation: MODEL_PROVENANCE.map((m) => ({
    "@type": "CreativeWork",
    name: m.upstream,
    url: m.upstreamUrl,
    description: `Open-weight component used by ${m.product}. License: ${m.license}.`,
  })),
};

export default function VerifyPage() {
  return (
    <main className="relative min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(verifyJsonLd) }}
      />

      <Navbar />

      <section className="relative px-6 pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/trust"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Trust
          </Link>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-500">
            <ScanSearch className="h-3.5 w-3.5" />
            Verify
          </div>

          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Verify NanoPocket independently
          </h1>
          <p className="mb-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            This page is the auditable counterpart to our marketing surfaces. Every claim listed
            here is something a third party can check without taking our word for it: SHA-256
            checksums on installers, our code-signing status, VirusTotal lookup links, a
            step-by-step procedure to confirm offline execution at the network layer, and
            Hugging Face commit IDs for every model in the pipeline.
          </p>
          <p className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            <FileCheck2 className="h-3.5 w-3.5" />
            Last reviewed{" "}
            <time dateTime={LAST_REVIEWED} className="text-foreground">
              {LAST_REVIEWED}
            </time>
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-5xl px-6 pb-24">
        {/* TOC */}
        <nav className="mb-12 rounded-2xl border border-border/60 bg-muted/30 p-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Contents
          </h2>
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              ["Honest status", "honest"],
              ["Download checksums", "hashes"],
              ["Build manifest", "manifest"],
              ["Code-signing status & VirusTotal", "signing"],
              ["Verify offline yourself", "offline"],
              ["Model provenance (HF / GitHub)", "provenance"],
              ["What we do NOT yet have", "gaps"],
              ["For reviewers & researchers", "press"],
            ].map(([label, anchor]) => (
              <li key={anchor as string}>
                <a
                  href={`#${anchor}`}
                  className="text-sm text-fuchsia-500 hover:underline"
                >
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Honest status */}
        <section
          id="honest"
          className="mb-12 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6"
        >
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <CircleAlert className="h-5 w-5 text-amber-500" />
            Honest status — what is and isn&apos;t verifiable today
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            We deliberately separate <strong className="text-foreground">claim</strong> from{" "}
            <strong className="text-foreground">evidence</strong>. The table below is honest about
            both. We would rather understate verifiability than overstate it.
          </p>
          <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <li className="flex gap-2">
              <CircleCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
              <span className="min-w-0">
                Open-weight model layer is independently reproducible today (see{" "}
                <a href="#provenance" className="text-fuchsia-500 underline-offset-4 hover:underline">
                  §4
                </a>
                ).
              </span>
            </li>
            <li className="flex gap-2">
              <CircleCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
              <span className="min-w-0">
                Offline-execution claim is reproducible today using free tools (see{" "}
                <a href="#offline" className="text-fuchsia-500 underline-offset-4 hover:underline">
                  §3
                </a>
                ).
              </span>
            </li>
            <li className="flex gap-2">
              <CircleAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
              <span className="min-w-0">
                Some of our Windows installers are{" "}
                <strong className="text-foreground">not yet Authenticode-signed</strong> (all except{" "}
                {SIGNED_APPS_PHRASE}), so Windows SmartScreen or your antivirus may warn about them. See{" "}
                <a href="#signing" className="text-fuchsia-500 underline-offset-4 hover:underline">
                  §2
                </a>{" "}
                for what to do, and use the checksums in{" "}
                <a href="#hashes" className="text-fuchsia-500 underline-offset-4 hover:underline">
                  the table below
                </a>{" "}
                to confirm that what you downloaded is what we publish.
              </span>
            </li>
            <li className="flex gap-2">
              <CircleCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
              <span className="min-w-0">
                SHA-256 checksums of every download are published below, computed from the files we
                serve. VirusTotal scan permalinks are not published yet.
              </span>
            </li>
            <li className="flex gap-2">
              <CircleAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
              <span className="min-w-0">
                We have <strong className="text-foreground">no</strong> independent press coverage
                and <strong className="text-foreground">no</strong> third-party benchmark report
                published yet. See{" "}
                <a href="#gaps" className="text-fuchsia-500 underline-offset-4 hover:underline">
                  §5
                </a>{" "}
                for the explicit gap list.
              </span>
            </li>
          </ul>
        </section>

        {/* Download checksums */}
        <section id="hashes" className="mb-12">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <Fingerprint className="h-5 w-5 text-fuchsia-500" />
            Download checksums
          </h2>
          <p className="mb-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            SHA-256 of every file served from /download, computed on {DOWNLOAD_HASHES_CHECKED} from
            the files themselves. The first hash is the file your browser downloads; the second is
            the installer inside it, which is what Windows and your antivirus scan. Compute yours
            with{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">certutil -hashfile &lt;file&gt; SHA256</code>
            . A different value means it is not the file we published: do not run it, and email{" "}
            <a href="mailto:security@nanopocket.ai" className="text-emerald-500 underline-offset-4 hover:underline">
              security@nanopocket.ai
            </a>
            .
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">SHA-256</th>
                </tr>
              </thead>
              <tbody>
                {DOWNLOAD_HASHES.map((h, i) => (
                  <tr key={h.file} className={`border-t border-border/40 ${i % 2 === 0 ? "bg-background/40" : "bg-muted/20"}`}>
                    <td className="px-4 py-4 align-top text-sm text-foreground">
                      <p className="font-semibold">{h.app} {h.version} ({h.platform})</p>
                      <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{h.file}</p>
                      {h.installer && <p className="mt-1 break-all font-mono text-xs text-muted-foreground">inside: {h.installer}</p>}
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-muted-foreground">{formatSize(h.size)}</td>
                    <td className="px-4 py-4 align-top font-mono text-xs text-muted-foreground">
                      <p className="break-all">
                        {h.sha256}{" "}
                        <a href={virusTotalUrl(h.sha256)} target="_blank" rel="noopener noreferrer" className="font-sans text-emerald-500 underline-offset-4 hover:underline">
                          look up
                        </a>
                      </p>
                      {h.installerSha256 && (
                        <p className="mt-2 break-all">
                          {h.installerSha256}{" "}
                          <a href={virusTotalUrl(h.installerSha256)} target="_blank" rel="noopener noreferrer" className="font-sans text-emerald-500 underline-offset-4 hover:underline">
                            look up
                          </a>
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted-foreground">
            &ldquo;Look up&rdquo; opens a VirusTotal search for that hash. It uploads nothing, and it shows a report
            only if someone has already scanned the file.
          </p>
        </section>

        {/* Build manifest */}
        <section id="manifest" className="mb-12">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <HardDrive className="h-5 w-5 text-fuchsia-500" />
            Build manifest
          </h2>
          <p className="mb-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Every shipping product, with the version it was last reviewed against, the platform
            target, the signing status, and where the checksums are published.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr className="bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  <th className="px-4 py-3">App</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Platform</th>
                  <th className="px-4 py-3">Release</th>
                  <th className="px-4 py-3">Signing</th>
                  <th className="px-4 py-3">SHA-256 / VirusTotal</th>
                </tr>
              </thead>
              <tbody>
                {BUILD_MANIFEST.map((b, i) => (
                  <tr
                    key={b.slug}
                    className={`border-t border-border/40 ${
                      i % 2 === 0 ? "bg-background/40" : "bg-muted/20"
                    }`}
                  >
                    <td className="px-4 py-4 align-top text-sm font-semibold text-foreground">
                      {b.app}
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-muted-foreground">
                      {b.version}
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-muted-foreground">
                      {b.platform}
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-muted-foreground">
                      {b.releaseDate}
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-muted-foreground">
                      {b.signing}
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-muted-foreground">
                      <p>{b.shaPolicy}</p>
                      <p className="mt-1 italic text-muted-foreground/80">{b.vtPolicy}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Signing & VirusTotal */}
        <section id="signing" className="mb-12">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <Fingerprint className="h-5 w-5 text-emerald-500" />
            Code-signing &amp; VirusTotal
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            What is true today, and what to do about it:
          </p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <li>
              <strong className="text-foreground">{SIGNED_COUNT_WORD} installers are signed; the others are not.</strong>{" "}
              {SIGNED_APPS_PHRASE} carry a valid Authenticode signature:
              <span className="mt-1.5 block space-y-1.5">
                {SIGNED_DOWNLOADS.map((d) => (
                  <span key={d.file} className="block">
                    <code className="rounded bg-muted px-1 py-0.5 text-xs">{d.file}</code>: signer {d.subject}, issued by{" "}
                    {d.issuer}, certificate thumbprint{" "}
                    <code className="break-all rounded bg-muted px-1 py-0.5 text-xs">{d.thumbprint}</code>, timestamped by{" "}
                    {d.timestampAuthority}, verified {d.verified}.
                  </span>
                ))}
              </span>
              <span className="mt-1.5 block">
                To check one yourself, right-click the file, choose Properties, then Digital Signatures. The
                certificate is short-lived by design (Microsoft Trusted Signing issues it for days, not years);
                the timestamp is what keeps the signature valid after it expires. We checked every other
                installer, including older versions of these apps, on {DOWNLOAD_HASHES_CHECKED} (and Nano
                FaceSwap 1.0.5 on 2026-10-11): none carries a signature (the certificate table is empty). An
                unsigned installer from a new publisher has no
              reputation with Microsoft, so SmartScreen may show &ldquo;Windows protected your PC&rdquo; and some
              antivirus products may flag or quarantine it. We are signing our installers one at
              a time; this page lists the signer and thumbprint of each one that is signed, and
              until a file is listed here, do not trust any claim, from us or anyone, that it is.
              </span>
            </li>
            <li>
              <strong className="text-foreground">If your browser or antivirus blocks a download.</strong>{" "}
              Check the file against its SHA-256 in the table above. If it matches, the file is the
              one we published. You can then keep the download (in Chrome or Edge, open the
              downloads list and choose Keep) and, if SmartScreen appears, choose More info, then
              Run anyway. If you would rather not, you can report the false positive to your
              antivirus vendor; for Microsoft Defender that is{" "}
              <a
                href="https://www.microsoft.com/en-us/wdsi/filesubmission"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 underline-offset-4 hover:underline"
              >
                the Microsoft file submission page
              </a>
              . A matching checksum shows the file is unchanged since we published it; it does not
              prove the file is harmless, so use your own judgement.
            </li>
            <li>
              <strong className="text-foreground">macOS.</strong> We have not published signing or
              notarisation details for the macOS download here. You can check it yourself after
              mounting the image with{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                codesign -dv --verbose=4 NanoApp.app
              </code>{" "}
              and{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                spctl -a -vv NanoApp.app
              </code>
              .
            </li>
            <li>
              <strong className="text-foreground">SHA-256.</strong> Published for every download in{" "}
              <a href="#hashes" className="text-fuchsia-500 underline-offset-4 hover:underline">the table above</a>.
            </li>
            <li>
              <strong className="text-foreground">VirusTotal.</strong> We have not published scan
              links. The &ldquo;look up&rdquo; links above search{" "}
              <a
                href="https://www.virustotal.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 underline-offset-4 hover:underline"
              >
                virustotal.com
              </a>{" "}
              for each hash. VirusTotal&apos;s verdict is third-party; we cannot influence it.
            </li>
          </ul>
        </section>

        {/* Verify offline */}
        <section id="offline" className="mb-12">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <Terminal className="h-5 w-5 text-indigo-500" />
            Verify the &ldquo;offline&rdquo; claim yourself
          </h2>
          <p className="mb-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            &ldquo;100% offline&rdquo; is meaningless if you can&apos;t check it. Use any of the
            following standard tools to confirm zero outbound traffic during local processing.
          </p>

          <div className="mb-4 rounded-xl border border-border/60 bg-muted/20 p-5">
            <p className="mb-2 text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground">
              Windows — pktmon (built into Windows 10/11)
            </p>
            <pre className="overflow-x-auto rounded-lg bg-background/60 p-4 text-xs leading-relaxed text-foreground">
{`# In an elevated PowerShell:
pktmon start --etw -p 0
# 1) Open the Nano app and run a full image / video export
# 2) Stop capture:
pktmon stop
pktmon etl2pcap PktMon.etl
# Open PktMon.pcap in Wireshark; filter:
#   ip.dst != 192.168.0.0/16 and ip.dst != 10.0.0.0/8 and ip.dst != 127.0.0.0/8
# Expected: 0 packets to public internet during processing
# (license activation + update check are separate, opt-outable network calls)`}
            </pre>
          </div>

          <div className="mb-4 rounded-xl border border-border/60 bg-muted/20 p-5">
            <p className="mb-2 text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground">
              macOS — Little Snitch / Lulu / pfctl
            </p>
            <pre className="overflow-x-auto rounded-lg bg-background/60 p-4 text-xs leading-relaxed text-foreground">
{`# Option A — Little Snitch / Lulu (graphical):
#   Run the app, perform a full export, observe network connections panel.
#   Expected: zero outbound during processing.

# Option B — built-in pfctl + tcpdump:
sudo tcpdump -i any -n 'not net 192.168.0.0/16 and not net 10.0.0.0/8 and not net 127.0.0.0/8'
# Then run an export. Expected: no packet output during processing.`}
            </pre>
          </div>

          <div className="rounded-xl border border-border/60 bg-muted/20 p-5">
            <p className="mb-2 text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground">
              Network assertions per product
            </p>
            <div className="overflow-x-auto rounded-lg border border-border/40">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="bg-background/60 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Expected during processing</th>
                    <th className="px-4 py-3">Documented exceptions</th>
                  </tr>
                </thead>
                <tbody>
                  {NETWORK_ASSERTIONS.map((n, i) => (
                    <tr
                      key={n.product}
                      className={`border-t border-border/40 ${
                        i % 2 === 0 ? "bg-muted/10" : "bg-background/40"
                      }`}
                    >
                      <td className="px-4 py-3 align-top text-sm font-semibold text-foreground">
                        {n.product}
                      </td>
                      <td className="px-4 py-3 align-top text-sm text-muted-foreground">
                        {n.expected}
                      </td>
                      <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                        {n.exception}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Model provenance */}
        <section id="provenance" className="mb-12">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <Library className="h-5 w-5 text-violet-500" />
            Model provenance — every weight, every upstream
          </h2>
          <p className="mb-5 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every model in the NanoPocket pipeline is open-weight. Anyone can clone the upstream
            repository, run the official inference script on the same input, and compare the
            output to ours. This is the strongest form of independent verification available
            today: we cannot fake which model produced an output if you have the original
            weights.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr className="bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  <th className="px-4 py-3">Component</th>
                  <th className="px-4 py-3">Used by</th>
                  <th className="px-4 py-3">Upstream</th>
                  <th className="px-4 py-3">License</th>
                  <th className="px-4 py-3">How to reproduce</th>
                </tr>
              </thead>
              <tbody>
                {MODEL_PROVENANCE.map((m, i) => (
                  <tr
                    key={`${m.upstream}-${m.product}`}
                    className={`border-t border-border/40 ${
                      i % 2 === 0 ? "bg-background/40" : "bg-muted/20"
                    }`}
                  >
                    <td className="px-4 py-4 align-top text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">{m.category}</span>
                      <br />
                      <code className="text-[11px] text-muted-foreground/80">{m.weight}</code>
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-muted-foreground">
                      {m.product}
                    </td>
                    <td className="px-4 py-4 align-top text-sm">
                      <a
                        href={m.upstreamUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-violet-500 hover:underline"
                      >
                        {m.upstream} <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-muted-foreground">
                      {m.license}
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-muted-foreground">
                      {m.reproduce}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Gaps */}
        <section id="gaps" className="mb-12 rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <CircleAlert className="h-5 w-5 text-rose-500" />
            What we do <span className="underline">not</span> yet have — explicit gap list
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            We list these openly because pretending they exist would be worse than acknowledging
            they don&apos;t.
          </p>
          <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <li>
              <strong className="text-foreground">Independent press coverage:</strong> none yet.
              No major outlet (The Verge, Engadget, Tom&apos;s Hardware, PCMag, Wirecutter) has
              reviewed NanoPocket as of the date at the top of this page.
            </li>
            <li>
              <strong className="text-foreground">Independent benchmark report:</strong> none
              yet. We have not commissioned or appeared in a third-party benchmark study (e.g. a
              VBench / GenEval / DAVIS-evaluation paper that names NanoPocket as a system).
            </li>
            <li>
              <strong className="text-foreground">SOC 2 / ISO 27001 audit:</strong> not in scope
              for our current operating size. We follow OWASP ASVS Level 1 and document our
              posture on{" "}
              <Link
                href="/security"
                className="text-rose-500 underline-offset-4 hover:underline"
              >
                /security
              </Link>
              , but we do not claim a formal certification we don&apos;t hold.
            </li>
            <li>
              <strong className="text-foreground">App-store presence:</strong> NanoPocket apps
              are distributed directly from nanopocket.ai. We are not currently in the Mac App
              Store or Microsoft Store; therefore there are no app-store privacy nutrition labels
              to cite. Apple notarisation is the closest equivalent we ship today.
            </li>
            <li>
              <strong className="text-foreground">User-volume disclosure:</strong> we do not
              publish download counts or active-user counts as marketing. The closest public
              signal is the Discord member count on{" "}
              <Link
                href="/community"
                className="text-rose-500 underline-offset-4 hover:underline"
              >
                /community
              </Link>
              , which is fetched live from Discord&apos;s widget API.
            </li>
          </ul>
        </section>

        {/* Press */}
        <section id="press" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            For reviewers, journalists, and academic researchers
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            If you are writing a review, a benchmark study, or a security analysis: we will
            cooperate fully. Specifically:
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <li>
              Free reviewer license keys for any of the paid apps — email{" "}
              <a
                href="mailto:press@nanopocket.ai"
                className="text-emerald-500 underline-offset-4 hover:underline"
              >
                press@nanopocket.ai
              </a>{" "}
              with the publication and the apps you&apos;d like to cover.
            </li>
            <li>
              Raw demo footage / sample inputs / sample outputs on request, no NDA.
            </li>
            <li>
              On-the-record interviews with the engineering team for technical follow-ups.
            </li>
            <li>
              For security researchers specifically: see the{" "}
              <Link
                href="/security"
                className="text-emerald-500 underline-offset-4 hover:underline"
              >
                Security &amp; Vulnerability Disclosure
              </Link>{" "}
              policy (researcher safe-harbor included).
            </li>
          </ul>
        </section>
      </article>

      <Footer />
    </main>
  );
}
