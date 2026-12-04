import { HEADSWAP_PRO_CREDITS_PER_IMAGE as CREDITS } from "@/lib/headswap-pro";
import type { HsLocale } from "./copy";

/**
 * The words of "The Director's Cut" (./directors-cut.tsx): the section that shows Nano HeadSwap Pro 1.0 turning into 2.0 on the
 * same photos, in every language of the page. Product and model names (Nano HeadSwap Pro 2.0, Pro 1.0, Pro 2.0) are never
 * translated. In `lede`, {v1} and {v2} are the model names, shown in bold.
 */

export type CutTakeKey = "likeness" | "blend1" | "blend2" | "skin" | "angle" | "light2";

export interface CutTake {
  key: CutTakeKey;
  /** "Take 01 · ..." */
  no: string;
  title: string;
  /** what the original, Pro 1.0 and Pro 2.0 show */
  steps: [string, string, string];
  /** about the new head used */
  refNote: string;
  /** the word over the picture at the end of the take */
  word: string;
}

export interface CutChapter {
  chip: string;
  num: string;
  titleA: string;
  titleB: string;
  body: string;
  takes: CutTake[];
}

export interface CutCopy {
  /** the page's opening (launch-page.tsx): the line under "Starring you." and the link down to this section */
  heroLine: string;
  heroCompare: string;
  eyebrow: string;
  cut: string;
  lede: string;
  tryIntro: string;
  original: string;
  scroll: string;
  newHead: string;
  tryTake: string;
  chapters: CutChapter[];
  outroB: string;
  outroBody: string;
  outroCta: string;
  groupCta: string;
  fine: string;
  originalAlt: string;
  /** "{model}" is replaced with Pro 1.0 or Pro 2.0 */
  resultAlt: string;
  switchLabel: string;
}

const en: CutCopy = {
  heroLine: "Put any head in any photo, portrait or group shot. Version 2.0 keeps more of the face you cast, blends into group photos without a seam and takes on the light of your scene.",
  heroCompare: "See 1.0 vs 2.0",
  eyebrow: "New · Nano HeadSwap Pro 2.0",
  cut: "The Director's Cut",
  lede: "A new model behind the same button. Same photo, same new head, one run each, no retouching: scroll to watch {v1} turn into {v2}.",
  tryIntro: "Try Nano HeadSwap Pro 2.0",
  original: "Original",
  scroll: "Scroll",
  newHead: "The new head",
  tryTake: "Try Pro 2.0 on your photo",
  chapters: [
    {
      chip: "Truer likeness",
      num: "01 / 05 · Likeness",
      titleA: "It looks like them.",
      titleB: "Not like a guess.",
      body: "The whole point of a head swap is the person you cast. Pro 2.0 carries over more of what makes a face theirs: the shape of the eyes, the smile, the way they look at the camera.",
      takes: [
        {
          key: "likeness",
          no: "Take 01 · Portrait in a headscarf",
          title: "A new lead, and the headscarf stays exactly where it was.",
          steps: ["The photo as shot.", "A good match, with a softer, more generic face.", "Her eyes, her smile, her look. The scarf, the light and the wall are untouched."],
          refNote: "one photo, front-facing",
          word: "Truer.",
        },
      ],
    },
    {
      chip: "Seamless in groups",
      num: "02 / 05 · Blending",
      titleA: "One new head in the group.",
      titleB: "No seams, no ghosts.",
      body: "Change one person in a group photo and the background behind their old hair has to be rebuilt. Pro 1.0 left traces of the old head. Pro 2.0 rebuilds the scene behind it, so the new head looks like it was there when the photo was taken.",
      takes: [
        {
          key: "blend1",
          no: "Take 02 · Three friends in a station hall",
          title: "Watch the wall around his hair.",
          steps: ["Only the man on the right gets the new head.", "A pale outline of his old hair is still on the wall.", "The wall is rebuilt behind the new head. Nothing left of the old one."],
          refNote: "one photo, front-facing",
          word: "Seamless.",
        },
        {
          key: "blend2",
          no: "Take 03 · A huddle, seen from below",
          title: "Bright sky, steep angle, heads touching.",
          steps: ["The woman in orange gets the new head.", "A white haze spreads over the sky around her head.", "Clean edges against the sky and against the heads beside her."],
          refNote: "one photo, front-facing",
          word: "Seamless.",
        },
      ],
    },
    {
      chip: "Real skin",
      num: "03 / 05 · Texture",
      titleA: "Skin that belongs in the photo.",
      titleB: "Not pasted on top.",
      body: "A new face has to look like it was in the same sun as everyone around it. Pro 1.0 could leave the face paler and flatter than the hands and the friends next to it. Pro 2.0 renders the skin in the same light, colour and softness as the rest of the photo.",
      takes: [
        {
          key: "skin",
          no: "Take 04 · Five friends in the evening sun",
          title: "Compare his face with the hands on his shoulders.",
          steps: ["Warm, low sun. The man in the pink tie gets the new head.", "A paler, flatter face that does not match his friends' sunlit skin.", "The same warm, soft skin as the hands and faces around him."],
          refNote: "one photo, front-facing",
          word: "Real.",
        },
      ],
    },
    {
      chip: "Any angle",
      num: "04 / 05 · Angles",
      titleA: "Shot from above. Turned away.",
      titleB: "Still them.",
      body: "The new head usually comes from a straight, front-facing photo, while the scene rarely is one. Pro 2.0 rebuilds the new head in the pose of the one it replaces, chin down, eyes up, hand at the lips.",
      takes: [
        {
          key: "angle",
          no: "Take 05 · Editorial, high camera",
          title: "A front-facing headshot in, a looking-down pose out.",
          steps: ["Head tilted down, eyes up, fingers at the lips.", "Falls back to the front-facing pose of the headshot, and the pose of the shot is lost.", "The new face in the original pose, hand and collar exactly as shot."],
          refNote: "a straight, front-facing headshot",
          word: "Any angle.",
        },
      ],
    },
    {
      chip: "Your light",
      num: "05 / 05 · Lighting",
      titleA: "Your light,",
      titleB: "not theirs.",
      body: "The new head was lit by someone else, somewhere else. Pro 2.0 relights it to match your photo: the direction of the light, the shadow side of the face, the colour of the gel.",
      takes: [
        {
          key: "light2",
          no: "Take 06 · Teal and red gels",
          title: "A daylight headshot into a neon studio.",
          steps: ["A teal key light, a red background, a hand over one eye.", "The teal light washes out on the new face.", "The face picks up the teal gel the way the hand and the jacket do."],
          refNote: "daylight, outdoors",
          word: "Your light.",
        },
      ],
    },
  ],
  outroB: "Now on set.",
  outroBody: "Same price, same three steps. Every example above is a single run with default settings and no retouching; Pro 1.0 is still one click away if you prefer it.",
  outroCta: "Step on set",
  groupCta: "Recast a whole group, one new head per person",
  fine: `${CREDITS} credits an image · a failed swap costs nothing`,
  originalAlt: "The original photo",
  resultAlt: "Result with {model}",
  switchLabel: "Show",
};

