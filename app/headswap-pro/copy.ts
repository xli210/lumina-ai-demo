import {
  HEADSWAP_PRO_BATCH_MAX as BATCH,
  HEADSWAP_PRO_CREDITS_PER_IMAGE as CREDITS,
  HEADSWAP_PRO_LATEST_NAME as LATEST,
  HEADSWAP_PRO_MAX_PEOPLE as PEOPLE,
  HEADSWAP_PRO_MAX_VARIATIONS as MAX,
  HEADSWAP_PRO_NAME as NAME,
} from "@/lib/headswap-pro";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { SPOTEDIT2_CREDITS_FROM, SPOTEDIT2_CREDITS_MAX, SPOTEDIT2_NAME } from "@/lib/spotedit2";
import { fillCopy } from "@/lib/i18n/page-copy";
import de from "@/messages/pages/de.json";
import es from "@/messages/pages/es.json";
import fr from "@/messages/pages/fr.json";
import ko from "@/messages/pages/ko.json";
import ptBR from "@/messages/pages/pt-BR.json";

/** Head swaps the sign-up grant pays for, quoted in the meta descriptions. */
const FREE_HEADS = Math.floor(SIGNUP_GRANT_CREDITS / CREDITS);

/**
 * Every word on the HeadSwap Pro launch page, in each language it is published in. The page layout lives once,
 * in launch-page.tsx; English is at /headswap-pro and the others at /<locale>/headswap-pro.
 *
 * Product names (Nano HeadSwap Pro, Nano FaceStudio Online, NanoPocket) are never translated. Prices and limits
 * come from lib/headswap-pro.ts, so a change there reaches every language. The tool itself
 * (/headswap-pro/index.html) is translated in the browser by public/i18n/tools.js.
 *
 * ko, es, pt-BR, de and fr live in messages/pages/<locale>.json under "headswap", without the price question.
 */

export type HsLocale = "en" | "zh-CN" | "ja" | "ko" | "es" | "pt-BR" | "de" | "fr";
export const HS_LOCALES: readonly HsLocale[] = ["en", "zh-CN", "ja", "ko", "es", "pt-BR", "de", "fr"];
export const HS_TRANSLATED: readonly HsLocale[] = ["zh-CN", "ja", "ko", "es", "pt-BR", "de", "fr"];

/** Strings the before/after slider shows. "{title}" is replaced with the example's title. */
export interface CompareLabels {
  vsEarlier: string;
  vsOriginal: string;
  originalVsPro: string;
  groupLabel: string;
  newHead: string;
  newHeadAlt: string;
  earlierTag: string;
  originalTag: string;
  resultAlt: string;
  earlierAlt: string;
  originalAlt: string;
  sliderEarlier: string;
  sliderOriginal: string;
}

type Example = { title: string; note: string };

export interface HsCopy {
  metaTitle: string;
  metaDescription: string;
  tagline: string;
  /** The plain words the page answers, said first inside the H1 above the brand name. */
  h1Lead: string;
  kicker: string;
  heroLine: string;
  ctaOpen: string;
  ctaSoon: string;
  watchFilm: string;
  heroNote: string;
  teaserAlt: string;
  statementA: string;
  statementB: string;
  statementBody: string;
  statementTags: string;
  filmKicker: string;
  filmTitle: string;
  filmBadge: string;
  playLabel: string;
  watchOnYouTube: string;
  filmLength: string;
  groupKicker: string;
  groupTitleA: string;
  groupTitleB: string;
  groupIntro: string;
  proofTitleA: string;
  proofTitleB: string;
  proofIntro: string;
  facts: { k: string; v: string }[];
  stepsHeading: string;
  steps: { title: string; body: string }[];
  closeBody: string;
  packsLink: string;
  wantInLink: string;
  faqHeading: string;
  faq: { q: string; a: string }[];
  footerMadeBy: string;
  footerSee: string;
  footerAnd: string;
  footerDesktop: string;
  footerEnd: string;
  /** Said on translated pages: the tool's own screens are in English. Empty in English. */
  toolNote: string;
  /** Batch mode (public/headswap-pro/batch.html): a section after the facts and one more question. */
  batch: { kicker: string; titleA: string; titleB: string; body: string; cta: string; q: string; a: string };
  compare: CompareLabels;
  examples: { occlusion: Example; studio: Example; fiveFriends: Example; huddle: Example };
}

