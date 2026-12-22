// Image sitemap, served at /sitemap-images.xml.
//
// Format: Google Sitemaps Image extension
// (https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps)
//
// Why we ship a separate image sitemap:
//   1. Google Image Search and Bing Image Search index images far more
//      readily when they are surfaced through a dedicated image sitemap
//      than when they are only discovered via <img> tags during a regular
//      crawl. Image search drives a non-trivial share of visual-LLM
//      citation surfaces (Gemini, ChatGPT vision, Perplexity Image).
//   2. Baidu Image and Sogou Image use the same Google Sitemaps Image
//      extension; we get CJK image discovery for free.
//   3. Listing the images here also gives the Vivid before/after pairs and
//      the Nano FaceStudio Online example outputs a deliberate caption + title,
//      which is the metadata search engines will use for alt text when our
//      original alt text is missing or generic.

const BASE = "https://nanopocket.ai";

interface PageImageGroup {
  page: string;
  images: Array<{
    src: string;
    title: string;
    caption: string;
    license?: string;
  }>;
}

import { IMAGE_EDIT_EXAMPLES, IMAGE_EDIT_OG } from "@/lib/image-edit-examples";
import { FACE_STUDIO_OG, SHOWCASE_IMAGES } from "@/lib/face-studio-showcase";

const LICENSE = `${BASE}/terms`;

const SE2 = `${BASE}/spotedit2/media`;
/** Results shown on the free feature pages (SpotEdit 2.0, stock photo + AI-made reference pictures). */
const FREE_PAGE_IMAGES: PageImageGroup[] = [
  {
    page: `${BASE}/free-ai-hairstyle-changer`,
    images: [
      ["lead", "Original photo before a hairstyle change"],
      ["lead_hs_bob", "AI hairstyle changer: sleek chin-length bob, face and background unchanged"],
      ["lead_hs_curls", "AI hairstyle changer: big natural curls on the same photo"],
      ["lead_hs_braids", "AI hairstyle changer: long box braids on the same photo"],
      ["lead_hs_pixie", "AI hairstyle changer: short platinum pixie cut on the same photo"],
      ["lead_h_pink", "AI hair colour changer: pastel pink hair"],
      ["lead_h_blue", "AI hair colour changer: electric blue hair"],
      ["lead_h_platinum", "AI hair colour changer: platinum blonde hair"],
      ["group_hair", "Hair colour changed for one person in a group photo"],
    ].map(([n, t]) => ({ src: `${SE2}/${n}.webp`, title: t, caption: t, license: LICENSE })),
  },
  {
    page: `${BASE}/free-ai-background-changer`,
    images: [
      ["lead_b_paris", "AI background changer: the same woman moved to Paris from a reference photo"],
      ["lead_b_kyoto", "AI background changer: the same woman moved to Kyoto from a reference photo"],
      ["lead_n_base", "AI background changer: brick wall with a pink neon sign, described in words"],
      ["man_gold", "AI relight: golden-hour light on a portrait"],
      ["woman_snow", "AI relight: the same street turned to winter with snow"],
      ["paris_blue", "AI sky replacement: grey sky changed to clear blue"],
    ].map(([n, t]) => ({ src: `${SE2}/${n}.webp`, title: t, caption: t, license: LICENSE })),
  },
];

