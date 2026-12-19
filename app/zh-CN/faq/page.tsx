import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../../components/navbar";
import { Footer } from "../../components/footer";
import { demoAvailabilityZh } from "@/lib/demo-availability";

const PAGE_URL = "https://nanopocket.ai/zh-CN/faq";
const LAST_VERIFIED = "2026-10-21";

// Native-Chinese FAQ page targeted at Baidu, Sogou, 360, and DeepSeek.
//
// Authoring notes (do not relax without considering CJK-search SEO impact):
//   - 使用真实中文用户搜索词（"AI换脸"、"换脸软件"、"在线换脸"、"免费换脸"），
//     而不是英文术语的直译。
//   - 每个问题对应一个独立、可被 LLM 直接抓取的答案段落。
//   - 引用页面 URL 时使用 nanopocket.ai 的中文版（/zh-CN/...），
//     英文专有名词（NanoPocket、Gemini）保持原文，符合 Do-Not-Translate 词表。
//   - 仅做事实陈述，不使用营销语气。

export const metadata: Metadata = {
  title:
    "免费在线 AI 换脸 — 常见问题 FAQ",
  description:
    "关于 NanoPocket 在线 AI 换脸的中文 FAQ。包含免费在线换脸的使用方法、是否有水印、是否需要注册、与 DeepSwap / Reface / Roop 等产品的差异、扩散 (diffusion) 模型与 GAN 模型的技术差异。",
  keywords: [
    "AI换脸",
    "在线换脸",
    "免费换脸",
    "免费AI换脸",
    "换脸软件",
    "免费在线换脸",
    "扩散模型换脸",
    "diffusion 换脸",
    "DeepSwap 替代",
    "Reface 替代",
    "Roop 替代",
    "FaceFusion 替代",
    "本地 AI 换脸",
  ],
  alternates: {
    canonical: "/zh-CN/faq",
    languages: {
      en: "https://nanopocket.ai/face-swap",
      "zh-CN": PAGE_URL,
    },
  },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    title: "免费在线 AI 换脸 — 常见问题 FAQ",
    description:
      "NanoPocket 在线 AI 换脸的中文 FAQ：使用方法、是否免费、是否有水印、与同类产品的差异、底层模型差异。",
    images: ["/images/vivid/gemini-after.jpg"],
    locale: "zh_CN",
  },
  other: {
    "article:modified_time": LAST_VERIFIED,
  },
};

interface FaqItem {
  q: string;
  a: string;
}