const en: HsCopy = {
  metaTitle: `AI Head Swap Online, Free to Start: ${NAME}`,
  metaDescription:
    `Swap the whole head in a portrait or a group photo: face, hair and head shape come from the new head, and the body, the pose and everyone else stay exactly as they were. Up to ${MAX} variations at a time. ${SIGNUP_GRANT_CREDITS} free credits on sign-up cover ${FREE_HEADS} head swaps.`,
  tagline: "Starring you.",
  h1Lead: "AI head swap online, for photos and group shots",
  kicker: "A NanoPocket original",
  heroLine: "Put any head in any photo, portrait or group shot. The new face, the new hair, the same scene.",
  ctaOpen: "Step on set",
  ctaSoon: "Opening soon",
  watchFilm: "Watch the film on YouTube",
  heroNote: `${CREDITS} credits an image · ${FREE_HEADS} free head swaps when you sign up · a failed swap costs nothing`,
  teaserAlt: "A still from the HeadSwap Pro launch film: a studio portrait before and after the swap",
  statementA: "One new head.",
  statementB: "Any photo.",
  statementBody:
    "Not just the face: the hair and the shape of the head come with it. And everything you did not ask to change stays exactly as it was.",
  statementTags: "Portraits · group shots · mirror selfies · studio work",
  filmKicker: "The film",
  filmTitle: `${NAME}: the launch film`,
  filmBadge: "The launch film · 0:53",
  playLabel: "Play",
  watchOnYouTube: "Watch on YouTube",
  filmLength: "53 seconds",
  groupKicker: "New in HeadSwap Pro",
  groupTitleA: "Pick one head in a crowd.",
  groupTitleB: "Even from below.",
  groupIntro:
    "Our earlier head swap took one face per photo. HeadSwap Pro finds everyone in the photo, you click the one to change, and only that head changes. The same new head is used in both photos below.",
  proofTitleA: "Same photos.",
  proofTitleB: "Better heads.",
  proofIntro:
    "Each result is a single run with default settings and no retouching. Drag the slider, and switch between our earlier head swap and the original photo.",
  facts: [
    { k: "The whole head", v: "Face, hair and head shape all come from the new head, not just the face." },
    { k: `One head, or up to ${PEOPLE}`, v: `Click the one person to recast, or open the group page and give up to ${PEOPLE} people in one photo a new head each, in one go. Everyone you did not pick, and the whole scene, stay exactly as they are.` },
    { k: "Any angle", v: "The new head is rebuilt in the pose of the head it replaces: turned to the side, tilted back, even seen from below." },
    { k: "Several takes", v: `Ask for up to ${MAX} variations in one go and pick the best.` },
    { k: "Full size", v: "The result keeps your photo's resolution. Drop in a big image, get a big image back." },
  ],
  stepsHeading: "Three steps to the premiere",
  steps: [
    { title: "Bring the scene", body: "Upload the photo you want to change. People are found automatically. In a group shot, click the one to recast." },
    { title: "Cast the lead", body: "Upload the new head: a clear, front-facing photo works best. Its face and its hairstyle come along." },
    { title: "Roll", body: `Choose 1 to ${MAX} variations and press Swap. A portrait takes about 40 seconds. Drag the slider to compare before and after.` },
  ],
  closeBody: `${CREDITS} credits an image. New accounts get ${SIGNUP_GRANT_CREDITS} free credits, enough for ${FREE_HEADS} head swaps, and a swap that fails costs nothing.`,
  packsLink: "See credit packs",
  wantInLink: "Tell us you want in",
  faqHeading: "Before you roll",
  faq: [
    {
      q: "What does it cost?",
      a: `${CREDITS} credits per image. Four variations cost four times as much. The price is shown on the button before you press it, and a swap that fails costs nothing. New accounts get ${SIGNUP_GRANT_CREDITS} free credits, enough for ${FREE_HEADS} head swaps.`,
    },
    {
      q: "Is there a watermark?",
      a: "Results from an account that has never bought credits carry a small NanoPocket.ai watermark. Buy credits once and your results are clean from then on, whatever your balance.",
    },
    {
      q: "What photos work best?",
      a: "For the new head, a clear, front-facing photo with the face fully visible. For the scene photo, any portrait or group photo in which the person you want to change shows their face. Photos up to 25 MB in JPG, PNG or WebP.",
    },
    {
      q: "How long are my pictures kept?",
      a: "You can try more heads on an uploaded photo for up to 3 hours without uploading it again, and finished images are saved under My images. Uploads and results are kept in private storage and are not deleted after a fixed period: they are deleted when you ask (tech@nanopocket.ai) and with your account. They are never used to train models. The privacy policy (/privacy) has the details.",
    },
    {
      q: "Can I use anyone's photo?",
      a: "Only use photos of people who have agreed to it. You are responsible for making sure your use of the results complies with the law and with other people's rights.",
    },
    {
      q: "Do I pay for a swap that fails? Is there a subscription?",
      a: "No, and no. A head swap that fails costs nothing. There is no subscription: credits come in one-off packs, the price is shown before you start, credits do not expire while your account exists, and automatic top-up stays off unless you turn it on.",
    },
  ],
  footerMadeBy: `${NAME} is made by NanoPocket.ai.`,
  footerSee: "For the other tools, see",
  footerAnd: "and the",
  footerDesktop: "desktop apps",
  footerEnd: ".",
  toolNote: "",
  batch: {
    kicker: `New · Batch`,
    titleA: `One head.`,
    titleB: `Up to ${BATCH} photos.`,
    body: `Drop in up to ${BATCH} photos and the new head goes into every one of them, one photo after another. Each costs the same ${CREDITS} credits, a failed one costs nothing, and every result is saved to My images. For accounts that have bought credits.`,
    cta: `Swap a batch`,
    q: `Can I swap many photos at once?`,
    a: `Yes. Batch puts one new head into up to ${BATCH} photos in a row, at the same ${CREDITS} credits per photo. It is open to accounts that have bought credits at least once; keep the page open until the batch is done.`,
  },
  compare: {
    vsEarlier: "vs earlier head swap",
    vsOriginal: "vs original photo",
    originalVsPro: "Original photo vs HeadSwap Pro",
    groupLabel: "Compare HeadSwap Pro with",
    newHead: "the new head",
    newHeadAlt: "The new head used",
    earlierTag: "Earlier",
    originalTag: "Original",
    resultAlt: "{title}: result with HeadSwap Pro",
    earlierAlt: "{title}: result of the earlier head swap",
    originalAlt: "{title}: the original photo",
    sliderEarlier: "Compare the earlier head swap with HeadSwap Pro",
    sliderOriginal: "Compare the original with HeadSwap Pro",
  },
  examples: {
    occlusion: {
      title: "A mirror, two fingers on the cheek, a blurred shoulder in front",
      note: "The head is swapped and nothing else: the reflection, the hand on the face and the foreground all stay as shot.",
    },
    studio: {
      title: "An editorial shot with a film camera, a braided strap and art-directed makeup",
      note: "For studio and product work the styling has to survive the swap. Hands and strap stay in front of the face, and the makeup and gaze stay with the original photo.",
    },
    fiveFriends: {
      title: "Five friends laughing. One new head.",
      note: "The man in the middle gets the new head, hair included. The other four are not touched: same faces, same hair, same suits and ties, same trees behind them.",
    },
    huddle: {
      title: "A huddle, seen from below",
      note: "A low camera looking straight up at five heads, every one at a steep angle. The man in the red shirt gets the new head in the same tilt and the same grin, and the four people around him stay exactly as shot.",
    },
  },
};