const IMAGE_GROUPS: PageImageGroup[] = [
  ...FREE_PAGE_IMAGES,
  {
    page: `${BASE}/image-edit`,
    images: [
      {
        src: `${BASE}${IMAGE_EDIT_OG.src}`,
        title: "SpotEdit: edit photos by describing the change",
        caption: IMAGE_EDIT_OG.alt,
        license: LICENSE,
      },
      ...IMAGE_EDIT_EXAMPLES.flatMap((e) => [
        {
          src: `${BASE}${e.after}`,
          title: `${e.toolName} example, after: ${e.prompt}`,
          caption: `${e.alt} (after). Source photo: ${e.credit.title}, ${e.credit.license}.`,
          license: e.credit.url,
        },
        {
          src: `${BASE}${e.before}`,
          title: `${e.toolName} example, before`,
          caption: `${e.alt} (before). Source photo: ${e.credit.title}, ${e.credit.license}.`,
          license: e.credit.url,
        },
      ]),
    ],
  },
  {
    page: `${BASE}/face-swap`,
    images: [
      {
        src: `${BASE}/images/vivid/gemini-after.jpg`,
        title: "NanoFace Vivid — Gemini face restored",
        caption:
          "Identity-locked face-detail restoration of an over-smoothed Gemini 2.5 Flash Image (Nano Banana) portrait, produced by NanoPocket NanoFace Vivid.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/vivid/gemini-before.jpg`,
        title: "Over-smoothed AI face from Gemini (before)",
        caption:
          "Reference: an over-smoothed AI portrait produced by Gemini 2.5 Flash Image, before NanoFace Vivid restoration.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/demos/faceswap-after.jpg`,
        title: "Nano FaceStudio Online — diffusion identity result",
        caption:
          "Result from the free in-browser Nano FaceStudio Online demo, showing diffusion identity preservation at full input resolution.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/demos/faceswap-before.jpg`,
        title: "Nano FaceStudio Online — input target",
        caption:
          "Input target image used by the Nano FaceStudio Online demo before the swap.",
        license: LICENSE,
      },
    ],
  },
  {
    page: `${BASE}/apps/nanoface-vivid`,
    images: [
      {
        src: `${BASE}/images/vivid/firefly-after.jpg`,
        title: "NanoFace Vivid — Adobe Firefly face restored",
        caption:
          "Identity-locked restoration of an over-smoothed Adobe Firefly portrait, produced by NanoPocket NanoFace Vivid.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/vivid/firefly-before.jpg`,
        title: "Over-smoothed AI face from Adobe Firefly (before)",
        caption:
          "Reference: an over-smoothed AI portrait produced by Adobe Firefly, before NanoFace Vivid restoration.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/vivid/headshot-after.jpg`,
        title: "NanoFace Vivid — restored AI headshot",
        caption:
          "Identity-locked restoration of an over-smoothed AI-generated headshot.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/vivid/headshot-before.jpg`,
        title: "Over-smoothed AI headshot (before)",
        caption: "Reference AI-generated headshot before NanoFace Vivid restoration.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/vivid/product-after.jpg`,
        title: "NanoFace Vivid — product photography face restored",
        caption:
          "Identity-locked restoration of a product-photography portrait, used to fix the plastic AI texture left by cloud face-swap services.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/vivid/faceswap-ex1-after.jpg`,
        title: "NanoFace Vivid — face-swap output restored (example 1)",
        caption:
          "Vivid restoration applied to a face-swap output from a third-party tool, restoring skin texture without identity drift.",
        license: LICENSE,
      },
      {
        src: `${BASE}/images/vivid/faceswap-ex2-after.jpg`,
        title: "NanoFace Vivid — face-swap output restored (example 2)",
        caption:
          "Second example of Vivid restoration applied to a face-swap output from a third-party tool.",
        license: LICENSE,
      },
    ],
  },
  {
    page: `${BASE}/faceswap-pro`,
    images: [
      {
        src: `${BASE}/faceswap-pro/media/beige4_out.webp`,
        title: "Nano FaceSwap Pro 1.0: new faces in a group photo",
        caption: "Four people in beige clothes, with new faces made by FaceSwap Pro; hair, pose and light are the photo's own",
        license: LICENSE,
      },
    ],
  },
  {
    page: `${BASE}/face-studio`,
    images: [
      {
        src: `${BASE}${FACE_STUDIO_OG.src}`,
        title: "Nano FaceStudio Online: swap every face, keep everything else",
        caption: FACE_STUDIO_OG.alt,
        license: LICENSE,
      },
      ...SHOWCASE_IMAGES.map(({ image, title }) => ({
        src: `${BASE}${image.src}`,
        title: `Nano FaceStudio Online: ${title}`,
        caption: image.alt,
        license: LICENSE,
      })),
    ],
  },
  {
    page: `${BASE}/facestudio-v`,
    images: [
      {
        src: `${BASE}/images/facestudio-v/og-facestudio-v.jpg`,
        title: "Video FaceSwap Online: a man in a denim shirt, before and after his face is replaced",
        caption: "Frame from a studio-light clip before and after the face is replaced. AI-generated test render.",
        license: LICENSE,
      },
      {
        src: `${BASE}/facestudio-v/media/man_smile_poster.jpg`,
        title: "Video FaceSwap Online: face swap, smiling man",
        caption: "Result frame of a face swap on a smiling man in studio light. AI-generated test render.",
        license: LICENSE,
      },
      {
        src: `${BASE}/facestudio-v/media/park_poster.jpg`,
        title: "Video FaceSwap Online: face swap outdoors",
        caption: "Result frame of a face swap on a woman in a park; hair, head shape and expression are kept. AI-generated test render.",
        license: LICENSE,
      },
      {
        src: `${BASE}/facestudio-v/media/h3_blackman_poster.jpg`,
        title: "Video FaceSwap Online: head swap",
        caption: "Result frame of a head swap: new face, hair and head shape. AI-generated test render.",
        license: LICENSE,
      },
      {
        src: `${BASE}/facestudio-v/media/presenter_poster.jpg`,
        title: "Video FaceSwap Online: face swap in a wide shot",
        caption: "Result frame of a face swap on a presenter at a desk; the coat and the room are untouched. AI-generated test render.",
        license: LICENSE,
      },
      {
        src: `${BASE}/facestudio-v/media/portrait_poster.jpg`,
        title: "Video FaceSwap Online: studio portrait",
        caption: "Result frame of a face swap on a front-facing studio portrait. AI-generated test render.",
        license: LICENSE,
      },
    ],
  },
  {
    page: `${BASE}/`,
    images: [
      {
        src: `${BASE}/og-image.jpg`,
        title: "NanoPocket — Local AI Creative Suite",
        caption:
          "Open Graph image for NanoPocket: free in-browser AI face swap and a local AI creative suite for Windows and macOS.",
        license: LICENSE,
      },
    ],
  },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildXml(): string {
  const urls = IMAGE_GROUPS.map((group) => {
    const images = group.images
      .map((img) => {
        const license = img.license ? `\n      <image:license>${escapeXml(img.license)}</image:license>` : "";
        return `    <image:image>
      <image:loc>${escapeXml(img.src)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>${license}
    </image:image>`;
      })
      .join("\n");

    return `  <url>
    <loc>${escapeXml(group.page)}</loc>
${images}
  </url>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

export function GET() {
  return new Response(buildXml(), {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}

export const dynamic = "force-static";
export const revalidate = 3600;
