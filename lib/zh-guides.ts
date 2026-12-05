/**
 * Chinese guides for the searches Chinese-speaking visitors already make ("AI换脸",
 * "视频换脸", "免费 AI 换脸软件"; Search Console shows impressions at positions 20 to 50).
 * Each one adapts an English guide in lib/blog-posts-video-face-swap.ts under the same slug,
 * and the two link to each other with hreflang. They are written, not machine-translated,
 * and use only the facts on the product pages (/facestudio-v, /pricing): none of them says
 * "no sign-in needed", because the studio needs a free account.
 */

import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_SWAP_CREDITS, HEAD_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { HEADSWAP_PRO_BATCH_MAX, HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_MAX_PEOPLE } from "@/lib/headswap-pro";

export interface ZhGuide {
  /** Same as the English guide's slug, so the pair is easy to map. */
  slug: string;
  title: string;
  description: string;
  date: string;
  keywords: string[];
  content: string;
  cta: { title: string; body: string; href: string; label: string };
  /** False for a guide written for Chinese searches only, with no English post under /blog. */
  english?: boolean;
}

const DATE = "2026-10-21";
const DATE_1030 = "2026-10-30";
const MEDIA = "/facestudio-v/media/xc";

const cta = {
  title: "试试 Video FaceSwap Online 1.1.0",
  body: "上传视频,选择要换的人,开始前先看到价格。视频失败会退还积分,新账号有免费积分。",
  href: "/zh-CN/facestudio-v",
  label: "打开 Video FaceSwap 2.5 Online",
};