const zhCN: HsCopy = {
  metaTitle: `AI 换头在线免费试用:${NAME},把新的头换进任何照片`,
  metaDescription: `在线 AI 换头:脸、发型和头型都来自新头,身体、姿势和照片里的其他人保持原样。合影里可以只换一个人,侧脸、仰拍等大角度也能换,一次最多 ${MAX} 个结果。每张 ${CREDITS} 积分,新用户注册送 ${SIGNUP_GRANT_CREDITS} 积分,可免费换 ${FREE_HEADS} 张。`,
  tagline: "主角,就是你。",
  h1Lead: "在线 AI 换头：单人照、合影都能换",
  kicker: "NanoPocket 原创出品",
  heroLine: "把新的头换进任何照片,单人照或合影都可以。新的脸、新的发型,同一个场景。",
  ctaOpen: "立即开拍",
  ctaSoon: "即将开放",
  watchFilm: "在 YouTube 观看宣传片",
  heroNote: `每张 ${CREDITS} 积分 · 注册即可免费换 ${FREE_HEADS} 张 · 换头失败不扣费`,
  teaserAlt: "HeadSwap Pro 宣传片画面:一张棚拍人像换头前后的对比",
  statementA: "一个新头。",
  statementB: "任何照片。",
  statementBody: "不只是换脸:发型和头型也一起换过来。你没要求改的地方,全部保持原样。",
  statementTags: "人像 · 合影 · 镜子自拍 · 棚拍",
  filmKicker: "宣传片",
  filmTitle: `${NAME}:宣传片`,
  filmBadge: "宣传片 · 0:53",
  playLabel: "播放",
  watchOnYouTube: "在 YouTube 观看",
  filmLength: "53 秒",
  groupKicker: "HeadSwap Pro 新能力",
  groupTitleA: "合影里精准换一个人。",
  groupTitleB: "仰拍也可以。",
  groupIntro:
    "我们之前的换头,一张照片只能换一张脸。HeadSwap Pro 会找出照片里的每一个人,你点选要换的那一位,只有他的头会变。下面两张照片用的是同一个新头。",
  proofTitleA: "同样的照片。",
  proofTitleB: "更好的头。",
  proofIntro: "每个结果都是默认设置下只跑一次,没有任何修图。拖动滑块,还可以在“我们之前的换头”和“原图”之间切换对比。",
  facts: [
    { k: "整个头", v: "脸、发型和头型都来自新头,而不只是换一张脸。" },
    { k: `换一个人,或最多 ${PEOPLE} 个人`, v: `点选要换的那个人;或者打开合影页面,一次给照片里最多 ${PEOPLE} 个人各换一个新头。没选中的人和整个场景完全不变。` },
    { k: "任何角度", v: "新头会按照被替换那个头的姿势重建:侧脸、仰头,甚至从下往上拍都可以。" },
    { k: "一次多个结果", v: `一次最多生成 ${MAX} 个结果,挑出最满意的那个。` },
    { k: "原图尺寸", v: "结果保持你照片的原始分辨率。放进大图,拿回大图。" },
  ],
  stepsHeading: "三步开拍",
  steps: [
    { title: "上传场景", body: "上传你想修改的照片,系统会自动找出照片里的人。合影里点选要换的那一位。" },
    { title: "选定主角", body: "上传新头的照片:清晰的正脸照效果最好。脸和发型会一起换过去。" },
    { title: "开拍", body: `选择 1 到 ${MAX} 个结果,点击 Swap。一张人像大约 40 秒。拖动滑块对比换头前后。` },
  ],
  closeBody: `每张 ${CREDITS} 积分。新用户送 ${SIGNUP_GRANT_CREDITS} 积分,够换 ${FREE_HEADS} 张;换头失败不扣费。`,
  packsLink: "查看积分套餐",
  wantInLink: "告诉我们你想用",
  faqHeading: "开拍之前",
  faq: [
    {
      q: "多少钱?",
      a: `每张 ${CREDITS} 积分。生成 4 个结果就是 4 倍价格。按下按钮之前,按钮上就会显示价格;换头失败不扣费。新用户送 ${SIGNUP_GRANT_CREDITS} 积分,够换 ${FREE_HEADS} 张。`,
    },
    {
      q: "有水印吗?",
      a: "从未购买过积分的账号,结果上会带一个小的 NanoPocket.ai 水印。只要购买过一次积分,之后的结果都没有水印,与余额多少无关。",
    },
    {
      q: "什么样的照片效果最好?",
      a: "新头请用清晰的正脸照,脸部完整可见。场景照片可以是任何人像或合影,只要你要换的那个人露出了脸。支持 25 MB 以内的 JPG、PNG 或 WebP。",
    },
    {
      q: "我的照片会保存多久?",
      a: "上传的照片在 3 小时内可以直接拿来再试别的头,不用重新上传;生成的结果保存在“我的图片”里。上传的照片和结果保存在私有存储中,目前不会按固定时间自动删除:你可以发邮件(tech@nanopocket.ai)要求删除,删除账号时也会一并删除。它们不会用于训练模型。详见隐私政策(/privacy)。",
    },
    {
      q: "可以用任何人的照片吗?",
      a: "只能使用本人同意的照片。你需要确保对结果的使用符合法律,并且不侵犯他人的权利。",
    },
    {
      q: "换头失败要扣额度吗？需要订阅吗？",
      a: "都不用。换头失败不收额度。没有订阅：额度按包一次性购买，开始前会显示价格，账户存在期间额度不会过期，自动充值默认关闭，除非你自己打开。",
    },
  ],
  footerMadeBy: `${NAME} 由 NanoPocket.ai 出品。`,
  footerSee: "其他工具请看",
  footerAnd: "和",
  footerDesktop: "桌面版软件",
  footerEnd: "。",
  toolNote: "",
  batch: {
    kicker: `新功能 · 批量`,
    titleA: `一个头。`,
    titleB: `最多 ${BATCH} 张照片。`,
    body: `一次拖入最多 ${BATCH} 张照片，新头会一张接一张地换进每一张。每张同样 ${CREDITS} 积分，失败不扣费，所有结果都保存在“我的图片”。仅限买过积分的账号使用。`,
    cta: `批量换头`,
    q: `可以一次换很多张照片吗？`,
    a: `可以。批量模式把同一个新头依次换进最多 ${BATCH} 张照片，每张同样 ${CREDITS} 积分。买过一次积分的账号即可使用；批量完成前请保持页面打开。`,
  },
  compare: {
    vsEarlier: "对比之前的换头",
    vsOriginal: "对比原图",
    originalVsPro: "原图 vs HeadSwap Pro",
    groupLabel: "选择对比对象",
    newHead: "新头",
    newHeadAlt: "使用的新头",
    earlierTag: "之前",
    originalTag: "原图",
    resultAlt: "{title}:HeadSwap Pro 的结果",
    earlierAlt: "{title}:之前换头的结果",
    originalAlt: "{title}:原图",
    sliderEarlier: "对比之前的换头和 HeadSwap Pro",
    sliderOriginal: "对比原图和 HeadSwap Pro",
  },
  examples: {
    occlusion: {
      title: "镜子前,两根手指贴着脸颊,前景有一个虚化的肩膀",
      note: "只换了头,其他都没动:镜中的倒影、贴在脸上的手和前景都保持拍摄时的样子。",
    },
    studio: {
      title: "一张杂志风格的照片:胶片相机、编织背带和精心设计的妆容",
      note: "棚拍和产品图要求造型在换头后依然保留。手和背带仍然挡在脸前,妆容和眼神也保持原图的样子。",
    },
    fiveFriends: {
      title: "五个朋友在大笑。只换一个头。",
      note: "中间的男士换上了新头,连头发一起换。其他四个人完全没动:同样的脸、同样的发型、同样的西装和领带,背后的树也一样。",
    },
    huddle: {
      title: "一圈人,从下往上拍",
      note: "低机位正对上方拍五个头,每个头的角度都很大。穿红衣服的男士换上了新头,保持同样的倾斜角度和同样的笑容,周围四个人和拍摄时一模一样。",
    },
  },
};