const zhCN: CutCopy = {
  heroLine: "把任何头换进任何照片，人像或合影都可以。2.0 更像你选的那个人，在合照里无缝融合，还会跟随你照片里的光线。",
  heroCompare: "看 1.0 和 2.0 对比",
  eyebrow: "全新 · Nano HeadSwap Pro 2.0",
  cut: "导演剪辑版",
  lede: "同一个按钮，背后是全新的模型。同一张照片、同一个新头像，每个结果只生成一次，没有任何修图：向下滚动，看 {v1} 如何变成 {v2}。",
  tryIntro: "试用 Nano HeadSwap Pro 2.0",
  original: "原图",
  scroll: "向下滚动",
  newHead: "新头像",
  tryTake: "用你的照片试试 Pro 2.0",
  chapters: [
    {
      chip: "更像本人",
      num: "01 / 05 · 相似度",
      titleA: "就是这个人。",
      titleB: "而不是一个大概。",
      body: "换头的意义，在于换上你选的那个人。Pro 2.0 保留了更多让一张脸成为“这个人”的细节：眼睛的形状、笑容，还有看镜头的神态。",
      takes: [
        {
          key: "likeness",
          no: "镜头 01 · 戴头巾的人像",
          title: "换了主角，头巾却纹丝未动。",
          steps: ["拍摄时的原图。", "相似，但脸更柔和、更大众。", "她的眼睛、她的笑容、她的神情。头巾、光线和墙面都没有改变。"],
          refNote: "一张正面照片",
          word: "更像。",
        },
      ],
    },
    {
      chip: "合照无缝融合",
      num: "02 / 05 · 融合",
      titleA: "合照里换一个人。",
      titleB: "没有接缝，没有残影。",
      body: "在合照里换掉一个人，原来头发后面的背景必须重建。Pro 1.0 会留下旧头的痕迹；Pro 2.0 会重建它身后的场景，新头像就像拍照时本来就在那里。",
      takes: [
        {
          key: "blend1",
          no: "镜头 02 · 车站大厅里的三个朋友",
          title: "留意他头发周围的墙面。",
          steps: ["只有右边的男士换上新头像。", "墙上还留着他原来头发的淡淡轮廓。", "新头像身后的墙面被完整重建，旧头不留一丝痕迹。"],
          refNote: "一张正面照片",
          word: "无缝。",
        },
        {
          key: "blend2",
          no: "镜头 03 · 从下往上拍的围圈合影",
          title: "明亮的天空、陡峭的角度、紧挨的头。",
          steps: ["穿橙色衣服的女士换上新头像。", "她头部周围的天空泛起一层白雾。", "无论是对着天空，还是挨着身边的人，边缘都干干净净。"],
          refNote: "一张正面照片",
          word: "无缝。",
        },
      ],
    },
    {
      chip: "真实肤质",
      num: "03 / 05 · 质感",
      titleA: "属于这张照片的皮肤，",
      titleB: "而不是贴上去的。",
      body: "新换上的脸，必须看起来和周围的人晒着同一片阳光。Pro 1.0 有时会让脸比旁边的手和朋友更苍白、更扁平；Pro 2.0 会用和整张照片一致的光线、颜色与柔和度来呈现皮肤。",
      takes: [
        {
          key: "skin",
          no: "镜头 04 · 夕阳下的五个朋友",
          title: "把他的脸和搭在他肩上的手比一比。",
          steps: ["温暖的低角度阳光。系粉色领带的男士换上新头像。", "脸更苍白、更扁平，和朋友们被阳光照亮的皮肤不搭。", "和身边的手、身边的脸一样温暖柔和的肤色。"],
          refNote: "一张正面照片",
          word: "真实。",
        },
      ],
    },
    {
      chip: "任意角度",
      num: "04 / 05 · 角度",
      titleA: "从上往下拍，侧过脸去，",
      titleB: "依然是这个人。",
      body: "新头像通常来自一张正对镜头的照片，而场景照片却很少是正面的。Pro 2.0 会按照被替换的头的姿态重建新头像：低着下巴、抬眼、手放在唇边。",
      takes: [
        {
          key: "angle",
          no: "镜头 05 · 高机位时尚大片",
          title: "放进一张正面大头照，得到一个俯视的姿态。",
          steps: ["头微微低下，眼睛向上看，手指放在唇边。", "退回成大头照的正面姿态，原图的姿势丢失了。", "新的脸保持原来的姿势，手和衣领与拍摄时完全一样。"],
          refNote: "一张正面大头照",
          word: "任意角度。",
        },
      ],
    },
    {
      chip: "你的光线",
      num: "05 / 05 · 光线",
      titleA: "是你的光线，",
      titleB: "不是他们的。",
      body: "新头像是别人在别的地方、在别的光线下拍的。Pro 2.0 会按你的照片重新打光：光的方向、脸的阴影面、滤色片的颜色。",
      takes: [
        {
          key: "light2",
          no: "镜头 06 · 青色与红色滤光",
          title: "一张日光下的大头照，放进霓虹影棚。",
          steps: ["青色主光、红色背景，一只手挡住一只眼睛。", "青色的光在新脸上被冲淡了。", "脸和手、外套一样，染上了青色的光。"],
          refNote: "户外日光",
          word: "你的光。",
        },
      ],
    },
  ],
  outroB: "现已开拍。",
  outroBody: "价格不变，步骤不变。上面每个例子都只生成一次，使用默认设置，没有任何修图；如果你更喜欢 Pro 1.0，它也依然一键可选。",
  outroCta: "开拍",
  groupCta: "为整张合照换角，每人一个新头像",
  fine: `每张图 ${CREDITS} 积分 · 失败不扣费`,
  originalAlt: "原图",
  resultAlt: "{model} 的结果",
  switchLabel: "查看",
};