export const ZH_GUIDES: ZhGuide[] = [
  {
    slug: "how-to-swap-a-face-in-a-video",
    title: "视频怎么换脸?2026 年分步教程(在线,无需安装)",
    description:
      "在浏览器里用一张参考照片给视频换脸,无需安装:上传视频、添加参考人脸、点选要换的人三个步骤。讲清换脸和换头的区别、按积分计费的费用(10 秒 1080p Fast 约 25 积分)、水印规则,以及怎样得到干净的结果。",
    date: DATE,
    keywords: ["视频换脸", "视频换脸教程", "AI视频换脸软件", "在线视频换脸", "怎么给视频换脸", "视频换脸怎么做"],
    cta,
    content: `## 简短回答

打开 [Video FaceSwap 2.5 Online](/facestudio-v),上传视频,添加一张你想要的人脸照片,点击要替换的那个人,然后开始。只有被选中的人会变,其他人、背景和原声都保持原样。不需要画蒙版,也不需要逐帧处理。

## 你需要准备什么

- **一段视频**:里面有人,最高 1080p,原声会保留。
- **一张参考照片**:清晰、正面、完整露出整张脸的照片。越清晰、越正面,换出来越像。
- **一个免费的 NanoPocket 账号**:新账号有免费积分。
- **使用这张脸的权利**:开始前,工作室会让你确认。

## 三个步骤

1. **上传视频。** 系统会分析视频,找到并跟踪画面里的每一张脸。
2. **添加参考人脸。** 你需要确认自己有权使用这张脸。
3. **选人并得到结果。** 点击要替换的人,只有他会变,细节会被恢复并放大到你选的尺寸。如果画面里有几个人同样突出,系统会把候选人展示给你,由你来选,不会替你猜。

## 换脸还是换头?

| | 换脸 | 换头 |
|---|---|---|
| 替换什么 | 脸 | 整个头:脸、发型和头型 |
| 保留什么 | 发型、头型、表情 | 身体、衣服、背景和其他人 |
| 速度 | 换脸几秒,之后恢复并放大 | 几秒钟的视频需要几分钟 |
| 适合 | 对话、访谈和较长的视频 | 短视频(最长约 12 秒)和换造型 |

拿不准就先用换脸:更快、更便宜,而且保留这个人自己的表情。

## 费用

每个视频按积分计费(100 积分 = 1 美元)。价格由模式、输出尺寸、视频时长和要换的人数决定,开始前就会显示给你。一段 10 秒、1080p、Fast 模式的视频大约 25 积分。

视频失败、被取消或你离开排队,积分都会退还。请求会排队,所以视频可能要等 GPU 轮到它。

从未充值的账号做出的视频会带一个缓慢移动的 NanoPocket 水印。充值一次后,之后做的视频就没有水印了;注册赠送的免费积分不算充值。

## 怎样得到干净的结果

- 参考照片要清晰、正面,不要用截图的截图。
- 视频里的人脸要足够大,能看清楚。
- 光线均匀。在强逆光或镜头眩光里,脸可能会短暂丢失,这些帧会保持原样。
- 手、麦克风和道具挡在脸前是最难的情况。[1.1.0 新增了五个这类案例](/zh-CN/guides/why-face-swaps-break-on-hands-profile-turns-and-low-light),但能看清脸仍然效果最好。

## 它会做什么,不会做什么

- 没有你对参考人脸使用权的确认,它不会开始。
- 两个人同样突出时,它会让你选。
- 头转到可用角度之外的帧会保持原样,并计入你拿到的报告。
- 在公开的 74 段测试视频里,约二十分之一没有可用的人脸,系统会如实报告,而不是给出一个很差的结果。这些数字只是初步印象,不是基准测试:没有测试人群、体育、口罩或夜景。

## 发布之前

只换你有权使用的脸,没有本人同意,不要发布真人的换脸视频。页面上的示例用的是图库里的模特,并标注为测试渲染。

## 常见问题

**能免费给视频换脸吗?** 新账号有免费积分,可能够做第一个短视频。之后每个视频按积分计费,从未充值的账号做出的视频带水印。想完全免费、没有水印,可以用在自己电脑上运行的免费桌面应用,见[本地换脸还是在线换脸](/zh-CN/guides/local-vs-online-face-swap-privacy-cost-quality)。

**原声会保留吗?** 会。音频原样放回。

**视频里有好几个人怎么办?** 由你选择换谁,其他人不动。

**结果是什么分辨率?** 按你选的尺寸输出,最高 1080p 或 4K。

## 相关文章

- [2026 年视频换脸工具怎么选](/zh-CN/guides/best-video-face-swap-tools-2026-how-to-choose)
- [为什么换脸会在手挡脸、侧脸和暗光下出问题](/zh-CN/guides/why-face-swaps-break-on-hands-profile-turns-and-low-light)
- [本地换脸还是在线换脸](/zh-CN/guides/local-vs-online-face-swap-privacy-cost-quality)`,
  },
  {
    slug: "best-video-face-swap-tools-2026-how-to-choose",
    title: "2026 年视频换脸工具怎么选:七个关键标准",
    description:
      "选视频换脸工具前要看的七个标准:能不能指定换谁、素材里的困难镜头、原声和输出尺寸、水印、订阅还是按积分计费、视频会被上传到哪里、是否要求确认人脸使用权;附哪一类工具适合哪种用途,以及十分钟就能做的公平测试。",
    date: DATE,
    keywords: ["视频换脸工具", "AI视频换脸软件", "视频换脸哪个好", "免费视频换脸", "视频换脸软件对比", "视频换脸无水印"],
    cta,
    content: `## 简短回答

没有"最好"的视频换脸工具,合适与否取决于四件事:你是否需要**选择换谁**、你的素材有多难、视频能不能离开你的电脑,以及你想怎么付费。下面是一份清单,最后把各类工具对应到适合的用途。想看桌面、网页和手机应用的排名,可以看我们的[换脸应用排名](/best-face-swap-app-2026)。

## 清单

### 1. 能选择换谁吗?

多数工具会把找到的脸全换掉。如果视频里不止一个人,这就是问题。要找能点选某个人的工具,并且当两个人同样突出时会询问你,而不是替你猜。还要问:其他人会怎样?他们应当保持原样。

### 2. 你的素材难不难?

用你真正在意的镜头测试,不要用演示片段。最难的情况是:头转到侧脸、手或麦克风挡在脸前、暗光,以及手持晃动的镜头。正面口播很干净的工具,在这几种情况下可能闪烁或糊掉。每种问题长什么样,可以看[为什么换脸会在手挡脸、侧脸和暗光下出问题](/zh-CN/guides/why-face-swaps-break-on-hands-profile-turns-and-low-light)。

### 3. 声音会保留吗?输出多大?

原声应当原样放回,分辨率要达到你的需要。付费之前就看清最大输入和输出尺寸,而不是付完再看。

### 4. 有水印吗?

很多免费档会加一个裁不掉的标记。要看清到底什么能去掉它:订阅、一次性购买,还是充值。在 Video FaceSwap 2.5 Online 上,从未充值的账号做的视频带水印,充值一次后之后的视频就没有。

### 5. 怎么计费?

| 方式 | 适合 | 注意 |
|---|---|---|
| 订阅 | 每周都要换脸 | 不用也在付费、自动续费 |
| 按分钟或按视频的积分 | 偶尔使用 | 开始前要显示价格,失败要退款 |
| 本地应用的一次性授权 | 想长期拥有 | 需要自己的显卡 |
| 免费开源 | 喜欢折腾 | 要花时间配置、没有技术支持 |

### 6. 你的视频去了哪里?

云端工具会把视频上传到别人的 GPU。对一段生日视频无所谓,但涉及保密协议或他人面孔的素材就是问题。本地应用把视频留在你的电脑上。要看隐私政策里写的上传保留多久。

### 7. 它会要求你确认使用权吗?

负责任的工具会让你确认有权使用这张参考人脸,并且不会替你发布结果。如果它从不问,这本身就说明了问题。

## 哪一类工具适合什么用途

- **偶尔换一小段视频,不想装软件:** 按视频计费的在线工具,比如 [Video FaceSwap 2.5 Online](/facestudio-v),价格先显示。
- **保密素材,或者经常换脸:** 本地桌面应用。NanoPocket 的 [Nano FaceSwap](/apps/nano-faceswap) 免费,在 Windows 上用你自己的 NVIDIA 显卡运行,不上传源素材。
- **喜欢折腾、有时间:** FaceFusion、DeepFaceLab 这类开源工具可以在自己电脑上免费运行,代价是自己配置 Python、驱动和参数。
- **手机上随手玩、套模板:** 手机应用最容易上手,但通常对"换谁"和输出质量的控制最少。

## 十分钟就能做的公平测试

1. 选一段有两个人、并且有一个困难镜头的视频(手挡脸,或者转到侧脸)。
2. 每个工具都用同一张清晰、正面的参考照片。
3. 检查:是不是只有选中的人变了?声音还在吗?困难镜头里脸闪不闪?有没有水印,什么能去掉?
4. 对比开始前显示的价格和最后实际扣的钱。

## 我们能说什么,不能说什么

我们可以展示自己的结果:[Video FaceSwap Online 1.1.0 页面](/facestudio-v)上的五个困难镜头前后对比都是真实渲染。我们没有和别的工具做过正面对比测试,所以不声称胜过其中任何一个。我们公布的数字(74 段公开视频,平均与参考脸的相似度 0.65,换脸前是 0.08)是初步印象,不是基准测试。

## 相关文章

- [视频怎么换脸?分步教程](/zh-CN/guides/how-to-swap-a-face-in-a-video)
- [本地换脸还是在线换脸:隐私、成本和效果](/zh-CN/guides/local-vs-online-face-swap-privacy-cost-quality)`,
  },
  {
    slug: "why-face-swaps-break-on-hands-profile-turns-and-low-light",
    title: "为什么换脸会在手挡脸、侧脸和暗光下出问题",
    description:
      "最容易让视频换脸失败的五种镜头:转到侧脸、手挡脸、手臂扫过、暗光侧面、大笑时头歪。每种出什么问题,附真实的前后对比。",
    date: DATE,
    keywords: ["换脸 手挡脸", "换脸 侧脸", "视频换脸 闪烁", "换脸 暗光", "换脸 戴眼镜", "视频换脸 遮挡"],
    cta: {
      ...cta,
      title: "看五段完整的前后对比",
      body: "在 Video FaceSwap Online 1.1.0 页面上拖动查看真实渲染,再用你自己的困难镜头试一试。",
    },
    content: `## 简短回答

视频换脸在正面口播上通常没问题,但会在五类镜头上出问题:转到侧脸、手或物体挡在脸前、手臂扫过脸、昏暗的侧面,以及头歪着、镜头还在晃的画面。[Video FaceSwap Online 1.1.0](/facestudio-v) 就是针对这几种镜头做的。下面说明每种情况容易出什么问题,并展示真实的片段。

## 1. 完整转到侧脸

**容易出的问题:** 头转得很大时,脸大半被遮住,人脸检测丢了脸,新的脸要么从头上"飘"下来,要么糊在脸颊上。

**示例展示的:** 头转了九十度又转回来,戴着眼镜、留着胡子,新的脸在每个角度都稳住,转动时没有闪烁。头转到可用角度之外时,产品会让那些帧保持原样并计入报告,而不是糊掉。

![完整转到侧脸](${MEDIA}/profile_turn_poster.jpg)

## 2. 转开头,再转回镜头

**容易出的问题:** 暗光加侧面,让换脸几乎没有可以依靠的特征,人转向镜头时脸容易滑动。

**示例展示的:** 暗光下的侧面,然后转向镜头,脸始终待在头上。

## 3. 手挡在脸前,还戴着眼镜

**容易出的问题:** 换脸把脸前面的东西也一起涂掉了,包括手和镜框。

**示例展示的:** 手一直在脸的前面,没有被改动。只有能看见的那部分脸被替换,手一离开,整张脸就完整地回来了。

## 4. 手臂扫过脸

**容易出的问题:** 头在转、镜头在抖,同时有东西从脸前扫过,是最难的情况:脸和遮挡物都在动,逐帧的判断彼此对不上。

**示例展示的:** 手臂从脸前扫过,脸不动;遮挡物始终在前面,头在转,手持镜头也在抖。

## 5. 大笑,手在头发里

**容易出的问题:** 每次大笑头都会歪、表情都在变,手碰头发和脸又叠加了一些小遮挡。

**示例展示的:** 手碰着脸和头发,头随着每次大笑歪动,换脸也跟着走。

## 为什么这些镜头难

- **人脸检测是薄弱环节。** 如果某一帧检测丢了脸,换脸就没有可以附着的地方。
- **每一帧都容易错一点点。** 如果每帧各自估计,播放时微小的差别就变成闪烁。
- **遮挡物必须原样留着。** 脸前面的东西必须留在前面,这意味着换脸要知道脸不在哪里。

## 怎样让任何工具有最好的结果

- 用清晰、正面、完整露脸的参考照片。
- 让脸在画面里足够大,能看清。
- 给脸均匀的光线。在强逆光或镜头眩光里,脸可能短暂丢失,这些帧会保持原样。
- 对很短的、想换造型的视频,试试换头,它即使在人脸检测丢了脸时也能跟着头走。
- 如果工具说"没有可用的人脸",请相信它。给出提示比给出一个很差的结果更好。

## 这不能证明什么

这五段是我们因为它们难而挑选的,用 Fast 模式渲染。它们说明困难镜头是可以做好的,但不是基准测试,结果取决于你的素材。在我们公布的 74 段公开视频测试里,约二十分之一没有可用的人脸,系统如实报告了这一点。

## 相关文章

- [视频怎么换脸?分步教程](/zh-CN/guides/how-to-swap-a-face-in-a-video)
- [2026 年视频换脸工具怎么选](/zh-CN/guides/best-video-face-swap-tools-2026-how-to-choose)

五段示例的素材和参考照片来自 Pexels(可免费使用)。被替换的脸属于图库模特,请只换你有权使用的脸。`,
  },
  {
    slug: "local-vs-online-face-swap-privacy-cost-quality",
    title: "本地换脸还是在线换脸:隐私、成本和效果怎么选",
    description:
      "在自己的电脑上换脸,还是在浏览器里换?隐私、成本、硬件和便利性的对比,以及各自适合什么时候用。免费桌面应用在 Windows 上用你自己的 NVIDIA 显卡运行,照片和视频不用上传;在线工作室不用安装,按积分计费,开始前先显示价格。",
    date: DATE,
    keywords: ["本地换脸", "离线换脸", "AI换脸 隐私", "免费换脸软件", "AI换脸 不订阅", "本地AI换脸软件"],
    cta: {
      title: "两种都有",
      body: "免费桌面应用在 Windows 上用你自己的 NVIDIA 显卡运行。在线工作室不用安装,按积分计费,开始前显示价格。",
      href: "/download",
      label: "查看桌面应用",
    },
    content: `## 简短回答

照片或视频必须留在你的电脑上、你经常换脸、或者你不想一直付钱,选**本地**。没有合适的显卡、只是偶尔做一段、或者想用最新最重的模型又不想装任何东西,选**在线**。NanoPocket 两种都有,所以这是两种工作方式的对比,取舍写得明明白白。

## 并排对比

| | 本地(桌面应用) | 在线(浏览器) |
|---|---|---|
| 在哪里运行 | Windows 上用你自己的 NVIDIA 显卡;Nano FaceStudio Pro 也支持 Apple 芯片的 Mac | NanoPocket 的 GPU |
| 你的文件 | 留在你的电脑上,不上传源素材 | 上传并在服务器上处理 |
| 费用 | Nano FaceSwap、Nano FacialEdit、Nano ImageTryon 免费;Nano FaceStudio Pro(照片)和 Nano FaceStudio V Pro(视频)是一次性授权 | 按照片或视频用积分计费,价格先显示;新账号有免费积分 |
| 订阅 | 没有 | 没有 |
| 安装 | 下载、安装、激活授权 | 无需安装 |
| 硬件 | 需要 NVIDIA 显卡;Nano FaceStudio Pro 也可用 Apple 芯片的 Mac | 有浏览器的设备都行 |
| 等待 | 用你自己的 GPU,不排队 | 请求在共享 GPU 上排队 |

## 隐私

用本地应用,照片或视频从你的硬盘读取、再写回你的硬盘,内容本身不需要经过网络。这对保密协议下的素材、他人的照片和任何你不想上传的东西都很重要。

用在线工具,你的文件会被上传、在别人的机器上处理,之后在一段时间后删除。具体多久,请看[隐私政策](/privacy)和工具自己的说明。对一段随手的视频这没问题,对敏感素材就不合适。

## 成本

订阅不管你这个月换没换都要收费。积分按结果计费:在我们的在线视频工作室,一段 10 秒、1080p、Fast 模式的视频大约 25 积分,开始前显示,失败退还。本地应用装好之后每次结果都没有费用,但你需要硬件:一块合适的 NVIDIA 显卡,或用于 Nano FaceStudio Pro 的 Apple 芯片 Mac,才是本地的真正门槛。

## 效果和便利

在线工作室运行我们最重的流程,包括换头和 1080p 或 4K 的扩散人脸增强,也能处理[手挡脸、侧脸](/zh-CN/guides/why-face-swaps-break-on-hands-profile-turns-and-low-light)这样的困难镜头。桌面应用更轻,调到能在一块消费级显卡上运行。我们不声称其中一个永远更好,它们为不同场景而做。

## 你该选哪个?

- **有 NVIDIA 电脑,在意隐私:** 先用免费的本地应用:换脸用 [Nano FaceSwap](/apps/nano-faceswap),人像编辑用 [Nano FacialEdit](/apps/nano-facialedit),虚拟试穿用 [Nano ImageTryon](/apps/nano-imagetryon)。
- **在自己的电脑上经常给视频换脸:** [Nano FaceStudio V Pro](/apps/nano-facestudio-v-pro) 是付费的 Windows 视频应用,有 Fast 和 Best 两种质量,最高 4K。它不含换头。
- **想要最强的工作室、很少使用:** 用 [Video FaceSwap 2.5 Online](/facestudio-v),按视频付费。
- **用 Mac:** [Nano FaceStudio Pro](/apps/nano-facestudio-pro) 可以在 Apple 芯片的 Mac(M1 或更新)上本地给照片换脸;视频请用在线工具。
- **用手机:** 在线工具在任何浏览器里都能用。
- **两个都想要:** 很多人先在线试做,最后的私密工作放在本地。

## 还要知道一点

能让编辑区域以外的每个像素都保持一致的在线照片编辑器 [SpotEdit](/image-edit) 是浏览器产品。桌面版 Nano ImageEdit 是另一个应用,是本地的 GAN and diffusion models 图像生成器,没有这个模式。

## 相关文章

- [视频怎么换脸?分步教程](/zh-CN/guides/how-to-swap-a-face-in-a-video)
- [2026 年视频换脸工具怎么选](/zh-CN/guides/best-video-face-swap-tools-2026-how-to-choose)`,
  },
  {
    slug: "how-to-make-a-face-swap-video-on-your-phone",
    english: false,
    title: "手机上怎么做换脸视频?不用下载 App 的在线教程(2026)",
    description:
      "用手机浏览器给视频换脸:从相册选视频、拍一张参考人脸、点选要换的人。附手机视频的长度和帧率注意事项、费用和水印说明。",
    date: DATE_1030,
    keywords: ["手机换脸视频", "手机视频换脸", "手机怎么做换脸视频", "AI换脸视频怎么做", "视频换脸软件免费", "ai换脸在线使用"],
    cta: { ...cta, href: "/zh-CN/facestudio-v", label: "打开中文介绍页" },
    content: `## 简短回答

不需要装 App。用手机浏览器打开 [Video FaceSwap 2.5 Online](/zh-CN/facestudio-v),登录免费账号,从相册选一段视频,再选一张人脸照片,点一下要换的人,确认价格后开始。做好以后直接下载到手机。

## 开始前准备

- **一个免费的 NanoPocket 账号**:用邮箱或 Google 注册,新账号送 ${SIGNUP_GRANT_CREDITS} 积分。
- **一段视频**:画面里的脸要够大、够清楚。
- **一张参考人脸照片**:正面、光线均匀、整张脸都露出来。可以直接用手机前置摄像头拍一张。
- **使用这张脸的权利**:换别人的脸要先征得本人同意,开始前工作室会让你确认。

## 手机视频要注意的三件事

1. **帧率。** 很多手机默认录 60 帧。时长限制按每秒最多 30 帧来算,所以 60 帧的视频会被当成两倍长。想多换一点时长,录的时候选 30 帧。
2. **时长。** 从未充值过的账号每段最长 5 秒,充值一次后最长 60 秒(换头 12 秒)。超出的部分不会让你白付钱:工作室会截取开头或你选的那一段,并在付费前告诉你。
3. **网络。** 视频文件比较大,上传时尽量连 Wi-Fi。

## 步骤

1. 在手机浏览器打开 nanopocket.ai/facestudio-v,点「打开视频换脸」并登录。工作室界面目前是英文,但按钮很少,照下面做就行。
2. **上传视频**:点上传,从相册选视频。系统会找到并跟踪画面里的每一张脸。
3. **添加参考人脸**:选那张正面照片,勾选确认你有权使用这张脸。
4. **点选要换的人**:多人视频里点一下要换的那个人。两个人同样显眼时,工作室会让你选,不会乱猜。
5. **看价格,开始**:例如 10 秒 1080p 的快速模式大约 25 积分。做好后下载保存。

## 想要更好的效果

- 参考照片越清晰、越正面,换出来越像。
- 脸被话筒、口罩长时间挡住,或者转到完全背对镜头的那几帧,会保持原样。
- 想连发型一起换,选换头模式,适合几秒钟的短镜头。

## 水印和费用

注册送的积分可以先试一段 5 秒以内的视频,这时会带一个缓慢移动的 NanoPocket 水印。充值一次以后做的视频就没有水印,也能用完整时长。每个视频开始前显示价格,失败会退回积分,没有订阅。

## 相关文章

- [视频怎么换脸?分步教程](/zh-CN/guides/how-to-swap-a-face-in-a-video)
- [为什么换脸一转头、一挡手就穿帮](/zh-CN/guides/why-face-swaps-break-on-hands-profile-turns-and-low-light)`,
  },
  {
    slug: "how-to-swap-faces-in-a-group-photo",
    english: false,
    title: `合照怎么换脸?多人照片在线换脸教程(一张最多换 ${FACESTUDIO_MAX_FACES} 张脸)`,
    description:
      `在浏览器里给合照换脸:一张照片最多换 ${FACESTUDIO_MAX_FACES} 张脸,每张脸换成谁由你决定;也可以只换其中一个人,或者连发型一起换头。`,
    date: DATE_1030,
    keywords: ["合照换脸", "多人换脸", "照片换脸", "AI换脸在线", "免费ai换脸", "ai换脸网站", "照片换头"],
    cta: {
      title: "试试 Nano FaceStudio Online",
      body: `上传合照,给每张脸指定新的人脸。注册送免费积分,每张脸 ${FACE_SWAP_CREDITS} 积分。`,
      href: "/face-studio",
      label: "打开照片换脸",
    },
    content: `## 简短回答

打开 [Nano FaceStudio Online](/face-studio),上传合照,系统会找出照片里的每一张脸。给想换的那几张脸各自添加一张参考照片,不想换的留着不动,然后生成。一张照片最多换 ${FACESTUDIO_MAX_FACES} 张脸,输出保持原图分辨率。

## 费用

- 换脸:每张脸 ${FACE_SWAP_CREDITS} 积分。
- 换头(脸和发型一起换):每张 ${HEAD_SWAP_CREDITS} 积分。
- 新账号注册送 ${SIGNUP_GRANT_CREDITS} 积分,够换 ${Math.floor(SIGNUP_GRANT_CREDITS / FACE_SWAP_CREDITS)} 张脸。1 积分 = 0.01 美元,没有订阅,失败自动退回。
- 从未充值过的账号,结果会带 NanoPocket 水印;充值一次即可去除。

## 步骤

1. **上传合照。** 照片越清晰越好,每张脸最好不要太小。
2. **给每张脸指定新的人。** 点照片里的一张脸,添加一张参考照片;可以每张脸用不同的人,也可以只换一个人。
3. **确认有权使用这些脸。** 开始前工作室会让你确认。
4. **生成并下载。** 结果是原图分辨率的 PNG,可以用前后对比查看,用画笔把不想改的地方还原。

## 只想换一个人的头?

如果你想把合照里某一个人的整个头(脸、发型、头型)换掉,而身体、姿势和其他人都不变,用 [Nano HeadSwap Pro](/zh-CN/headswap-pro)。在合照里点选那个人就行,侧脸、仰拍等大角度也能换,每张 ${HEADSWAP_PRO_CREDITS_PER_IMAGE} 积分,一次最多出 4 个结果。自 2026 年 12 月 4 日起默认使用 2.0 模型:新头更像本人,皮肤贴合照片本身的光线和色调,合影里会重建头后的背景、不留旧发型的痕迹;工具里仍可选 1.0,价格相同。想一次换好几个人,用[合影页面](/headswap-pro/group.html),一张照片最多 ${HEADSWAP_PRO_MAX_PEOPLE} 人,每人每次 ${HEADSWAP_PRO_CREDITS_PER_IMAGE} 积分。买过积分的账号还可以用[批量模式](/headswap-pro/batch.html),把同一个头依次换进最多 ${HEADSWAP_PRO_BATCH_MAX} 张照片,每张同样 ${HEADSWAP_PRO_CREDITS_PER_IMAGE} 积分。

## 让结果更自然的小技巧

- 参考照片和合照里的人脸朝向接近时,效果最好。
- 光线差别很大时,换脸后需要在修图软件里调整整体色调。
- 只换你有权使用的脸,不要在未经本人同意的情况下发布。

## 相关文章

- [手机上怎么做换脸视频?](/zh-CN/guides/how-to-make-a-face-swap-video-on-your-phone)
- [本地换脸和在线换脸怎么选](/zh-CN/guides/local-vs-online-face-swap-privacy-cost-quality)`,
  },
];

/** The Chinese guide for an English blog slug, if there is one (for hreflang). */
export function zhGuideFor(slug: string): ZhGuide | undefined {
  return ZH_GUIDES.find((g) => g.slug === slug && g.english !== false);
}