const ja: HsCopy = {
  metaTitle: `無料で試せるAIヘッドスワップ:${NAME}`,
  metaDescription: `オンラインで頭ごと入れ替えるAIヘッドスワップ。顔・髪型・頭の形が新しくなり、体やポーズ、写真のほかの人はそのまま。集合写真で一人だけ、横顔やあおりなど急な角度にも対応し、一度に最大${MAX}パターン。1枚${CREDITS}クレジット、新規アカウントには無料クレジット付き。`,
  tagline: "主役は、あなた。",
  h1Lead: "オンライン AI ヘッドスワップ:写真も集合写真も",
  kicker: "NanoPocket オリジナル",
  heroLine: "どんな写真にも、新しい頭を。ポートレートでも集合写真でも。新しい顔、新しい髪型、同じシーン。",
  ctaOpen: "撮影を始める",
  ctaSoon: "まもなく公開",
  watchFilm: "YouTube で紹介映像を見る",
  heroNote: `1枚 ${CREDITS} クレジット · 登録すると${FREE_HEADS}枚まで無料 · 失敗したスワップは無料`,
  teaserAlt: "HeadSwap Pro 紹介映像の一場面:スタジオポートレートのスワップ前と後",
  statementA: "新しい頭を、ひとつ。",
  statementB: "どんな写真にも。",
  statementBody: "顔だけではありません。髪型も頭の形も一緒に変わります。そして、変えたくない部分はすべてそのまま。",
  statementTags: "ポートレート · 集合写真 · 鏡の自撮り · スタジオ撮影",
  filmKicker: "紹介映像",
  filmTitle: `${NAME}:紹介映像`,
  filmBadge: "紹介映像 · 0:53",
  playLabel: "再生",
  watchOnYouTube: "YouTube で見る",
  filmLength: "53 秒",
  groupKicker: "HeadSwap Pro の新機能",
  groupTitleA: "大勢の中から、一人だけ。",
  groupTitleB: "下からのアングルでも。",
  groupIntro:
    "以前のヘッドスワップは、1枚の写真で1つの顔しか扱えませんでした。HeadSwap Pro は写真に写る全員を見つけ、クリックした一人の頭だけを入れ替えます。下の2枚には同じ新しい頭を使っています。",
  proofTitleA: "同じ写真。",
  proofTitleB: "もっと自然な頭。",
  proofIntro: "どの結果もデフォルト設定で1回生成しただけで、レタッチはしていません。スライダーを動かし、以前のヘッドスワップと元の写真を切り替えて比べてみてください。",
  facts: [
    { k: "頭まるごと", v: "顔だけでなく、髪型も頭の形も新しい頭から引き継ぎます。" },
    { k: `一人だけ、または最大${PEOPLE}人`, v: `入れ替えたい一人をクリック。またはグループページで、1枚の写真の最大${PEOPLE}人にそれぞれ新しい頭を一度に。選ばなかった人もシーン全体も、そのまま残ります。` },
    { k: "どんな角度でも", v: "新しい頭は、置き換える頭のポーズに合わせて作り直されます。横向きでも、のけぞっていても、下から撮っていても。" },
    { k: "複数のテイク", v: `一度に最大${MAX}パターンを生成し、いちばん良いものを選べます。` },
    { k: "元のサイズのまま", v: "結果は元の写真の解像度を保ちます。大きな画像を入れれば、大きな画像が返ってきます。" },
  ],
  stepsHeading: "公開までの3ステップ",
  steps: [
    { title: "シーンを用意", body: "変えたい写真をアップロード。人物は自動で検出されます。集合写真なら、入れ替えたい一人をクリック。" },
    { title: "主役を決める", body: "新しい頭の写真をアップロード。正面を向いたはっきりした写真が最適です。顔と髪型が一緒に移ります。" },
    { title: "撮影開始", body: `1〜${MAX}パターンを選んで Swap を押すだけ。ポートレート1枚で約40秒。スライダーで前と後を比べられます。` },
  ],
  closeBody: `1枚 ${CREDITS} クレジット。新規アカウントには${SIGNUP_GRANT_CREDITS}クレジット(${FREE_HEADS}枚分)が無料で付き、失敗したスワップは無料です。`,
  packsLink: "クレジットパックを見る",
  wantInLink: "使いたいと伝える",
  faqHeading: "撮影の前に",
  faq: [
    {
      q: "料金はいくらですか?",
      a: `1枚 ${CREDITS} クレジット。4パターンなら4倍です。料金はボタンを押す前にボタン上に表示され、失敗したスワップは無料です。新規アカウントには${SIGNUP_GRANT_CREDITS}クレジット(${FREE_HEADS}枚分)が無料で付きます。`,
    },
    {
      q: "透かしは入りますか?",
      a: "一度もクレジットを購入していないアカウントの結果には、小さな NanoPocket.ai の透かしが入ります。一度購入すれば、残高にかかわらず以降の結果に透かしは入りません。",
    },
    {
      q: "どんな写真が向いていますか?",
      a: "新しい頭には、顔全体がはっきり見える正面の写真。シーンの写真は、入れ替えたい人の顔が写っていれば、ポートレートでも集合写真でもかまいません。JPG・PNG・WebP、25 MB まで。",
    },
    {
      q: "写真はどのくらい保存されますか?",
      a: "アップロードした写真は、3 時間以内なら再アップロードせずに別の頭を試せます。完成した画像は「マイ画像」に保存されます。アップロードした写真と結果は非公開のストレージに保管され、決まった期間での自動削除は行っていません。ご依頼(tech@nanopocket.ai)またはアカウントの削除で削除されます。モデルの学習には使いません。詳しくはプライバシーポリシー(/privacy)をご覧ください。",
    },
    {
      q: "誰の写真でも使えますか?",
      a: "本人の同意を得た写真だけを使ってください。結果の利用が法律や他人の権利に反しないようにする責任は、利用者にあります。",
    },
  ],
  footerMadeBy: `${NAME} は NanoPocket.ai が提供しています。`,
  footerSee: "ほかのツールは",
  footerAnd: "と",
  footerDesktop: "デスクトップアプリ",
  footerEnd: "をご覧ください。",
  toolNote: "",
  batch: {
    kicker: `新機能 · バッチ`,
    titleA: `ひとつの頭。`,
    titleB: `写真は最大${BATCH}枚。`,
    body: `写真を最大${BATCH}枚まとめて入れると、新しい頭が1枚ずつ順番にすべての写真に入ります。料金は1枚${CREDITS}クレジットのまま、失敗した写真は無料で、結果はすべて「マイ画像」に保存されます。クレジットを購入したことのあるアカウント向けです。`,
    cta: `バッチで入れ替える`,
    q: `たくさんの写真を一度に入れ替えられますか？`,
    a: `はい。バッチでは、ひとつの新しい頭を最大${BATCH}枚の写真に順番に入れます。1枚あたり${CREDITS}クレジットで変わりません。一度でもクレジットを購入したアカウントで使えます。終わるまでページを開いたままにしてください。`,
  },
  compare: {
    vsEarlier: "以前のヘッドスワップと比較",
    vsOriginal: "元の写真と比較",
    originalVsPro: "元の写真 vs HeadSwap Pro",
    groupLabel: "比較する対象",
    newHead: "新しい頭",
    newHeadAlt: "使用した新しい頭",
    earlierTag: "以前",
    originalTag: "元の写真",
    resultAlt: "{title}:HeadSwap Pro の結果",
    earlierAlt: "{title}:以前のヘッドスワップの結果",
    originalAlt: "{title}:元の写真",
    sliderEarlier: "以前のヘッドスワップと HeadSwap Pro を比較",
    sliderOriginal: "元の写真と HeadSwap Pro を比較",
  },
  examples: {
    occlusion: {
      title: "鏡の前、頬に2本の指、手前にぼけた肩",
      note: "入れ替えたのは頭だけ。鏡の映り込みも、顔に触れた手も、手前の肩も、撮影したときのままです。",
    },
    studio: {
      title: "フィルムカメラ、編み込みのストラップ、作り込んだメイクのエディトリアル写真",
      note: "スタジオや商品の撮影では、スワップ後もスタイリングが残っていなければなりません。手とストラップは顔の前に残り、メイクと視線も元の写真のままです。",
    },
    fiveFriends: {
      title: "笑い合う5人の友人。新しい頭はひとつ。",
      note: "真ん中の男性に、髪ごと新しい頭を。ほかの4人は一切変わりません。同じ顔、同じ髪、同じスーツとネクタイ、後ろの木々もそのままです。",
    },
    huddle: {
      title: "下から見上げた円陣",
      note: "低い位置から5人の頭を真上に見上げたカット。どの頭も大きく傾いています。赤いシャツの男性は同じ傾き、同じ笑顔のまま新しい頭に。周りの4人は撮影したままです。",
    },
  },
};