const ja: CutCopy = {
  heroLine: "どんな写真にも、どんな頭を。ポートレートでも集合写真でも。2.0 は選んだ人の顔をより忠実に再現し、集合写真にも継ぎ目なくなじみ、あなたの写真の光をまといます。",
  heroCompare: "1.0 と 2.0 を比べる",
  eyebrow: "新登場 · Nano HeadSwap Pro 2.0",
  cut: "ディレクターズ・カット",
  lede: "同じボタンの奥に、新しいモデル。同じ写真、同じ新しい頭、それぞれ1回だけ生成してレタッチなし。スクロールして、{v1} が {v2} に変わる様子をご覧ください。",
  tryIntro: "Nano HeadSwap Pro 2.0 を試す",
  original: "元の写真",
  scroll: "スクロール",
  newHead: "新しい頭",
  tryTake: "あなたの写真で Pro 2.0 を試す",
  chapters: [
    {
      chip: "より本人らしく",
      num: "01 / 05 · 似ている度",
      titleA: "ちゃんと、その人に見える。",
      titleB: "それらしい誰か、ではなく。",
      body: "ヘッドスワップで大切なのは、選んだその人になること。Pro 2.0 は、目の形、笑顔、カメラの見つめ方など、その人らしさをより多く引き継ぎます。",
      takes: [
        {
          key: "likeness",
          no: "テイク 01 · ヘッドスカーフのポートレート",
          title: "主役が替わっても、スカーフはそのまま。",
          steps: ["撮影したままの写真。", "よく似ているが、やわらかく平均的な顔に。", "彼女の目、彼女の笑顔、彼女の表情。スカーフも光も壁も変わりません。"],
          refNote: "正面を向いた写真1枚",
          word: "本人らしく。",
        },
      ],
    },
    {
      chip: "集合写真になじむ",
      num: "02 / 05 · なじみ",
      titleA: "集合写真の一人を新しく。",
      titleB: "つなぎ目も、残像もなし。",
      body: "集合写真で一人だけ入れ替えると、元の髪の後ろにあった背景を作り直す必要があります。Pro 1.0 は元の頭の跡を残すことがありました。Pro 2.0 は後ろの景色を作り直すので、新しい頭が撮影のときからそこにいたように見えます。",
      takes: [
        {
          key: "blend1",
          no: "テイク 02 · 駅のホールにいる3人の友人",
          title: "彼の髪のまわりの壁に注目。",
          steps: ["右の男性だけが新しい頭に。", "壁に元の髪の輪郭がうっすら残っています。", "新しい頭の後ろの壁がきれいに作り直され、元の頭の跡はありません。"],
          refNote: "正面を向いた写真1枚",
          word: "シームレス。",
        },
        {
          key: "blend2",
          no: "テイク 03 · 下から見上げた円陣",
          title: "明るい空、急な角度、触れ合う頭。",
          steps: ["オレンジの服の女性が新しい頭に。", "頭のまわりの空に白いもやが広がります。", "空との境目も、隣の頭との境目もくっきり。"],
          refNote: "正面を向いた写真1枚",
          word: "シームレス。",
        },
      ],
    },
    {
      chip: "本物の肌",
      num: "03 / 05 · 質感",
      titleA: "その写真の肌になる。",
      titleB: "上から貼ったのではなく。",
      body: "新しい顔は、まわりの人と同じ日差しの中にいるように見えなければなりません。Pro 1.0 では、顔が手や隣の友人より白っぽく平板になることがありました。Pro 2.0 は、写真のほかの部分と同じ光、色、やわらかさで肌を描きます。",
      takes: [
        {
          key: "skin",
          no: "テイク 04 · 夕日の中の5人の友人",
          title: "彼の顔と、肩に置かれた手を見比べてください。",
          steps: ["暖かく低い日差し。ピンクのネクタイの男性が新しい頭に。", "白っぽく平板な顔で、日に照らされた友人たちの肌と合いません。", "まわりの手や顔と同じ、暖かくやわらかな肌。"],
          refNote: "正面を向いた写真1枚",
          word: "リアル。",
        },
      ],
    },
    {
      chip: "どんな角度でも",
      num: "04 / 05 · 角度",
      titleA: "上から撮っても、横を向いても。",
      titleB: "ちゃんとその人。",
      body: "新しい頭はたいてい正面を向いた写真ですが、シーンの写真が正面向きであることはまれです。Pro 2.0 は、置き換える頭のポーズに合わせて新しい頭を作り直します。あごを引き、上目づかいで、唇に手を添えて。",
      takes: [
        {
          key: "angle",
          no: "テイク 05 · ハイアングルのエディトリアル",
          title: "正面の顔写真から、見下ろしたポーズへ。",
          steps: ["うつむき気味に上目づかい、指を唇に。", "顔写真の正面向きのポーズに戻ってしまい、元のポーズが失われます。", "新しい顔が元のポーズのまま。手も襟も撮影したとおり。"],
          refNote: "正面を向いた顔写真",
          word: "どんな角度も。",
        },
      ],
    },
    {
      chip: "あなたの光",
      num: "05 / 05 · ライティング",
      titleA: "あなたの写真の光で。",
      titleB: "よその光ではなく。",
      body: "新しい頭は、別の人が、別の場所で、別の光で撮ったもの。Pro 2.0 はあなたの写真に合わせてライティングし直します。光の向き、顔の影の側、カラーフィルターの色まで。",
      takes: [
        {
          key: "light2",
          no: "テイク 06 · ティールと赤のカラーフィルター",
          title: "昼間の顔写真を、ネオンのスタジオへ。",
          steps: ["ティールのキーライト、赤い背景、片目を覆う手。", "新しい顔の上でティールの光が薄れてしまいます。", "手やジャケットと同じように、顔もティールの光をまといます。"],
          refNote: "屋外、昼の光",
          word: "あなたの光。",
        },
      ],
    },
  ],
  outroB: "クランクイン。",
  outroBody: "価格もステップも同じ。上の例はすべて、標準設定で1回だけ生成し、レタッチはしていません。Pro 1.0 がお好みなら、ワンクリックで選べます。",
  outroCta: "撮影開始",
  groupCta: "集合写真をまるごと配役、一人ずつ新しい頭に",
  fine: `1枚 ${CREDITS} クレジット · 失敗したスワップは無料`,
  originalAlt: "元の写真",
  resultAlt: "{model} の結果",
  switchLabel: "表示",
};

