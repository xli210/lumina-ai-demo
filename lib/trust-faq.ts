import { HEADSWAP_PRO_CREDITS_PER_IMAGE as HS_CR, HEADSWAP_PRO_MAX_VARIATIONS as HS_MAX, HEADSWAP_PRO_NAME as HS_NAME } from "@/lib/headswap-pro";

/**
 * Two answers to what people most often hold against face and head swap sites (research 2026-12-19, promo-out/keyword-research-1219.md):
 * credits taken by renders that fail, subscriptions that renew on their own, and "head swaps" that only change the face.
 * Facts behind them: failed or cancelled jobs are refunded automatically (lib/credits-server.ts holds); no subscription and credits do
 * not expire while the account exists (/pricing, Terms section 5); auto top-up is opt-in (/credits). Never promise a refund for a
 * result someone dislikes: likeness refunds are by hand, on request.
 */
export const PAY_FAQ = {
  q: "Do I pay for a swap that fails, and is there a subscription?",
  a: "No, and no. If a video or image fails or is cancelled, its credits go back to your balance automatically. There is no subscription: credits are bought in one-off packs, each job shows its price before it starts, credits do not expire while your account exists, and automatic top-up stays off unless you turn it on.",
} as const;

export const HAIR_FAQ = {
  q: "My head swap kept the original hair. Is it a real head swap?",
  a: "A head swap changes the face, the hair and the head shape; a face swap changes only the face and keeps the video's hair. In the video studio, Fast and Best quality are face swaps; choose Headswap Fast or Headswap Best for the whole head. Use a photo where the hair is fully visible. If the result still shows the original person, the head swap tries again on its own (since December 18, 2026) at no extra credits.",
} as const;

/**
 * Likeness and privacy (owner 2026-12-21: "可以 你做吧"). Likeness is the top reason in our own result feedback (video 51,
 * HeadSwap Pro 30) and in rivals' reviews; these answers say what already exists, at no new cost: up to 4 HeadSwap Pro results
 * per run, each charged only when delivered (lib/headswap-pro.ts), version 1.0 still selectable, the video head swap's automatic
 * second try (12/18), failed jobs refunded. Never promise a refund for a result someone finds unlike.
 * Privacy facts come from the privacy policy (app/privacy/page.tsx ONLINE_RETENTION, REVIEW_DAYS = 30): change both together.
 * en, pt-BR and zh-CN only, like the 12/19 answers; /head-swap's es, de and ja keep their FAQ as it is.
 */

export type TrustLang = "en" | "pt-BR" | "zh-CN";
type Faq = { q: string; a: string };

export const HEAD_LIKENESS_FAQ: Record<TrustLang, Faq> = {
  en: {
    q: "What if the new head doesn't look like the person?",
    a: `On a photo, ${HS_NAME} can make up to ${HS_MAX} results in one run, so you keep the one that looks most like them. Each result is ${HS_CR} credits, you pay only for results delivered, the price shows on the button before you press it, and a swap that fails costs nothing. Version 1.0 can still be chosen if its look suits the face better. In a video, if the result shows the original person or looks unlike your photo, the head is redrawn a different way at no extra credits and the closer version is kept. Headswap Best and Headswap Fast are separate engines, so if one misses, try the other.`,
  },
  "pt-BR": {
    q: "E se a cabeça nova não ficar parecida com a pessoa?",
    a: `Numa foto, o ${HS_NAME} pode gerar até ${HS_MAX} resultados de uma vez, para você ficar com o mais parecido. Cada resultado custa ${HS_CR} créditos, você só paga pelos resultados entregues, o preço aparece no botão antes de clicar e uma troca que falha não custa nada. A versão 1.0 continua disponível se o visual dela combinar melhor com o rosto. Num vídeo, se o resultado mostrar a pessoa original ou não parecer com a sua foto, a cabeça é redesenhada de outro jeito sem créditos extras e a versão mais parecida é mantida. Headswap Best e Headswap Fast são motores diferentes: se um errar, tente o outro.`,
  },
  "zh-CN": {
    q: "换完的头不像本人怎么办？",
    a: `照片：${HS_NAME} 一次最多可以出 ${HS_MAX} 张结果，留下最像的那张。每张 ${HS_CR} 积分，只按实际交付的结果收费，按钮上会先显示价格，失败的不扣积分。如果 1.0 版的效果更适合这张脸，也可以改用 1.0 版。视频：如果结果还是原来的人，或者不像你的照片，系统会自动换一种方式重画头部，保留更像的那一版，不额外扣积分。Headswap Best 和 Headswap Fast 是两套不同的引擎，一个不理想可以换另一个试试。`,
  },
};