const fromFile = (copy: unknown) =>
  fillCopy(copy as HsCopy, { name: NAME, credits: CREDITS, max: MAX, grant: SIGNUP_GRANT_CREDITS, free: FREE_HEADS, batch: BATCH, people: PEOPLE });

/**
 * Model 2.0 (default since 2026-12-04, lib/headswap-pro.ts): the page title names it and a question right after the
 * price says what changed and that a group swap takes up to PEOPLE people. Same facts as HEADSWAP_PRO_2_SUMMARY_EN
 * and HEADSWAP_PRO_GROUP_EN; the 1.0-vs-2.0 photos are the Director's Cut section (cut-copy.ts).
 */
const PRO2_FAQ: Record<HsLocale, { q: string; a: string }> = {
  en: {
    q: `What is new in ${LATEST}?`,
    a: `2.0 is the default model since 4 December 2026. It keeps a truer likeness of the new head, renders the skin in the photo's own light and colour, keeps the original pose at steep angles, and in group photos rebuilds the background behind the head so no trace of the old hair is left. 1.0 can still be chosen in the tool, at the same price. On the group page you can give up to ${PEOPLE} people in one photo a new head each, at ${CREDITS} credits per person per take.`,
  },
  "zh-CN": {
    q: `${LATEST} 有什么新变化?`,
    a: `自 2026 年 12 月 4 日起,2.0 是默认模型。新头更像本人,皮肤按照片本身的光线和色调生成,大角度下也保持原来的姿势;合影里会重建头后的背景,不留旧发型的痕迹。工具里仍可选择 1.0,价格相同。在合影页面,一张照片最多可给 ${PEOPLE} 个人各换一个新头,每人每次 ${CREDITS} 积分。`,
  },
  ja: {
    q: `${LATEST} の新しい点は?`,
    a: `2026年12月4日から2.0が標準モデルです。新しい頭の本人らしさがより忠実になり、肌は写真そのものの光と色で描かれ、大きな角度でも元のポーズを保ちます。集合写真では頭の後ろの背景を作り直すので、元の髪の跡が残りません。ツールでは同じ料金で1.0も選べます。グループページでは1枚の写真の最大${PEOPLE}人にそれぞれ新しい頭を付けられ、1人1回${CREDITS}クレジットです。`,
  },
  ko: {
    q: `${LATEST}에서 새로워진 점은?`,
    a: `2026년 12월 4일부터 2.0이 기본 모델입니다. 새 머리의 닮은 정도가 더 정확해지고, 피부는 사진 자체의 빛과 색으로 표현되며, 큰 각도에서도 원래 자세를 유지합니다. 단체 사진에서는 머리 뒤 배경을 다시 만들어 예전 머리카락의 흔적이 남지 않습니다. 도구에서 같은 가격으로 1.0도 선택할 수 있습니다. 그룹 페이지에서는 한 사진 속 최대 ${PEOPLE}명에게 각각 새 머리를 줄 수 있으며, 1인 1회당 ${CREDITS} 크레딧입니다.`,
  },
  es: {
    q: `¿Qué hay de nuevo en ${LATEST}?`,
    a: `Desde el 4 de diciembre de 2026, 2.0 es el modelo predeterminado. Conserva con más fidelidad el parecido de la nueva cabeza, reproduce la piel con la luz y el color de la propia foto, mantiene la pose original en ángulos pronunciados y, en fotos de grupo, reconstruye el fondo detrás de la cabeza para que no quede rastro del pelo anterior. En la herramienta aún puedes elegir 1.0, al mismo precio. En la página de grupo puedes dar una cabeza nueva a cada una de hasta ${PEOPLE} personas en una foto, a ${CREDITS} créditos por persona y toma.`,
  },
  "pt-BR": {
    q: `O que há de novo no ${LATEST}?`,
    a: `Desde 4 de dezembro de 2026, o 2.0 é o modelo padrão. Ele mantém com mais fidelidade a semelhança da nova cabeça, reproduz a pele com a luz e a cor da própria foto, mantém a pose original em ângulos acentuados e, em fotos de grupo, reconstrói o fundo atrás da cabeça para não sobrar rastro do cabelo antigo. Na ferramenta ainda dá para escolher o 1.0, pelo mesmo preço. Na página de grupo você pode dar uma cabeça nova a cada uma de até ${PEOPLE} pessoas numa foto, a ${CREDITS} créditos por pessoa por tentativa.`,
  },
  de: {
    q: `Was ist neu in ${LATEST}?`,
    a: `Seit dem 4. Dezember 2026 ist 2.0 das Standardmodell. Es trifft die Ähnlichkeit des neuen Kopfes genauer, gibt die Haut im Licht und in den Farben des Fotos selbst wieder, behält die ursprüngliche Pose auch bei steilen Winkeln bei und baut in Gruppenfotos den Hintergrund hinter dem Kopf neu auf, sodass keine Spur der alten Haare bleibt. Im Tool lässt sich 1.0 zum selben Preis weiterhin wählen. Auf der Gruppenseite bekommen bis zu ${PEOPLE} Personen in einem Foto je einen neuen Kopf, für ${CREDITS} Credits pro Person und Durchgang.`,
  },
  fr: {
    q: `Quoi de neuf dans ${LATEST} ?`,
    a: `Depuis le 4 décembre 2026, 2.0 est le modèle par défaut. Il restitue plus fidèlement la ressemblance de la nouvelle tête, rend la peau dans la lumière et les couleurs de la photo elle-même, garde la pose d'origine sous des angles prononcés et, dans les photos de groupe, reconstruit l'arrière-plan derrière la tête pour qu'il ne reste aucune trace des anciens cheveux. Dans l'outil, 1.0 reste disponible au même prix. Sur la page de groupe, jusqu'à ${PEOPLE} personnes d'une même photo peuvent recevoir chacune une nouvelle tête, à ${CREDITS} crédits par personne et par essai.`,
  },
};

