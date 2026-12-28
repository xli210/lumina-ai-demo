import Link from "next/link";
import { FACE_SWAP_CREDITS, HEAD_SWAP_CREDITS, PERFORMANCE } from "@/lib/face-studio-facts";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { fillCopy } from "@/lib/i18n/page-copy";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";

/**
 * Two parts of the English /face-studio (app/face-studio/page.tsx) for /<locale>/face-studio, translated 2026-12-28:
 * the "Speed and limits" table (values from PERFORMANCE in lib/face-studio-facts, the same as English) and "Online, or
 * on your own GPU?". Plus faceStudioExtraFaq, two questions from the English FAQ on per-face pricing and group photos,
 * shown in the page's FAQ list (not added to its FAQPage data).
 * {face} credits a face swap, {head} credits a head swap, {max} faces per photo; {three}/{all} worked examples.
 */
type Copy = {
  limitsTitle: string;
  limitsIntro: string;
  rows: { label: string; note: string }[];
  gpuTitle: string;
  gpuBody: string;
  gpuLink: string;
  faq: { q: string; a: string }[];
};

const COPY: Record<Exclude<AppLocale, "en">, Copy> = {
  "zh-CN": {
    limitsTitle: "速度和限制",
    limitsIntro: "生成时间以 4000 像素的原图、已预热的 NVIDIA A40 计算。",
    rows: [
      { label: "换脸生成时间", note: "4000 像素原图，已预热的 NVIDIA A40" },
      { label: "换头生成时间", note: "4000 像素原图，已预热的 NVIDIA A40" },
      { label: "人脸检测", note: "免费，不收积分：用不了的照片不该花钱" },
      { label: "最大输出", note: "约 20 MB 的 PNG，按原图分辨率返回" },
      { label: "最大上传", note: "直接上传到对象存储，所以上限来自模型，而不是网页服务器" },
    ],
    gpuTitle: "在线用，还是在自己的 GPU 上用？",
    gpuBody: "Nano FaceStudio Online 在我们的 GPU 上运行，按每张脸用积分付费。Nano FaceStudio Pro 是桌面版：一次性买断授权，在你自己的 NVIDIA 显卡上离线运行，不按次计费。两者分开购买。",
    gpuLink: "了解桌面版",
    faq: [
      {
        q: "Nano FaceStudio Online 每张图多少钱？",
        a: "按换掉的每张脸计费，而不是按照片。换脸每张脸 {face} 积分，换头 {head} 积分，所以合照里换三张脸是 {three} 积分。不换的脸不收费。积分永不过期，没有订阅，也不会自动续费。",
      },
      {
        q: "合照会收更多钱吗？",
        a: "只按实际换掉的脸收费。检测会免费找出所有人脸，你给想换的每张脸配一张参考照片，价格就是 {face} 积分乘以参考照片的数量。从 {max} 个人里只换一个人是 {face} 积分，和单人照一样；{max} 个都换是 {all} 积分，仍然只需上传一次、生成一次。",
      },
    ],
  },
  ja: {
    limitsTitle: "速度と制限",
    limitsIntro: "処理時間は 4000 ピクセルの元画像、ウォームアップ済みの NVIDIA A40 での値です。",
    rows: [
      { label: "顔入れ替えの処理時間", note: "4000 px の元画像、ウォームアップ済みの NVIDIA A40" },
      { label: "頭の入れ替えの処理時間", note: "4000 px の元画像、ウォームアップ済みの NVIDIA A40" },
      { label: "顔の検出", note: "無料。使えない写真にお金がかかるべきではないので、課金しません" },
      { label: "最大出力", note: "約 20 MB の PNG を元の解像度で返します" },
      { label: "最大アップロード", note: "オブジェクトストレージに直接アップロードするので、上限はウェブサーバーではなくモデルによるものです" },
    ],
    gpuTitle: "オンラインで使うか、自分の GPU で使うか",
    gpuBody: "Nano FaceStudio Online は当社の GPU で動き、顔 1 つごとにクレジットで支払います。Nano FaceStudio Pro はデスクトップ版で、買い切りのライセンスで自分の NVIDIA GPU 上でオフラインで動き、従量課金はありません。この 2 つは別々に購入します。",
    gpuLink: "デスクトップ版について",
    faq: [
      {
        q: "Nano FaceStudio Online は 1 枚いくらですか？",
        a: "料金は写真単位ではなく、入れ替えた顔ごとです。顔の入れ替えは顔 1 つにつき {face} クレジット、頭の入れ替えは {head} クレジットなので、集合写真で 3 人を入れ替えると {three} クレジットです。そのままにした顔は無料です。クレジットに有効期限はなく、サブスクリプションも自動更新もありません。",
      },
      {
        q: "集合写真だと高くなりますか？",
        a: "実際に入れ替えた顔の分だけです。顔の検出は無料ですべての顔を見つけ、入れ替えたい顔ごとに参考写真を付けます。料金は {face} クレジット × 参考写真の数です。{max} 人の中の 1 人だけなら {face} クレジットで、1 人の写真と同じです。{max} 人全員なら {all} クレジットで、それでもアップロードも処理も 1 回で済みます。",
      },
    ],
  },
  ko: {
    limitsTitle: "속도와 제한",
    limitsIntro: "처리 시간은 4000픽셀 원본, 예열된 NVIDIA A40 기준입니다.",
    rows: [
      { label: "얼굴 바꾸기 처리 시간", note: "4000px 원본, 예열된 NVIDIA A40" },
      { label: "머리 바꾸기 처리 시간", note: "4000px 원본, 예열된 NVIDIA A40" },
      { label: "얼굴 감지", note: "무료. 쓸 수 없는 사진에 비용이 들면 안 되므로 과금하지 않습니다" },
      { label: "최대 출력", note: "약 20MB PNG, 원본 해상도로 반환" },
      { label: "최대 업로드", note: "객체 스토리지로 바로 올라가므로, 제한은 웹 서버가 아니라 모델 기준입니다" },
    ],
    gpuTitle: "온라인으로, 아니면 내 GPU에서?",
    gpuBody: "Nano FaceStudio Online은 저희 GPU에서 실행되며 얼굴마다 크레딧으로 결제합니다. Nano FaceStudio Pro는 데스크톱 버전으로, 한 번 구매하는 라이선스이며 내 NVIDIA GPU에서 오프라인으로 실행되고 사용량 과금이 없습니다. 두 제품은 따로 구매합니다.",
    gpuLink: "데스크톱 버전 알아보기",
    faq: [
      {
        q: "Nano FaceStudio Online은 이미지당 얼마인가요?",
        a: "가격은 사진이 아니라 바꾼 얼굴마다 매겨집니다. 얼굴 바꾸기는 얼굴 하나에 {face} 크레딧, 머리 바꾸기는 {head} 크레딧이라 단체 사진에서 세 명을 바꾸면 {three} 크레딧입니다. 그대로 둔 얼굴은 무료입니다. 크레딧은 만료되지 않고, 구독이나 자동 갱신도 없습니다.",
      },
      {
        q: "단체 사진은 더 비싼가요?",
        a: "실제로 바꾼 얼굴만큼만 냅니다. 얼굴 감지는 무료로 모든 얼굴을 찾고, 바꾸고 싶은 얼굴마다 참고 사진을 붙입니다. 가격은 {face} 크레딧 × 참고 사진 수입니다. {max}명 중 한 명만 바꾸면 {face} 크레딧으로 한 사람 사진과 같고, {max}명 모두 바꾸면 {all} 크레딧이며 그래도 업로드와 처리는 한 번입니다.",
      },
    ],
  },
  es: {
    limitsTitle: "Velocidad y límites",
    limitsIntro: "Los tiempos son para una foto original de 4000 píxeles en una NVIDIA A40 ya en marcha.",
    rows: [
      { label: "Tiempo de un cambio de cara", note: "Original de 4000 px, NVIDIA A40 ya en marcha" },
      { label: "Tiempo de un cambio de cabeza", note: "Original de 4000 px, NVIDIA A40 ya en marcha" },
      { label: "Detección de caras", note: "Gratis; no se cobra, porque una foto que no se puede usar no debería costar nada" },
      { label: "Salida máxima", note: "Unos 20 MB de PNG, a la resolución de la foto original" },
      { label: "Subida máxima", note: "Se sube directamente al almacenamiento, así que el límite es del modelo, no de un servidor web" },
    ],
    gpuTitle: "¿En línea o en tu propia GPU?",
    gpuBody: "Nano FaceStudio Online funciona en nuestras GPU y se paga por cara en créditos. Nano FaceStudio Pro es la edición de escritorio: una licencia de pago único que funciona sin conexión en tu propia GPU NVIDIA, sin medición de uso. Se compran por separado.",
    gpuLink: "Sobre la edición de escritorio",
    faq: [
      {
        q: "¿Cuánto cuesta Nano FaceStudio Online por imagen?",
        a: "El precio es por cara cambiada, no por foto. Un cambio de cara cuesta {face} créditos por cara y un cambio de cabeza {head} créditos, así que cambiar tres caras en una foto de grupo cuesta {three} créditos. Las caras que no cambias son gratis. Los créditos no caducan. No hay suscripción ni renovación automática.",
      },
      {
        q: "¿Una foto de grupo cuesta más?",
        a: "Solo por las caras que realmente se cambian. La detección encuentra todas las caras gratis y tú añades una foto de referencia a cada una que quieras cambiar; el precio es {face} créditos por el número de referencias. Cambiar a una persona de un grupo de {max} cuesta {face} créditos, lo mismo que un retrato. Cambiar a las {max} cuesta {all} créditos, y sigue siendo una sola subida y un solo proceso.",
      },
    ],
  },
  "pt-BR": {
    limitsTitle: "Velocidade e limites",
    limitsIntro: "Os tempos são para uma foto original de 4000 pixels numa NVIDIA A40 já aquecida.",
    rows: [
      { label: "Tempo da troca de rosto", note: "Original de 4000 px, NVIDIA A40 já aquecida" },
      { label: "Tempo da troca de cabeça", note: "Original de 4000 px, NVIDIA A40 já aquecida" },
      { label: "Detecção de rostos", note: "Grátis; não é cobrada, porque uma foto que não pode ser usada não deveria custar nada" },
      { label: "Saída máxima", note: "Cerca de 20 MB de PNG, na resolução da foto original" },
      { label: "Upload máximo", note: "Vai direto para o armazenamento, então o limite é do modelo, não de um servidor web" },
    ],
    gpuTitle: "Online ou na sua própria GPU?",
    gpuBody: "O Nano FaceStudio Online roda nas nossas GPUs e é pago por rosto, em créditos. O Nano FaceStudio Pro é a edição para desktop: uma licença de pagamento único que roda offline na sua própria GPU NVIDIA, sem cobrança por uso. Eles são comprados separadamente.",
    gpuLink: "Sobre a edição para desktop",
    faq: [
      {
        q: "Quanto custa o Nano FaceStudio Online por imagem?",
        a: "O preço é por rosto trocado, não por foto. Uma troca de rosto custa {face} créditos por rosto e uma troca de cabeça {head} créditos, então trocar três rostos numa foto em grupo custa {three} créditos. Rostos que você não troca são grátis. Os créditos não expiram. Não há assinatura nem renovação automática.",
      },
      {
        q: "Uma foto em grupo custa mais?",
        a: "Só pelos rostos realmente trocados. A detecção encontra todos os rostos de graça e você adiciona uma foto de referência a cada um que quer trocar; o preço é {face} créditos vezes o número de referências. Trocar uma pessoa num grupo de {max} custa {face} créditos, o mesmo que um retrato. Trocar as {max} custa {all} créditos, e continua sendo um envio e um processamento só.",
      },
    ],
  },
  de: {
    limitsTitle: "Geschwindigkeit und Grenzen",
    limitsIntro: "Die Zeiten gelten für ein 4000-Pixel-Original auf einer warmgelaufenen NVIDIA A40.",
    rows: [
      { label: "Dauer eines Gesichtstauschs", note: "4000-px-Original, warmgelaufene NVIDIA A40" },
      { label: "Dauer eines Kopftauschs", note: "4000-px-Original, warmgelaufene NVIDIA A40" },
      { label: "Gesichtserkennung", note: "Kostenlos; wird nicht berechnet, denn ein Foto, das sich nicht verwenden lässt, sollte nichts kosten" },
      { label: "Maximale Ausgabe", note: "Rund 20 MB PNG, in der Auflösung des Originals" },
      { label: "Maximaler Upload", note: "Geht direkt in den Objektspeicher, daher kommt die Grenze vom Modell, nicht von einem Webserver" },
    ],
    gpuTitle: "Online oder auf deiner eigenen GPU?",
    gpuBody: "Nano FaceStudio Online läuft auf unseren GPUs und wird pro Gesicht in Credits bezahlt. Nano FaceStudio Pro ist die Desktop-Version: eine Lizenz mit Einmalzahlung, die offline auf deiner eigenen NVIDIA-GPU läuft, ohne Abrechnung nach Nutzung. Beide werden getrennt gekauft.",
    gpuLink: "Zur Desktop-Version",
    faq: [
      {
        q: "Was kostet Nano FaceStudio Online pro Bild?",
        a: "Der Preis gilt pro getauschtem Gesicht, nicht pro Foto. Ein Gesichtstausch kostet {face} Credits pro Gesicht und ein Kopftausch {head} Credits, drei Gesichter in einem Gruppenfoto kosten also {three} Credits. Gesichter, die du nicht änderst, sind kostenlos. Credits verfallen nicht. Es gibt kein Abo und keine automatische Verlängerung.",
      },
      {
        q: "Kostet ein Gruppenfoto mehr?",
        a: "Nur für die Gesichter, die wirklich getauscht werden. Die Erkennung findet alle Gesichter kostenlos, und du gibst jedem Gesicht, das du tauschen willst, ein Referenzfoto; der Preis ist {face} Credits mal die Anzahl der Referenzen. Eine Person aus einer Gruppe von {max} zu tauschen kostet {face} Credits, so viel wie ein Porträt. Alle {max} zu tauschen kostet {all} Credits – und es bleibt ein Upload und ein Durchgang.",
      },
    ],
  },
  fr: {
    limitsTitle: "Vitesse et limites",
    limitsIntro: "Les durées sont mesurées sur une photo d'origine de 4000 pixels, sur une NVIDIA A40 déjà en marche.",
    rows: [
      { label: "Durée d'un échange de visage", note: "Original de 4000 px, NVIDIA A40 déjà en marche" },
      { label: "Durée d'un échange de tête", note: "Original de 4000 px, NVIDIA A40 déjà en marche" },
      { label: "Détection des visages", note: "Gratuite ; non facturée, car une photo inutilisable ne devrait rien coûter" },
      { label: "Sortie maximale", note: "Environ 20 Mo de PNG, à la résolution de la photo d'origine" },
      { label: "Envoi maximal", note: "Envoyé directement vers le stockage, donc la limite vient du modèle, pas d'un serveur web" },
    ],
    gpuTitle: "En ligne, ou sur votre propre GPU ?",
    gpuBody: "Nano FaceStudio Online tourne sur nos GPU et se paie par visage, en crédits. Nano FaceStudio Pro est l'édition de bureau : une licence à paiement unique qui fonctionne hors ligne sur votre propre GPU NVIDIA, sans facturation à l'usage. Les deux s'achètent séparément.",
    gpuLink: "À propos de l'édition de bureau",
    faq: [
      {
        q: "Combien coûte Nano FaceStudio Online par image ?",
        a: "Le prix est par visage changé, pas par photo. Un échange de visage coûte {face} crédits par visage et un échange de tête {head} crédits : changer trois visages sur une photo de groupe coûte donc {three} crédits. Les visages que vous ne changez pas sont gratuits. Les crédits n'expirent pas. Il n'y a ni abonnement ni renouvellement automatique.",
      },
      {
        q: "Une photo de groupe coûte-t-elle plus cher ?",
        a: "Seulement pour les visages réellement changés. La détection trouve gratuitement tous les visages, et vous ajoutez une photo de référence à chacun de ceux que vous voulez changer ; le prix est de {face} crédits multipliés par le nombre de références. Changer une personne dans un groupe de {max} coûte {face} crédits, comme un portrait. Changer les {max} coûte {all} crédits, toujours en un seul envoi et un seul traitement.",
      },
    ],
  },
};