const ko: CutCopy = {
  heroLine: "어떤 사진에든 어떤 얼굴이든, 인물 사진도 단체 사진도. 2.0은 고른 사람의 얼굴을 더 닮게 담고, 단체 사진에도 이음매 없이 어울리며, 내 사진의 빛을 그대로 입습니다.",
  heroCompare: "1.0과 2.0 비교하기",
  eyebrow: "신규 · Nano HeadSwap Pro 2.0",
  cut: "디렉터스 컷",
  lede: "같은 버튼 뒤의 새로운 모델. 같은 사진, 같은 새 얼굴, 각각 한 번만 생성하고 보정은 하지 않았습니다. 스크롤하면 {v1}이 {v2}으로 바뀌는 모습을 볼 수 있습니다.",
  tryIntro: "Nano HeadSwap Pro 2.0 사용해 보기",
  original: "원본",
  scroll: "스크롤",
  newHead: "새 얼굴",
  tryTake: "내 사진으로 Pro 2.0 사용해 보기",
  chapters: [
    {
      chip: "더 닮은 얼굴",
      num: "01 / 05 · 닮음",
      titleA: "정말 그 사람처럼.",
      titleB: "비슷한 누군가가 아니라.",
      body: "헤드 스왑의 핵심은 내가 고른 바로 그 사람입니다. Pro 2.0은 눈매, 미소, 카메라를 바라보는 방식처럼 그 사람다움을 더 많이 옮겨 옵니다.",
      takes: [
        {
          key: "likeness",
          no: "테이크 01 · 히잡을 쓴 인물 사진",
          title: "주인공은 바뀌어도 히잡은 그대로.",
          steps: ["촬영한 그대로의 사진.", "잘 맞지만 더 부드럽고 평범한 얼굴.", "그녀의 눈, 그녀의 미소, 그녀의 표정. 히잡과 조명, 벽은 그대로입니다."],
          refNote: "정면 사진 한 장",
          word: "더 닮게.",
        },
      ],
    },
    {
      chip: "단체 사진에 자연스럽게",
      num: "02 / 05 · 합성",
      titleA: "단체 사진 속 한 사람만 새롭게.",
      titleB: "이음매도, 잔상도 없이.",
      body: "단체 사진에서 한 사람을 바꾸면 원래 머리 뒤의 배경을 새로 만들어야 합니다. Pro 1.0은 예전 머리의 흔적을 남기곤 했습니다. Pro 2.0은 뒤의 장면을 다시 만들어, 새 얼굴이 촬영 때부터 그 자리에 있었던 것처럼 보입니다.",
      takes: [
        {
          key: "blend1",
          no: "테이크 02 · 역 대합실의 세 친구",
          title: "그의 머리카락 주변 벽을 보세요.",
          steps: ["오른쪽 남성만 새 얼굴로 바뀝니다.", "벽에 예전 머리카락의 흐릿한 윤곽이 남아 있습니다.", "새 얼굴 뒤의 벽이 다시 만들어져 예전 머리의 흔적이 없습니다."],
          refNote: "정면 사진 한 장",
          word: "매끄럽게.",
        },
        {
          key: "blend2",
          no: "테이크 03 · 아래에서 올려다본 어깨동무",
          title: "밝은 하늘, 가파른 각도, 맞닿은 머리.",
          steps: ["주황색 옷의 여성이 새 얼굴로 바뀝니다.", "그녀의 머리 주변 하늘에 하얀 안개가 번집니다.", "하늘과도, 옆 사람의 머리와도 경계가 깔끔합니다."],
          refNote: "정면 사진 한 장",
          word: "매끄럽게.",
        },
      ],
    },
    {
      chip: "진짜 피부",
      num: "03 / 05 · 질감",
      titleA: "사진에 어울리는 피부.",
      titleB: "위에 붙인 것이 아니라.",
      body: "새 얼굴은 주변 사람들과 같은 햇살 아래 있는 것처럼 보여야 합니다. Pro 1.0은 얼굴이 손이나 옆 친구보다 창백하고 밋밋하게 남기도 했습니다. Pro 2.0은 사진의 나머지 부분과 같은 빛, 색, 부드러움으로 피부를 표현합니다.",
      takes: [
        {
          key: "skin",
          no: "테이크 04 · 저녁 햇살 속 다섯 친구",
          title: "그의 얼굴과 어깨에 올린 손을 비교해 보세요.",
          steps: ["따뜻하고 낮은 햇살. 분홍 넥타이의 남성이 새 얼굴로 바뀝니다.", "햇빛을 받은 친구들의 피부와 어울리지 않는 창백하고 밋밋한 얼굴.", "주변의 손과 얼굴처럼 따뜻하고 부드러운 피부."],
          refNote: "정면 사진 한 장",
          word: "진짜.",
        },
      ],
    },
    {
      chip: "어떤 각도든",
      num: "04 / 05 · 각도",
      titleA: "위에서 찍어도, 고개를 돌려도.",
      titleB: "여전히 그 사람.",
      body: "새 얼굴은 보통 정면 사진에서 오지만, 장면 사진은 정면인 경우가 드뭅니다. Pro 2.0은 바뀌는 머리의 자세 그대로 새 얼굴을 다시 만듭니다. 턱을 당기고, 눈을 치켜뜨고, 입술에 손을 댄 채로.",
      takes: [
        {
          key: "angle",
          no: "테이크 05 · 하이 앵글 화보",
          title: "정면 증명사진을 넣으면, 내려다보는 자세로.",
          steps: ["고개를 숙이고 눈은 위로, 손가락은 입술에.", "증명사진의 정면 자세로 돌아가 원래 자세가 사라집니다.", "원래 자세 그대로의 새 얼굴. 손과 옷깃도 촬영한 그대로."],
          refNote: "정면을 본 증명사진",
          word: "어떤 각도든.",
        },
      ],
    },
    {
      chip: "내 사진의 빛",
      num: "05 / 05 · 조명",
      titleA: "내 사진의 빛으로,",
      titleB: "다른 사진의 빛이 아니라.",
      body: "새 얼굴은 다른 사람이, 다른 곳에서, 다른 빛으로 찍은 것입니다. Pro 2.0은 빛의 방향, 얼굴의 그림자 쪽, 컬러 젤의 색까지 내 사진에 맞게 다시 조명합니다.",
      takes: [
        {
          key: "light2",
          no: "테이크 06 · 청록색과 빨간색 젤",
          title: "낮에 찍은 증명사진을 네온 스튜디오로.",
          steps: ["청록색 키 라이트, 빨간 배경, 한쪽 눈을 가린 손.", "새 얼굴에서 청록색 빛이 바랩니다.", "손과 재킷처럼 얼굴에도 청록색 빛이 입혀집니다."],
          refNote: "야외, 낮의 빛",
          word: "내 사진의 빛.",
        },
      ],
    },
  ],
  outroB: "이제 촬영 시작.",
  outroBody: "가격도, 세 단계도 그대로입니다. 위의 모든 예시는 기본 설정으로 한 번만 생성했고 보정하지 않았습니다. Pro 1.0이 더 좋다면 클릭 한 번으로 고를 수 있습니다.",
  outroCta: "촬영 시작",
  groupCta: "단체 사진 전체를 새로 캐스팅, 한 사람마다 새 얼굴 하나",
  fine: `이미지당 ${CREDITS} 크레딧 · 실패한 스왑은 무료`,
  originalAlt: "원본 사진",
  resultAlt: "{model} 결과",
  switchLabel: "보기",
};