/**
 * What the tool does that the page did not say (12/17 feature-gap audit): My faces (live 11/24, public/my-faces.js,
 * at most MY_FACES_MAX), Fix a detail (12/14, opens the result in SpotEdit 2.0, charged as one SpotEdit edit) and
 * no hourly limit for accounts that have bought credits (12/17 scheduler, same words as public/headswap-pro/pro-notice.js).
 * UI names (My faces, Fix a detail, My images) are the tool's own translations in public/i18n/tools-<locale>.json.
 */
const MY_FACES_MAX = 20;
const SE = SPOTEDIT2_NAME;
const SE_FROM = SPOTEDIT2_CREDITS_FROM;
const SE_TO = SPOTEDIT2_CREDITS_MAX;
const TOOL_FAQ: Record<HsLocale, { q: string; a: string }[]> = {
  en: [
    {
      q: "Can I reuse a head I have used before?",
      a: `Yes. After a swap, the tool offers to keep the new head in My faces, and asks before it saves anything. Next time, pick it with one click instead of uploading it again. You can keep up to ${MY_FACES_MAX} faces, the same list works in Nano FaceStudio Online, and you can delete any of them at any time.`,
    },
    {
      q: "Can I fix one small thing in the result?",
      a: `Yes. Under each result, Fix a detail opens it in ${SE} in a new tab, already loaded. Describe the one change, for example a stray hair or an earring, and only that spot is edited; the rest of the image is kept. It is charged as one ${SE} edit, ${SE_FROM} to ${SE_TO} credits by photo size.`,
    },
    {
      q: "Is there a limit on how many swaps I can run?",
      a: "Accounts that have bought credits have no hourly limit. Run as many head swaps as you need: each one takes its place in line, shows how many are ahead, and starts by itself, with priority over free accounts. You can close the page while it runs; the result is saved in My images.",
    },
  ],
  "zh-CN": [
    {
      q: "用过的头像可以再次使用吗?",
      a: `可以。换头完成后,工具会询问是否把新头保存到“我的人脸”,不经你同意不会保存。下次一键选用即可,不用重新上传。最多保存 ${MY_FACES_MAX} 张,Nano FaceStudio Online 里也能用同一份列表,随时可以删除。`,
    },
    {
      q: "结果里有一处小问题,能单独修吗?",
      a: `可以。每个结果下面都有“修一处细节”,点击后会在新标签页用 ${SE} 打开这张图,图片已经载入。描述要改的那一处,比如一缕乱发或一只耳环,只改这一处,其余部分保持不变。按一次 ${SE} 编辑计费,根据照片大小为 ${SE_FROM} 到 ${SE_TO} 积分。`,
    },
    {
      q: "能跑的换头次数有限制吗?",
      a: "购买过积分的账号没有每小时次数限制。需要多少就换多少:每个任务都会排队,显示前面还有几个,轮到时自动开始,并且优先于免费账号。运行期间可以关掉页面,结果会保存在“我的图片”里。",
    },
  ],
  ja: [
    {
      q: "前に使った頭をもう一度使えますか?",
      a: `はい。スワップの後、新しい頭をマイフェイスに保存するか確認され、同意しない限り保存されません。次回はアップロードし直さず、ワンクリックで選べます。最大 ${MY_FACES_MAX} 件まで保存でき、Nano FaceStudio Online でも同じリストが使え、いつでも削除できます。`,
    },
    {
      q: "結果の小さな一か所だけを直せますか?",
      a: `はい。各結果の下にある「細部を直す」を押すと、その画像が読み込まれた状態で ${SE} が新しいタブで開きます。はみ出た髪やイヤリングなど、直したい一か所を書けば、その部分だけが編集され、ほかはそのまま残ります。料金は ${SE} の編集1回分で、写真のサイズに応じて ${SE_FROM}〜${SE_TO} クレジットです。`,
    },
    {
      q: "実行できるスワップの回数に制限はありますか?",
      a: "クレジットを購入したことのあるアカウントには、1時間あたりの回数制限はありません。必要なだけヘッドスワップを実行できます。それぞれ順番待ちの列に入り、前に何件あるかが表示され、順番が来ると自動で始まります。無料アカウントより優先されます。実行中はページを閉じてもかまいません。結果はマイ画像に保存されます。",
    },
  ],
  ko: [
    {
      q: "전에 사용한 머리를 다시 쓸 수 있나요?",
      a: `네. 스왑이 끝나면 새 머리를 내 얼굴에 저장할지 묻고, 동의하지 않으면 저장하지 않습니다. 다음에는 다시 업로드하지 않고 한 번의 클릭으로 고를 수 있습니다. 최대 ${MY_FACES_MAX}개까지 저장할 수 있고, Nano FaceStudio Online에서도 같은 목록을 쓸 수 있으며, 언제든 삭제할 수 있습니다.`,
    },
    {
      q: "결과에서 작은 한 곳만 고칠 수 있나요?",
      a: `네. 각 결과 아래의 세부 수정을 누르면 그 이미지가 불러와진 상태로 ${SE}가 새 탭에서 열립니다. 삐져나온 머리카락이나 귀걸이처럼 고칠 한 곳을 적으면 그 부분만 편집되고 나머지는 그대로 유지됩니다. ${SE} 편집 1회로 청구되며, 사진 크기에 따라 ${SE_FROM}~${SE_TO} 크레딧입니다.`,
    },
    {
      q: "실행할 수 있는 스왑 횟수에 제한이 있나요?",
      a: "크레딧을 구매한 적이 있는 계정은 시간당 횟수 제한이 없습니다. 필요한 만큼 헤드 스왑을 실행하세요. 각 작업은 대기열에 들어가 앞에 몇 개가 있는지 보여 주고, 차례가 되면 자동으로 시작되며, 무료 계정보다 우선합니다. 실행 중에는 페이지를 닫아도 됩니다. 결과는 내 이미지에 저장됩니다.",
    },
  ],
  es: [
    {
      q: "¿Puedo volver a usar una cabeza que ya usé?",
      a: `Sí. Después de un intercambio, la herramienta ofrece guardar la nueva cabeza en Mis caras, y pregunta antes de guardar nada. La próxima vez la eliges con un clic en lugar de subirla otra vez. Puedes guardar hasta ${MY_FACES_MAX} caras, la misma lista funciona en Nano FaceStudio Online y puedes borrar cualquiera cuando quieras.`,
    },
    {
      q: "¿Puedo corregir un detalle pequeño del resultado?",
      a: `Sí. Debajo de cada resultado, Corregir un detalle lo abre en ${SE} en una pestaña nueva, ya cargado. Describe el único cambio, por ejemplo un mechón suelto o un pendiente, y solo se edita ese punto; el resto de la imagen se mantiene. Se cobra como una edición de ${SE}, de ${SE_FROM} a ${SE_TO} créditos según el tamaño de la foto.`,
    },
    {
      q: "¿Hay un límite de intercambios?",
      a: "Las cuentas que han comprado créditos no tienen límite por hora. Haz todos los intercambios de cabeza que necesites: cada uno ocupa su lugar en la fila, muestra cuántos van delante y empieza solo, con prioridad sobre las cuentas gratuitas. Puedes cerrar la página mientras se procesa; el resultado se guarda en Mis imágenes.",
    },
  ],
  "pt-BR": [
    {
      q: "Posso reutilizar uma cabeça que já usei?",
      a: `Sim. Depois de uma troca, a ferramenta oferece guardar a nova cabeça em Meus rostos, e pergunta antes de salvar qualquer coisa. Na próxima vez, escolha com um clique em vez de enviar de novo. Você pode guardar até ${MY_FACES_MAX} rostos, a mesma lista funciona no Nano FaceStudio Online e você pode apagar qualquer um quando quiser.`,
    },
    {
      q: "Posso corrigir um detalhe pequeno no resultado?",
      a: `Sim. Abaixo de cada resultado, Corrigir um detalhe abre a imagem no ${SE} em uma nova aba, já carregada. Descreva a única mudança, por exemplo um fio de cabelo solto ou um brinco, e só esse ponto é editado; o resto da imagem é mantido. É cobrado como uma edição do ${SE}, de ${SE_FROM} a ${SE_TO} créditos conforme o tamanho da foto.`,
    },
    {
      q: "Existe limite de trocas?",
      a: "Contas que já compraram créditos não têm limite por hora. Faça quantas trocas de cabeça precisar: cada uma entra na fila, mostra quantas estão na frente e começa sozinha, com prioridade sobre as contas gratuitas. Você pode fechar a página enquanto processa; o resultado fica salvo em Minhas imagens.",
    },
  ],
  de: [
    {
      q: "Kann ich einen Kopf wiederverwenden, den ich schon benutzt habe?",
      a: `Ja. Nach einem Tausch bietet das Tool an, den neuen Kopf unter Meine Gesichter zu behalten, und fragt, bevor es etwas speichert. Beim nächsten Mal wählst du ihn mit einem Klick, statt ihn erneut hochzuladen. Bis zu ${MY_FACES_MAX} Gesichter lassen sich speichern, dieselbe Liste gilt in Nano FaceStudio Online, und du kannst jedes jederzeit löschen.`,
    },
    {
      q: "Kann ich eine Kleinigkeit im Ergebnis korrigieren?",
      a: `Ja. Unter jedem Ergebnis öffnet „Ein Detail korrigieren“ das Bild bereits geladen in ${SE} in einem neuen Tab. Beschreibe die eine Änderung, etwa eine abstehende Strähne oder einen Ohrring, und nur diese Stelle wird bearbeitet; der Rest des Bildes bleibt erhalten. Abgerechnet wird eine ${SE}-Bearbeitung, je nach Fotogröße ${SE_FROM} bis ${SE_TO} Credits.`,
    },
    {
      q: "Gibt es ein Limit, wie viele Tausche ich starten kann?",
      a: "Konten, die schon Credits gekauft haben, haben kein Stundenlimit. Starte so viele Kopftausche, wie du brauchst: Jeder stellt sich in die Warteschlange, zeigt, wie viele vor ihm sind, und startet von selbst, mit Vorrang vor kostenlosen Konten. Du kannst die Seite währenddessen schließen; das Ergebnis wird unter Meine Bilder gespeichert.",
    },
  ],
  fr: [
    {
      q: "Puis-je réutiliser une tête que j'ai déjà utilisée ?",
      a: `Oui. Après un échange, l'outil propose de garder la nouvelle tête dans Mes visages, et demande avant d'enregistrer quoi que ce soit. La fois suivante, choisissez-la en un clic au lieu de la renvoyer. Vous pouvez garder jusqu'à ${MY_FACES_MAX} visages, la même liste fonctionne dans Nano FaceStudio Online, et vous pouvez en supprimer un à tout moment.`,
    },
    {
      q: "Puis-je corriger un petit détail du résultat ?",
      a: `Oui. Sous chaque résultat, Corriger un détail l'ouvre dans ${SE} dans un nouvel onglet, déjà chargé. Décrivez la seule modification, par exemple une mèche rebelle ou une boucle d'oreille, et seul cet endroit est modifié ; le reste de l'image est conservé. C'est facturé comme une modification ${SE}, de ${SE_FROM} à ${SE_TO} crédits selon la taille de la photo.`,
    },
    {
      q: "Y a-t-il une limite au nombre d'échanges ?",
      a: "Les comptes qui ont déjà acheté des crédits n'ont pas de limite horaire. Lancez autant d'échanges de tête que nécessaire : chacun prend sa place dans la file, indique combien sont devant lui et démarre tout seul, en priorité sur les comptes gratuits. Vous pouvez fermer la page pendant le traitement ; le résultat est enregistré dans Mes images.",
    },
  ],
};