const VALUES = {
  face: FACE_SWAP_CREDITS,
  head: HEAD_SWAP_CREDITS,
  max: FACESTUDIO_MAX_FACES,
  three: FACE_SWAP_CREDITS * 3,
  all: FACE_SWAP_CREDITS * FACESTUDIO_MAX_FACES,
};

/** The two extra questions, filled in, for the page's FAQ list. */
export function faceStudioExtraFaq(locale: Exclude<AppLocale, "en">) {
  return COPY[locale].faq.map((f) => ({ q: f.q, a: fillCopy(f.a, VALUES) }));
}

export function FaceStudioLimits({ locale }: { locale: Exclude<AppLocale, "en"> }) {
  const c = COPY[locale];
  return (
    <>
      <section className="px-6 pb-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground">{c.limitsTitle}</h2>
          <p className="mb-6 text-sm text-muted-foreground">{c.limitsIntro}</p>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PERFORMANCE.map((p, i) => (
              <div key={p.label} className="rounded-2xl border border-border bg-card p-5">
                <dt className="text-sm text-muted-foreground">{c.rows[i]?.label ?? p.label}</dt>
                <dd className="mt-1 text-2xl font-bold tracking-tight text-foreground">{p.value}</dd>
                <dd className="mt-2 text-xs leading-relaxed text-muted-foreground">{c.rows[i]?.note ?? p.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="px-6 pb-14">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-2 text-xl font-bold tracking-tight text-foreground">{c.gpuTitle}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {c.gpuBody}{" "}
            <Link href={translatedOrEnglish("/apps/nano-facestudio-pro", locale)} className="font-medium text-primary hover:underline">
              {c.gpuLink}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