const es: CutCopy = {
  heroLine: "Pon cualquier cabeza en cualquier foto, retrato o de grupo. La versión 2.0 conserva más de la cara que eliges, se integra sin costuras en las fotos de grupo y toma la luz de tu escena.",
  heroCompare: "Compara 1.0 y 2.0",
  eyebrow: "Nuevo · Nano HeadSwap Pro 2.0",
  cut: "El montaje del director",
  lede: "Un modelo nuevo detrás del mismo botón. La misma foto, la misma cabeza nueva, una sola pasada y sin retoques: desplázate para ver cómo {v1} se convierte en {v2}.",
  tryIntro: "Prueba Nano HeadSwap Pro 2.0",
  original: "Original",
  scroll: "Desplázate",
  newHead: "La cabeza nueva",
  tryTake: "Prueba Pro 2.0 con tu foto",
  chapters: [
    {
      chip: "Más parecido",
      num: "01 / 05 · Parecido",
      titleA: "Se parece a esa persona.",
      titleB: "No a una aproximación.",
      body: "Lo que importa en un cambio de cabeza es la persona que eliges. Pro 2.0 conserva más de lo que hace que una cara sea suya: la forma de los ojos, la sonrisa, la manera de mirar a la cámara.",
      takes: [
        {
          key: "likeness",
          no: "Toma 01 · Retrato con pañuelo",
          title: "Una nueva protagonista, y el pañuelo sigue exactamente donde estaba.",
          steps: ["La foto tal como se tomó.", "Se parece, pero con una cara más suave y genérica.", "Sus ojos, su sonrisa, su mirada. El pañuelo, la luz y la pared no cambian."],
          refNote: "una foto de frente",
          word: "Más fiel.",
        },
      ],
    },
    {
      chip: "Integrado en grupos",
      num: "02 / 05 · Integración",
      titleA: "Una cabeza nueva en el grupo.",
      titleB: "Sin costuras ni fantasmas.",
      body: "Al cambiar a una persona en una foto de grupo, hay que reconstruir el fondo que quedaba detrás de su pelo. Pro 1.0 dejaba rastros de la cabeza anterior. Pro 2.0 reconstruye la escena detrás, y la cabeza nueva parece haber estado allí cuando se tomó la foto.",
      takes: [
        {
          key: "blend1",
          no: "Toma 02 · Tres amigos en el vestíbulo de una estación",
          title: "Fíjate en la pared alrededor de su pelo.",
          steps: ["Solo el hombre de la derecha recibe la cabeza nueva.", "En la pared queda un contorno pálido de su pelo anterior.", "La pared se reconstruye detrás de la cabeza nueva. No queda nada de la anterior."],
          refNote: "una foto de frente",
          word: "Sin costuras.",
        },
        {
          key: "blend2",
          no: "Toma 03 · Un corro visto desde abajo",
          title: "Cielo luminoso, ángulo pronunciado, cabezas que se tocan.",
          steps: ["La mujer de naranja recibe la cabeza nueva.", "Una neblina blanca se extiende por el cielo alrededor de su cabeza.", "Bordes limpios contra el cielo y contra las cabezas de al lado."],
          refNote: "una foto de frente",
          word: "Sin costuras.",
        },
      ],
    },
    {
      chip: "Piel real",
      num: "03 / 05 · Textura",
      titleA: "Una piel que pertenece a la foto.",
      titleB: "No pegada encima.",
      body: "Una cara nueva tiene que parecer bajo el mismo sol que todos los demás. Con Pro 1.0 la cara podía quedar más pálida y plana que las manos y los amigos de al lado. Pro 2.0 reproduce la piel con la misma luz, el mismo color y la misma suavidad que el resto de la foto.",
      takes: [
        {
          key: "skin",
          no: "Toma 04 · Cinco amigos al sol de la tarde",
          title: "Compara su cara con las manos sobre sus hombros.",
          steps: ["Sol bajo y cálido. El hombre de la corbata rosa recibe la cabeza nueva.", "Una cara más pálida y plana que no encaja con la piel soleada de sus amigos.", "La misma piel cálida y suave que las manos y las caras que lo rodean."],
          refNote: "una foto de frente",
          word: "Real.",
        },
      ],
    },
    {
      chip: "Cualquier ángulo",
      num: "04 / 05 · Ángulos",
      titleA: "Desde arriba. De lado.",
      titleB: "Sigue siendo esa persona.",
      body: "La cabeza nueva suele venir de una foto de frente, y la escena casi nunca lo es. Pro 2.0 reconstruye la cabeza nueva en la pose de la que sustituye: barbilla baja, mirada hacia arriba, la mano en los labios.",
      takes: [
        {
          key: "angle",
          no: "Toma 05 · Editorial, cámara alta",
          title: "Entra un retrato de frente, sale una pose mirando hacia abajo.",
          steps: ["Cabeza inclinada, mirada hacia arriba, dedos en los labios.", "Vuelve a la pose de frente del retrato y se pierde la pose de la foto.", "La cara nueva en la pose original, con la mano y el cuello tal como se tomaron."],
          refNote: "un retrato de frente",
          word: "Cualquier ángulo.",
        },
      ],
    },
    {
      chip: "Tu luz",
      num: "05 / 05 · Iluminación",
      titleA: "Tu luz,",
      titleB: "no la suya.",
      body: "La cabeza nueva la iluminó otra persona, en otro lugar. Pro 2.0 la vuelve a iluminar para que encaje con tu foto: la dirección de la luz, el lado en sombra de la cara, el color del filtro.",
      takes: [
        {
          key: "light2",
          no: "Toma 06 · Filtros verde azulado y rojo",
          title: "Un retrato con luz de día dentro de un estudio de neón.",
          steps: ["Luz principal verde azulada, fondo rojo, una mano sobre un ojo.", "La luz verde azulada se desvanece en la cara nueva.", "La cara toma la luz verde azulada igual que la mano y la chaqueta."],
          refNote: "luz de día, exterior",
          word: "Tu luz.",
        },
      ],
    },
  ],
  outroB: "Ya en el set.",
  outroBody: "El mismo precio y los mismos tres pasos. Cada ejemplo de arriba es una sola pasada con los ajustes por defecto y sin retoques; Pro 1.0 sigue a un clic si lo prefieres.",
  outroCta: "Entra al set",
  groupCta: "Cambia a todo un grupo, una cabeza nueva por persona",
  fine: `${CREDITS} créditos por imagen · un cambio fallido no cuesta nada`,
  originalAlt: "La foto original",
  resultAlt: "Resultado con {model}",
  switchLabel: "Ver",
};