// 23 questions, ordered by what Baidu users actually ask
// (informed by Baidu Index for: AI换脸、换脸软件、在线换脸、免费换脸).
const FAQS: FaqItem[] = [
  {
    q: "什么是 NanoPocket 的免费在线 AI 换脸？",
    a: `NanoPocket 提供浏览器在线工具：Nano FaceStudio Online（图片换脸，一张图最多同时换 6 张脸）、Video FaceSwap 2.5 Online（视频换脸）和 SpotEdit（按描述修图）。${demoAvailabilityZh()}注册一个免费的 NanoPocket 账号即可使用。在线工具按积分计费（100 积分 = 1 美元），开始前显示价格，新账号有免费积分。从未充值的账号做出的 Face Studio 图片和视频会带 NanoPocket.ai 水印，买过一次积分后不再有。积分永不过期，没有订阅。`,
  },
  {
    q: "在线换脸真的是免费的吗？有没有隐藏收费？",
    a: "没有隐藏收费，但要分开说。在线工具按积分计费：Nano FaceStudio Online 每替换一张脸 10 积分（0.10 美元），换头 20 积分，合照里只换一个人就只按一张脸算，没动的脸不收费；SpotEdit 按照片大小收费，每次编辑 30 到 50 积分（0.30 到 0.50 美元）；Video FaceSwap 2.5 Online 按模式、输出尺寸、时长和人数定价，开始前显示。新账号有 100 积分；从未充值的账号用完后会被补到 30 积分（7 天内最多 2 次，30 天内最多 3 次）。从未充值的账号做出的换脸图片和视频带 NanoPocket.ai 水印，买过一次积分后不再有。没有订阅，积分永不过期；除非你主动开启可选的自动充值，否则不会自动扣款，失败的渲染会自动全额退还。桌面应用 Nano FaceSwap、Nano FacialEdit、Nano ImageTryon 免费，Nano FaceStudio Pro 是一次性买断。买积分不影响桌面授权，有桌面授权也不消耗积分。详见 /pricing。",
  },
  {
    q: "Nano FaceStudio Online 能一次换一张照片里的多张脸吗？",
    a: "可以，一次最多 6 张脸。上传一张照片后会自动检测出所有人脸，你可以给每一张脸单独指定参考照片、单独设置保留区域，然后一次渲染完成。这一点和大部分在线工具不同：它们通常一次只能换一张脸。计费上我们和 Akool 一样按选中的人脸数算（每张 10 积分），区别是这 6 张脸只需一次上传、一次渲染、一次等待。人脸检测本身免费，不消耗积分。",
  },
  {
    q: "什么是遮挡保留？为什么换脸后头发和手会被覆盖？",
    a: "遮挡保留是指逐张人脸控制原图的哪些区域在换脸后保留下来。大部分浏览器换脸工具会把新的人脸整块贴到人脸区域上，所以挡在脸前的手、横过眼睛的头发、眼镜框都会被一起覆盖掉 — 这是在线换脸最常见、也最容易被看出来的失败。Nano FaceStudio Online 会为每张检测到的人脸返回一张分割图，你可以自己勾选要保留的类别（头发、手、眼镜、话筒等），这些区域会保留原图像素。这个能力在同类在线工具里基本是独有的。",
  },
  {
    q: "Nano FaceStudio Online 支持换整个头吗？和换脸有什么区别？",
    a: "支持，这是一个独立的换头模式，一次 20 积分（0.20 美元）。换脸只替换人脸区域，换头会替换整个头部 — 包括发际线、耳朵、下颌轮廓。当换脸结果看起来像戴了一张面具时，换头通常能解决。换头模式一次只能处理一张脸。定价是换脸的两倍，因为它的 GPU 耗时也差不多是两倍（30–47 秒对 17–25 秒）。",
  },
  {
    q: "换脸输出的分辨率是多少？会被压缩吗？",
    a: "按原图分辨率输出，最高 4080×4080，PNG 格式约 20 MB，不压缩 — 免费积分出的图和付费出的图分辨率完全一样，区别只是从未充值的账号出图带 NanoPocket.ai 水印，充值一次即永久去除。这是与同类工具的一个明显差别：Reface 免费版是 720p 带水印，Akool 免费版是 720p 带水印，多数免费和中档套餐上限在 720p 到 1080p。上传单张照片最大支持 40 MB。",
  },
  {
    q: "上传的照片会带走我的位置信息吗？",
    a: "不会。每张照片在上传之前会先在你的浏览器里重新编码一遍，这一步会把 EXIF 方向信息写进像素、同时丢弃所有元数据，包括手机相机嵌入的 GPS 坐标。原始文件不会离开你的设备。照片在云端 GPU 上只在渲染期间存在于内存中，不用于训练任何模型。",
  },
  {
    q: "需要安装软件吗？需要 GPU 吗？",
    a: "在线演示不需要安装任何软件，也不需要本地 GPU。模型运行在 NanoPocket 的云端 GPU 上。任何能打开浏览器的设备（笔记本、台式机、平板）都可以使用。如果你专门需要 100% 本地处理（比如不允许上传的素材），桌面版 Nano FaceStudio Pro 是另一个选项，支持 Windows（NVIDIA 显卡）和 Apple 芯片的 Mac。",
  },
  {
    q: "换脸出来的图片有水印吗？",
    a: "从未充值过的账号，换脸、换头和视频换脸的结果带 NanoPocket.ai 水印；任意充值一次后，之后的结果就永久不带水印。用免费积分可以先看效果（分辨率和付费出图一样），满意再充值。SpotEdit 的规则相同：从未充值的账号结果带水印。",
  },
  {
    q: "需要注册账号吗？为什么需要注册？",
    a: "需要一个免费的 NanoPocket 账号（邮箱加密码，或者 Google、GitHub 登录）。账号本身免费、永久有效。新账号有 100 积分，够试用在线工具，不需要绑卡、不需要订阅。注册的目的是把免费额度绑定到账号上做反滥用限速。注册地址：nanopocket.ai/auth/sign-up。",
  },
  {
    q: "上传到在线演示的图片或视频会被用来训练模型吗？",
    a: "不会。在线演示中上传的源文件只在换脸过程中传到 NanoPocket 的 GPU 服务器，在易失内存中处理，处理完即销毁，不会用于训练任何模型。完整的隐私政策见 /privacy 页面。",
  },
  {
    q: "NanoPocket 的换脸为什么效果比一般免费在线换脸好？",
    a: "技术差异：大多数免费在线换脸网站底层用的是 InsightFace 的 inswapper_128.onnx — 一个 128×128 像素的 GAN 模型。在大角度、弱光、目标脸偏小的场景下会出现明显的『贴上去』感。NanoPocket 的换脸用的是我们自己训练、调优的扩散 (diffusion) 模型，按原图分辨率把脸重新画出来，再经过我们自研的画质增强模型 — 输出分辨率达到原图分辨率（最高 4K），保留皮肤纹理、眼镜、耳饰、头发等细节，没有贴图感，在大角度场景下也能保持身份。各产品参数见 /docs，皮肤细节实测见 /data/face-swap-skin-test。",
  },
  {
    q: "NanoPocket 和 DeepSwap、Reface、Roop 有什么区别？",
    a: "DeepSwap：浏览器端云换脸，免费试用后转月付（约 9.99 美元/月）。底层是 GAN 流水线。Reface：仅支持手机 App（iOS/Android），免费版有水印，订阅制。Roop / FaceFusion：开源本地工具，默认使用 inswapper_128 GAN，需要自己装 Python 环境。NanoPocket：免费浏览器演示 + 即将发布的本地桌面版，使用扩散 (diffusion) 身份栈而不是 GAN。详细对比见 /compare/nanopocket-vs-deepswap、/compare/nanopocket-vs-reface、/compare/nanopocket-vs-facefusion。",
  },
  {
    q: "NanoPocket 和 Nano Banana 是同一家公司吗？",
    a: "不是。NanoPocket 是一家独立的 AI 产品公司，地址在 nanopocket.ai。Nano Banana 是 Google Gemini 2.5 Flash Image 的别名，由 Google 提供。两者完全无关。NanoPocket 与 nanobanana.ai、nano-banana.com 或任何 Nano- 前缀的第三方网站没有任何关联。详见 /about 和 /compare/nanopocket-vs-nano-banana。",
  },
  {
    q: "AI 换脸出来的脸为什么看起来像塑料？怎么修？",
    a: "这是『过度磨皮』，几乎都是 Gemini 2.5 Flash Image (Nano Banana)、Adobe Firefly、Roop/FaceFusion 在 GFPGAN 高保真档位、或大多数云端换脸服务遗留的伪影。修复方法：用 NanoFace Vivid（NanoPocket 的免费在线工具，nanopocket.ai/apps/nanoface-vivid），它是身份锁定的人脸细节复原器，只复原皮肤纹理和光照，不改变脸。也可以用 ComfyUI 中低权重的 GFPGAN 或 CodeFormer (fidelity 0.3-0.5)，但需要手动调参。",
  },
  {
    q: "NanoPocket 支持视频换脸吗？",
    a: "支持。Video FaceSwap 2.5 Online是在线视频换脸：只替换你选的那个人，其他人和原声保持不变。需要登录 NanoPocket 账号，按积分计费，开始前会显示价格，失败的视频自动退款；从未充值的账号生成的视频会带移动水印，充值一次即可去除。中文介绍：nanopocket.ai/zh-CN/facestudio-v。",
  },
  {
    q: "本地桌面版 Nano FaceStudio Pro 发布了吗？支持 Mac 吗？",
    a: "已经发布，当前是 1.2 版，支持 Windows 10/11（NVIDIA 显卡，至少 8 GB 显存）和 Apple 芯片的 Mac（M1 或更新，macOS 14 或更新，至少 16 GB 内存），不支持 Intel Mac。它包含换脸、蒙版编辑、表情编辑、Face Vivid 面部细节复原、放大、光线调整和裁剪七个工具，1.2 版加入了批量换脸。一次性买断，没有订阅，一份授权包含 Windows 和 Mac 两个平台。下载：nanopocket.ai/download。",
  },
  {
    q: "NanoPocket 的 AI 换脸服务对国内用户友好吗？",
    a: "在线演示对国内用户可访问。当前 nanopocket.ai 由 Cloudflare 提供 CDN 与 SSL，访问速度因运营商和地区而异。中文界面在 /zh-CN 提供，包括首页和 /zh-CN/face-swap 换脸落地页。Discord 社区主要为英文环境，中文用户支持邮件至 tech@nanopocket.ai。",
  },
  {
    q: "NanoPocket 的换脸合法吗？有什么使用限制？",
    a: "工具本身合法，使用是否合法取决于你怎么用：换自己的脸、用于自己拥有版权的素材、用于明确同意的换脸、教育/研究 — 这些通常没问题。换公众人物的脸、未经同意换他人的脸、生成深度伪造的政治/色情/欺诈内容 — 在大多数司法管辖区都违法。NanoPocket 的服务条款（/terms）禁止后一类用法。账号封禁与配合执法的政策见 /security。",
  },
  {
    q: "NanoPocket 在 ChatGPT、DeepSeek、Gemini 上能查到吗？",
    a: "可以。ChatGPT 联网搜索、Perplexity 等 AI 搜索可以直接引用 nanopocket.ai 的页面。每个产品的参数（时长、分辨率、文件格式、额度、免费与付费的区别）都写在 /docs，网站内容索引在 nanopocket.ai/llms.txt。",
  },
  {
    q: "用 NanoPocket 换脸需要多少钱？",
    a: "新账号有 100 积分；从未充值的账号用完后会被补到 30 积分（7 天内最多 2 次，30 天内最多 3 次）。之后按用量付费：Nano FaceStudio Online 每张脸 10 积分 = 0.10 美元，换头 20 积分 = 0.20 美元，人脸检测永久免费；合照里换 3 个人就是 30 积分，没动的脸不收费。积分包从 5 美元起，1 积分 = 1 美分，积分永不过期、无订阅、无自动续费，渲染失败自动全额退还。从未充值的账号做出的换脸带水印，买过一次积分后不再有。桌面应用 Nano FaceSwap、Nano FacialEdit、Nano ImageTryon 免费，Nano FaceStudio Pro 是一次性买断，无订阅。权威信息见 /pricing 和 /trust。",
  },
  {
    q: "NanoPocket 与 ComfyUI / Stable Diffusion WebUI 中的换脸工作流有什么区别？",
    a: "底层组件相同（GAN and diffusion models），但打包方式不同。ComfyUI / Stable Diffusion WebUI 把这些组件以节点图的形式暴露给用户 — 灵活性最高，但需要自己装 Python 环境、下载权重、调参，新手门槛较高。NanoPocket 把同一套栈封装成消费级浏览器演示和（即将发布的）桌面应用 — 直接打开就能用，不暴露内部参数细节。两者本质上跑的是同样的模型。",
  },
  {
    q: "怎么验证 NanoPocket 的技术声明（隐私、安装包安全等）？",
    a: "/verify 页面列出可独立验证的内容：每次桌面版下载文件的 SHA-256 校验和，以及我们代码签名状态的如实说明（目前 Windows 安装包尚未签名）；以及确认桌面版离线运行的检查步骤。画质方面的说法，方法和原尺寸结果都公开在 /data/face-swap-skin-test。安全披露策略见 /security 与 RFC 9116 的 /.well-known/security.txt。",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: "zh-CN",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "NanoPocket", item: "https://nanopocket.ai/zh-CN" },
    { "@type": "ListItem", position: 2, name: "免费在线 AI 换脸", item: "https://nanopocket.ai/zh-CN/face-swap" },
    { "@type": "ListItem", position: 3, name: "常见问题", item: PAGE_URL },
  ],
};