export const VIDEO_FACE_LIKENESS_FAQ: Record<TrustLang, Faq> = {
  en: {
    q: "What if the new face doesn't look like the person in my photo?",
    a: "Use a sharp, front-facing photo of the new face with nothing covering it. Fast and Best quality are different engines, so if one misses, try the other; each video shows its price before it starts. In a clip with several people, the studio swaps the one you choose and asks you when two faces are the same size. A video that fails or is cancelled gets its credits back automatically. To take the hair from the photo too, choose Headswap Fast or Headswap Best.",
  },
  "pt-BR": {
    q: "E se o rosto novo não ficar parecido com a pessoa da minha foto?",
    a: "Use uma foto nítida e de frente do rosto novo, sem nada cobrindo. Fast e Best quality são motores diferentes: se um errar, tente o outro; cada vídeo mostra o preço antes de começar. Num clipe com várias pessoas, o estúdio troca a que você escolher e pergunta quando dois rostos têm o mesmo tamanho. Se um vídeo falha ou é cancelado, os créditos voltam automaticamente. Para levar também o cabelo da foto, escolha Headswap Fast ou Headswap Best.",
  },
  "zh-CN": {
    q: "换完的脸不像照片里的人怎么办？",
    a: "新脸的照片尽量用清晰的正脸照，不要有东西挡着。Fast 和 Best quality 是两套不同的引擎，一个不理想可以换另一个试试；每个视频开始前都会显示价格。多人视频里，工作室只换你选中的那个人，两张脸一样大时会先问你换哪一个。视频生成失败或取消，额度自动退回。想连头发一起换成照片里的样子，请选 Headswap Fast 或 Headswap Best。",
  },
};

export const PRIVACY_FAQ: Record<TrustLang, Faq> = {
  en: {
    q: "Are my photos and videos private, and are they used to train AI?",
    a: "They are never used to train AI models. Uploads and results are kept in private storage and open only through download links that expire within an hour. In the video studio, uploads are deleted within 24 hours and a finished video 24 hours after it is made (7 days for accounts that have added credits). Photo uploads and results are kept until you ask us to delete them (tech@nanopocket.ai) or close your account. A separate private copy of each job is kept for up to 30 days for safety review and quality checks, then deleted automatically. Details are in the privacy policy (/privacy).",
  },
  "pt-BR": {
    q: "Minhas fotos e vídeos ficam privados? São usados para treinar IA?",
    a: "Nunca são usados para treinar modelos de IA. Os envios e os resultados ficam num armazenamento privado e só abrem por links de download que expiram em até uma hora. No estúdio de vídeo, os envios são apagados em até 24 horas e o vídeo pronto 24 horas depois de feito (7 dias em contas que já compraram créditos). Fotos enviadas e resultados ficam guardados até você pedir para apagar (tech@nanopocket.ai) ou encerrar a conta. Uma cópia privada separada de cada trabalho fica guardada por até 30 dias para revisão de segurança e controle de qualidade, e depois é apagada automaticamente. Os detalhes estão na política de privacidade (/privacy, em inglês).",
  },
  "zh-CN": {
    q: "我上传的照片会保存多久？会用来训练模型吗？",
    a: "不会用来训练模型。上传的文件和结果都存放在私有存储里，只能通过一小时内失效的下载链接打开。视频工作室里，上传的视频 24 小时内删除，做好的视频在生成后 24 小时删除（充值过的账号保留 7 天）。照片和照片结果会一直保留，直到你要求删除（tech@nanopocket.ai）或注销账号。另外，每个任务会单独保留一份私有副本，最多 30 天，用于安全审核和质量检查，到期自动删除。详见隐私政策（/privacy）。",
  },
};