const ptBR: CutCopy = {
  heroLine: "Coloque qualquer cabeça em qualquer foto, retrato ou de grupo. A versão 2.0 preserva mais do rosto que você escolheu, se integra sem emendas em fotos de grupo e assume a luz da sua cena.",
  heroCompare: "Compare 1.0 e 2.0",
  eyebrow: "Novo · Nano HeadSwap Pro 2.0",
  cut: "A versão do diretor",
  lede: "Um modelo novo por trás do mesmo botão. A mesma foto, a mesma cabeça nova, uma única geração e sem retoques: role a página para ver {v1} virar {v2}.",
  tryIntro: "Experimente o Nano HeadSwap Pro 2.0",
  original: "Original",
  scroll: "Role",
  newHead: "A cabeça nova",
  tryTake: "Experimente o Pro 2.0 na sua foto",
  chapters: [
    {
      chip: "Mais parecido",
      num: "01 / 05 · Semelhança",
      titleA: "Parece mesmo a pessoa.",
      titleB: "Não um palpite.",
      body: "O que importa numa troca de cabeça é a pessoa que você escolheu. O Pro 2.0 preserva mais do que faz um rosto ser daquela pessoa: o formato dos olhos, o sorriso, o jeito de olhar para a câmera.",
      takes: [
        {
          key: "likeness",
          no: "Tomada 01 · Retrato com lenço",
          title: "Uma nova protagonista, e o lenço continua exatamente onde estava.",
          steps: ["A foto como foi tirada.", "Parecida, mas com um rosto mais suave e genérico.", "Os olhos dela, o sorriso dela, o olhar dela. O lenço, a luz e a parede não mudam."],
          refNote: "uma foto de frente",
          word: "Mais fiel.",
        },
      ],
    },
    {
      chip: "Integrado em grupos",
      num: "02 / 05 · Integração",
      titleA: "Uma cabeça nova no grupo.",
      titleB: "Sem emendas, sem fantasmas.",
      body: "Ao trocar uma pessoa numa foto de grupo, o fundo atrás do cabelo antigo precisa ser reconstruído. O Pro 1.0 deixava marcas da cabeça antiga. O Pro 2.0 reconstrói a cena por trás, e a cabeça nova parece estar ali desde o momento da foto.",
      takes: [
        {
          key: "blend1",
          no: "Tomada 02 · Três amigos no saguão de uma estação",
          title: "Repare na parede em volta do cabelo dele.",
          steps: ["Só o homem da direita recebe a cabeça nova.", "Um contorno claro do cabelo antigo ainda aparece na parede.", "A parede é reconstruída atrás da cabeça nova. Nada sobra da antiga."],
          refNote: "uma foto de frente",
          word: "Sem emendas.",
        },
        {
          key: "blend2",
          no: "Tomada 03 · Uma roda vista de baixo",
          title: "Céu claro, ângulo acentuado, cabeças encostadas.",
          steps: ["A mulher de laranja recebe a cabeça nova.", "Uma névoa branca se espalha pelo céu em volta da cabeça dela.", "Bordas limpas contra o céu e contra as cabeças ao lado."],
          refNote: "uma foto de frente",
          word: "Sem emendas.",
        },
      ],
    },
    {
      chip: "Pele real",
      num: "03 / 05 · Textura",
      titleA: "Uma pele que pertence à foto.",
      titleB: "Não colada por cima.",
      body: "Um rosto novo precisa parecer estar sob o mesmo sol que todos ao redor. Com o Pro 1.0, o rosto podia ficar mais pálido e chapado que as mãos e os amigos ao lado. O Pro 2.0 reproduz a pele com a mesma luz, a mesma cor e a mesma suavidade do resto da foto.",
      takes: [
        {
          key: "skin",
          no: "Tomada 04 · Cinco amigos no sol do fim de tarde",
          title: "Compare o rosto dele com as mãos nos ombros dele.",
          steps: ["Sol baixo e quente. O homem de gravata rosa recebe a cabeça nova.", "Um rosto mais pálido e chapado, que não combina com a pele ensolarada dos amigos.", "A mesma pele quente e suave das mãos e dos rostos ao redor."],
          refNote: "uma foto de frente",
          word: "Real.",
        },
      ],
    },
    {
      chip: "Qualquer ângulo",
      num: "04 / 05 · Ângulos",
      titleA: "Visto de cima. De lado.",
      titleB: "Ainda é a pessoa.",
      body: "A cabeça nova costuma vir de uma foto de frente, e a cena quase nunca é assim. O Pro 2.0 reconstrói a cabeça nova na pose da que ela substitui: queixo baixo, olhar para cima, mão nos lábios.",
      takes: [
        {
          key: "angle",
          no: "Tomada 05 · Editorial, câmera alta",
          title: "Entra um retrato de frente, sai uma pose olhando para baixo.",
          steps: ["Cabeça inclinada para baixo, olhar para cima, dedos nos lábios.", "Volta à pose de frente do retrato, e a pose da foto se perde.", "O rosto novo na pose original, com a mão e a gola exatamente como na foto."],
          refNote: "um retrato de frente",
          word: "Qualquer ângulo.",
        },
      ],
    },
    {
      chip: "Sua luz",
      num: "05 / 05 · Iluminação",
      titleA: "A sua luz,",
      titleB: "não a deles.",
      body: "A cabeça nova foi iluminada por outra pessoa, em outro lugar. O Pro 2.0 refaz a iluminação para combinar com a sua foto: a direção da luz, o lado do rosto na sombra, a cor do filtro.",
      takes: [
        {
          key: "light2",
          no: "Tomada 06 · Filtros verde-azulado e vermelho",
          title: "Um retrato com luz do dia num estúdio de neon.",
          steps: ["Luz principal verde-azulada, fundo vermelho, uma mão sobre um olho.", "A luz verde-azulada desbota no rosto novo.", "O rosto recebe a luz verde-azulada assim como a mão e a jaqueta."],
          refNote: "luz do dia, ao ar livre",
          word: "Sua luz.",
        },
      ],
    },
  ],
  outroB: "Já no set.",
  outroBody: "O mesmo preço e os mesmos três passos. Cada exemplo acima é uma única geração com as configurações padrão e sem retoques; o Pro 1.0 continua a um clique, se você preferir.",
  outroCta: "Entrar no set",
  groupCta: "Troque um grupo inteiro, uma cabeça nova para cada pessoa",
  fine: `${CREDITS} créditos por imagem · uma troca que falha não custa nada`,
  originalAlt: "A foto original",
  resultAlt: "Resultado com o {model}",
  switchLabel: "Ver",
};