/** Bing flags a <title> over 70 characters; the layout adds " | NanoPocket" (13). */
const TITLE_MAX = 70 - 13;

/**
 * Names 2.0 in the title where it still fits under TITLE_MAX (every locale's title is short enough since 12/5), and puts the 2.0 question right after the first (price) question, or first where there is none.
 */
const withPro2 = (locale: HsLocale, c: HsCopy): HsCopy => {
  const at = locale === "en" || locale === "zh-CN" || locale === "ja" ? 1 : 0;
  const title2 = c.metaTitle.includes(LATEST) ? c.metaTitle : c.metaTitle.replace(NAME, LATEST);
  return {
    ...c,
    metaTitle: title2.length <= TITLE_MAX ? title2 : c.metaTitle,
    faq: [...c.faq.slice(0, at), PRO2_FAQ[locale], ...c.faq.slice(at), ...TOOL_FAQ[locale]],
  };
};

export const HS_COPY: Record<HsLocale, HsCopy> = {
  en: withPro2("en", en),
  "zh-CN": withPro2("zh-CN", zhCN),
  ja: withPro2("ja", ja),
  ko: withPro2("ko", fromFile(ko.headswap)),
  es: withPro2("es", fromFile(es.headswap)),
  "pt-BR": withPro2("pt-BR", fromFile(ptBR.headswap)),
  de: withPro2("de", fromFile(de.headswap)),
  fr: withPro2("fr", fromFile(fr.headswap)),
};