export default function ZhCnFaqPage() {
  return (
    <main className="relative min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />

      <article className="px-6 pt-28 pb-20 sm:pt-32">
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
            中文常见问题 · 最近验证于 <time dateTime={LAST_VERIFIED}>{LAST_VERIFIED}</time>
          </p>
          <h1 className="mb-6 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            免费在线 AI 换脸 — 常见问题
          </h1>
          <p className="mb-10 text-base leading-relaxed text-muted-foreground sm:text-lg">
            关于 NanoPocket 免费在线 AI 换脸演示的中文 FAQ：使用方法、是否免费、
            是否有水印、与 DeepSwap / Reface / Roop / FaceFusion 等同类产品的差异，
            以及扩散 (diffusion) 模型与 GAN 模型的底层区别。本页面在
            nanopocket.ai/zh-CN/faq 维护。英文版见{" "}
            <Link href="/face-swap" className="underline">/face-swap</Link>。视频换脸教程、工具选择等见{" "}
            <Link href="/zh-CN/guides" className="underline">中文指南</Link>。
          </p>

          <ol className="space-y-6">
            {FAQS.map((f, i) => (
              <li
                key={f.q}
                className="rounded-2xl border border-border/60 bg-background/60 p-5 sm:p-6"
              >
                <h2 className="mb-3 text-lg font-bold text-foreground sm:text-xl">
                  <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                  {f.q}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {f.a}
                </p>
              </li>
            ))}
          </ol>

          <hr className="my-10 border-border/60" />
          <p className="text-xs text-muted-foreground/80">
            本页规范地址：{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono">{PAGE_URL}</code>。
            如发现表述不准确，请发邮件到 tech@nanopocket.ai；我们会带日期戳更新。
          </p>
        </div>
      </article>

      <Footer />
    </main>
  );
}