const de: CutCopy = {
  heroLine: "Setze jeden Kopf in jedes Foto, Porträt oder Gruppenbild. Version 2.0 übernimmt mehr vom Gesicht, das du besetzt, fügt sich nahtlos in Gruppenfotos ein und nimmt das Licht deiner Szene an.",
  heroCompare: "1.0 und 2.0 vergleichen",
  eyebrow: "Neu · Nano HeadSwap Pro 2.0",
  cut: "Der Director's Cut",
  lede: "Ein neues Modell hinter demselben Knopf. Dasselbe Foto, derselbe neue Kopf, je ein Durchlauf, keine Retusche: Scrolle und sieh zu, wie aus {v1} {v2} wird.",
  tryIntro: "Nano HeadSwap Pro 2.0 ausprobieren",
  original: "Original",
  scroll: "Scrollen",
  newHead: "Der neue Kopf",
  tryTake: "Pro 2.0 mit deinem Foto ausprobieren",
  chapters: [
    {
      chip: "Ähnlicher",
      num: "01 / 05 · Ähnlichkeit",
      titleA: "Es sieht aus wie sie.",
      titleB: "Nicht wie eine Annäherung.",
      body: "Bei einem Kopftausch geht es um die Person, die du besetzt. Pro 2.0 übernimmt mehr von dem, was ein Gesicht ausmacht: die Form der Augen, das Lächeln, den Blick in die Kamera.",
      takes: [
        {
          key: "likeness",
          no: "Take 01 · Porträt mit Kopftuch",
          title: "Eine neue Hauptrolle, und das Kopftuch sitzt genau wie vorher.",
          steps: ["Das Foto, wie es aufgenommen wurde.", "Ähnlich, aber mit einem weicheren, allgemeineren Gesicht.", "Ihre Augen, ihr Lächeln, ihr Blick. Tuch, Licht und Wand bleiben unverändert."],
          refNote: "ein Foto von vorn",
          word: "Echter.",
        },
      ],
    },
    {
      chip: "Nahtlos in Gruppen",
      num: "02 / 05 · Einbettung",
      titleA: "Ein neuer Kopf in der Gruppe.",
      titleB: "Ohne Nähte, ohne Geister.",
      body: "Wer in einem Gruppenfoto eine Person austauscht, muss den Hintergrund hinter ihren alten Haaren neu aufbauen. Pro 1.0 ließ Spuren des alten Kopfes zurück. Pro 2.0 baut die Szene dahinter neu auf, sodass der neue Kopf aussieht, als wäre er beim Fotografieren schon da gewesen.",
      takes: [
        {
          key: "blend1",
          no: "Take 02 · Drei Freunde in einer Bahnhofshalle",
          title: "Achte auf die Wand um seine Haare.",
          steps: ["Nur der Mann rechts bekommt den neuen Kopf.", "Ein heller Umriss seiner alten Haare ist noch auf der Wand.", "Die Wand hinter dem neuen Kopf ist neu aufgebaut. Vom alten bleibt nichts."],
          refNote: "ein Foto von vorn",
          word: "Nahtlos.",
        },
        {
          key: "blend2",
          no: "Take 03 · Eine Runde, von unten gesehen",
          title: "Heller Himmel, steiler Winkel, Köpfe, die sich berühren.",
          steps: ["Die Frau in Orange bekommt den neuen Kopf.", "Ein weißer Schleier legt sich um ihren Kopf über den Himmel.", "Saubere Kanten gegen den Himmel und gegen die Köpfe daneben."],
          refNote: "ein Foto von vorn",
          word: "Nahtlos.",
        },
      ],
    },
    {
      chip: "Echte Haut",
      num: "03 / 05 · Textur",
      titleA: "Haut, die ins Foto gehört.",
      titleB: "Nicht darübergeklebt.",
      body: "Ein neues Gesicht muss aussehen, als stünde es in derselben Sonne wie alle anderen. Bei Pro 1.0 konnte das Gesicht blasser und flacher wirken als die Hände und die Freunde daneben. Pro 2.0 gibt die Haut im selben Licht, in derselben Farbe und Weichheit wieder wie den Rest des Fotos.",
      takes: [
        {
          key: "skin",
          no: "Take 04 · Fünf Freunde in der Abendsonne",
          title: "Vergleiche sein Gesicht mit den Händen auf seinen Schultern.",
          steps: ["Warme, tief stehende Sonne. Der Mann mit der rosa Krawatte bekommt den neuen Kopf.", "Ein blasseres, flacheres Gesicht, das nicht zur sonnigen Haut seiner Freunde passt.", "Dieselbe warme, weiche Haut wie die Hände und Gesichter um ihn herum."],
          refNote: "ein Foto von vorn",
          word: "Echt.",
        },
      ],
    },
    {
      chip: "Jeder Winkel",
      num: "04 / 05 · Winkel",
      titleA: "Von oben fotografiert. Abgewandt.",
      titleB: "Immer noch sie.",
      body: "Der neue Kopf stammt meist von einem Foto von vorn, die Szene dagegen selten. Pro 2.0 baut den neuen Kopf in der Haltung des ersetzten Kopfes auf: Kinn gesenkt, Blick nach oben, die Hand an den Lippen.",
      takes: [
        {
          key: "angle",
          no: "Take 05 · Editorial, hohe Kamera",
          title: "Ein Porträt von vorn hinein, eine Pose mit gesenktem Kopf heraus.",
          steps: ["Kopf gesenkt, Blick nach oben, Finger an den Lippen.", "Fällt in die frontale Pose des Porträts zurück, und die Pose des Fotos geht verloren.", "Das neue Gesicht in der ursprünglichen Pose, Hand und Kragen genau wie aufgenommen."],
          refNote: "ein gerades Porträt von vorn",
          word: "Jeder Winkel.",
        },
      ],
    },
    {
      chip: "Dein Licht",
      num: "05 / 05 · Licht",
      titleA: "Dein Licht,",
      titleB: "nicht ihres.",
      body: "Der neue Kopf wurde von jemand anderem, woanders beleuchtet. Pro 2.0 leuchtet ihn passend zu deinem Foto neu aus: die Richtung des Lichts, die Schattenseite des Gesichts, die Farbe der Folie.",
      takes: [
        {
          key: "light2",
          no: "Take 06 · Petrol- und Rotfolien",
          title: "Ein Porträt bei Tageslicht in einem Neonstudio.",
          steps: ["Petrolfarbenes Führungslicht, roter Hintergrund, eine Hand über einem Auge.", "Das petrolfarbene Licht verblasst auf dem neuen Gesicht.", "Das Gesicht nimmt das petrolfarbene Licht an wie die Hand und die Jacke."],
          refNote: "Tageslicht, draußen",
          word: "Dein Licht.",
        },
      ],
    },
  ],
  outroB: "Jetzt am Set.",
  outroBody: "Gleicher Preis, gleiche drei Schritte. Jedes Beispiel oben ist ein einziger Durchlauf mit Standardeinstellungen und ohne Retusche; Pro 1.0 ist weiter nur einen Klick entfernt, wenn du es bevorzugst.",
  outroCta: "Ans Set",
  groupCta: "Eine ganze Gruppe neu besetzen, ein neuer Kopf pro Person",
  fine: `${CREDITS} Credits pro Bild · ein fehlgeschlagener Tausch kostet nichts`,
  originalAlt: "Das Originalfoto",
  resultAlt: "Ergebnis mit {model}",
  switchLabel: "Zeigen",
};

const fr: CutCopy = {
  heroLine: "Mettez n'importe quelle tête dans n'importe quelle photo, portrait ou photo de groupe. La version 2.0 garde davantage le visage choisi, se fond sans raccord dans les photos de groupe et prend la lumière de votre scène.",
  heroCompare: "Comparer 1.0 et 2.0",
  eyebrow: "Nouveau · Nano HeadSwap Pro 2.0",
  cut: "La version du réalisateur",
  lede: "Un nouveau modèle derrière le même bouton. La même photo, la même nouvelle tête, un seul rendu chacun, sans retouche : faites défiler pour voir {v1} devenir {v2}.",
  tryIntro: "Essayer Nano HeadSwap Pro 2.0",
  original: "Original",
  scroll: "Faites défiler",
  newHead: "La nouvelle tête",
  tryTake: "Essayer Pro 2.0 sur votre photo",
  chapters: [
    {
      chip: "Plus ressemblant",
      num: "01 / 05 · Ressemblance",
      titleA: "On la reconnaît.",
      titleB: "Pas une approximation.",
      body: "Tout l'intérêt d'un échange de tête, c'est la personne que vous choisissez. Pro 2.0 conserve davantage de ce qui fait un visage : la forme des yeux, le sourire, la façon de regarder l'objectif.",
      takes: [
        {
          key: "likeness",
          no: "Prise 01 · Portrait avec foulard",
          title: "Une nouvelle actrice principale, et le foulard reste exactement en place.",
          steps: ["La photo telle qu'elle a été prise.", "Ressemblant, mais avec un visage plus doux et plus banal.", "Ses yeux, son sourire, son regard. Le foulard, la lumière et le mur ne changent pas."],
          refNote: "une photo de face",
          word: "Plus vrai.",
        },
      ],
    },
    {
      chip: "Fondu dans le groupe",
      num: "02 / 05 · Intégration",
      titleA: "Une nouvelle tête dans le groupe.",
      titleB: "Sans raccord, sans fantôme.",
      body: "Quand on change une personne sur une photo de groupe, il faut reconstruire le décor derrière ses anciens cheveux. Pro 1.0 laissait des traces de l'ancienne tête. Pro 2.0 reconstruit la scène derrière, et la nouvelle tête semble avoir été là au moment de la photo.",
      takes: [
        {
          key: "blend1",
          no: "Prise 02 · Trois amis dans un hall de gare",
          title: "Regardez le mur autour de ses cheveux.",
          steps: ["Seul l'homme de droite reçoit la nouvelle tête.", "Un contour pâle de ses anciens cheveux reste sur le mur.", "Le mur est reconstruit derrière la nouvelle tête. Il ne reste rien de l'ancienne."],
          refNote: "une photo de face",
          word: "Sans raccord.",
        },
        {
          key: "blend2",
          no: "Prise 03 · Un cercle vu d'en bas",
          title: "Ciel lumineux, angle prononcé, têtes qui se touchent.",
          steps: ["La femme en orange reçoit la nouvelle tête.", "Un voile blanc s'étend sur le ciel autour de sa tête.", "Des contours nets contre le ciel et contre les têtes voisines."],
          refNote: "une photo de face",
          word: "Sans raccord.",
        },
      ],
    },
    {
      chip: "Une vraie peau",
      num: "03 / 05 · Texture",
      titleA: "Une peau qui appartient à la photo.",
      titleB: "Pas collée par-dessus.",
      body: "Un nouveau visage doit sembler baigné du même soleil que tous ceux qui l'entourent. Avec Pro 1.0, le visage pouvait paraître plus pâle et plus plat que les mains et les amis à côté. Pro 2.0 rend la peau dans la même lumière, la même couleur et la même douceur que le reste de la photo.",
      takes: [
        {
          key: "skin",
          no: "Prise 04 · Cinq amis au soleil du soir",
          title: "Comparez son visage aux mains posées sur ses épaules.",
          steps: ["Soleil bas et chaud. L'homme à la cravate rose reçoit la nouvelle tête.", "Un visage plus pâle et plus plat, qui ne va pas avec la peau ensoleillée de ses amis.", "La même peau chaude et douce que les mains et les visages autour de lui."],
          refNote: "une photo de face",
          word: "Réel.",
        },
      ],
    },
    {
      chip: "Tous les angles",
      num: "04 / 05 · Angles",
      titleA: "Vu d'en haut. De profil.",
      titleB: "Toujours la même personne.",
      body: "La nouvelle tête vient le plus souvent d'une photo de face, alors que la scène l'est rarement. Pro 2.0 reconstruit la nouvelle tête dans la pose de celle qu'elle remplace : menton baissé, regard levé, main sur les lèvres.",
      takes: [
        {
          key: "angle",
          no: "Prise 05 · Éditorial, caméra en hauteur",
          title: "Un portrait de face en entrée, une pose tête baissée en sortie.",
          steps: ["Tête inclinée, regard levé, doigts sur les lèvres.", "Revient à la pose de face du portrait, et la pose de la photo est perdue.", "Le nouveau visage dans la pose d'origine, la main et le col exactement comme sur la photo."],
          refNote: "un portrait bien de face",
          word: "Tous les angles.",
        },
      ],
    },
    {
      chip: "Votre lumière",
      num: "05 / 05 · Éclairage",
      titleA: "Votre lumière,",
      titleB: "pas la leur.",
      body: "La nouvelle tête a été éclairée par quelqu'un d'autre, ailleurs. Pro 2.0 la rééclaire pour l'accorder à votre photo : la direction de la lumière, le côté du visage dans l'ombre, la couleur de la gélatine.",
      takes: [
        {
          key: "light2",
          no: "Prise 06 · Gélatines bleu canard et rouge",
          title: "Un portrait en lumière du jour dans un studio néon.",
          steps: ["Lumière principale bleu canard, fond rouge, une main sur un œil.", "La lumière bleu canard s'efface sur le nouveau visage.", "Le visage prend la lumière bleu canard comme la main et la veste."],
          refNote: "lumière du jour, en extérieur",
          word: "Votre lumière.",
        },
      ],
    },
  ],
  outroB: "Moteur, ça tourne.",
  outroBody: "Même prix, mêmes trois étapes. Chaque exemple ci-dessus est un seul rendu avec les réglages par défaut et sans retouche ; Pro 1.0 reste à un clic si vous le préférez.",
  outroCta: "Entrer sur le plateau",
  groupCta: "Changez tout un groupe, une nouvelle tête par personne",
  fine: `${CREDITS} crédits par image · un échange raté ne coûte rien`,
  originalAlt: "La photo d'origine",
  resultAlt: "Résultat avec {model}",
  switchLabel: "Afficher",
};

export const CUT_COPY: Record<HsLocale, CutCopy> = { en, "zh-CN": zhCN, ja, ko, es, "pt-BR": ptBR, de, fr };
