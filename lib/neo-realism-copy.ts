import type { AppLocale } from "@/lib/i18n/locales";

/**
 * The words of app/components/neo-realism.tsx (why Neo looks filmed, skin figures, limits, questions) in every language of /neo.
 * English is the source (written 2026-12-23); the translations were added 2026-12-28 and say the same things, nothing more.
 * Figures and constants are filled in by the component: {name} the video studio, {time} Neo's time for a 10-second clip,
 * {max} the longest clip in seconds, {grant} the sign-up credits, {date} the hard-clip re-test date.
 * Rules kept from the English: "diffusion" and "trained and tuned in-house" are fine, the underlying model is never named;
 * realism claims are about Neo (Fast is not a diffusion model); no overall success rate. Rival names are plain text.
 */

export type NeoRealismCopy = {
  causesTitle: string;
  causes: { h: string; p: string; us: string }[];
  skinTitle: string;
  skinIntro: string;
  skinLink: string;
  skinCols: [string, string, string, string];
  skinClips: [string, string];
  hardLine: string;
  hardLink: string;
  limitsTitle: string;
  limits: [string, string, string];
  limitRefund: string;
  specsLink: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  /** Minutes unit for {time} ("6–7 min" in English). */
  minutes: string;
};

export const NEO_REALISM_COPY: Record<AppLocale, NeoRealismCopy> = {
  en: {
    causesTitle: "Why face swaps look pasted on, and what Neo does instead",
    causes: [
      {
        h: "A small face, enlarged",
        p: "Classic face swappers make the new face at about 128×128 pixels and stretch it to fit. A face restorer then paints on clean, even skin to hide the blur, which is where the plastic look comes from.",
        us: "Neo draws the face at the video's own scale, and our enhancement model rebuilds real-looking pores and fine hair at 1080p or 4K.",
      },
      {
        h: "A face that ignores the scene",
        p: "A pasted face keeps its own light and sharpness, so it looks brighter, smoother or cleaner than the head around it, and the edge shows.",
        us: "Because the face is drawn into the frame, it takes the scene's light direction, colour, film grain and focus.",
      },
      {
        h: "Turns, hands and laughter",
        p: "When the head turns, a hand crosses the face or the mouth opens wide, frame-by-frame pasting slips: the old face shows through for a frame, or the new one flickers.",
        us: "Neo keeps the person's expression and mouth movement from the video and redraws the face in every frame, including hands at the face and close-ups that fill the frame.",
      },
    ],
    skinTitle: "Skin detail, measured",
    skinIntro:
      "Skin detail is the sharpness of fine texture on the cheeks and forehead, averaged over the clip, with every video’s face scaled to the same size; higher means more real texture kept. Same clips and the same AI-generated face for both tools.",
    skinLink: "Method and full-size results",
    skinCols: ["Clip", "Original", "Neo, NanoPocket (1080p)", "Magic Hour free (640×360)"],
    skinClips: ["Clip 1: smiling man, indoors", "Clip 2: smiling woman, shallow focus"],
    hardLine: "How Neo and Fast did on side profiles, glasses with a hand in front and coloured light, clip by clip:",
    hardLink: "ten hard clips, re-tested",
    limitsTitle: "Where it can still look off",
    limits: [
      "Strong coloured light on the face (stage lights, a sunset) can pull it away from your photo; in our re-test Fast held up better there than Neo.",
      "Hands buried in the hair or covering most of the face leave less to draw from; try the other mode if one misses.",
      "Very small, distant faces leave little to draw; pick a clip where the face is reasonably large in the frame.",
    ],
    limitRefund: "If a video fails, the credits come back automatically. Specs and limits:",
    specsLink: "video face swap specifications",
    faqTitle: "Questions about Neo",
    faq: [
      {
        q: "What is the most realistic video face swap?",
        a: "One that draws the new face into each frame rather than pasting it on. NanoPocket's Neo (Best quality in {name}) is a diffusion model trained and tuned in-house that does this, followed by our own enhancement model at 1080p or 4K. In our published skin test it kept about as much skin detail as the original clip.",
      },
      {
        q: "Why do face swap videos look pasted on?",
        a: "Usually because the new face is made small and enlarged, then smoothed by a face restorer, and because it keeps its own light instead of the scene's. The result is a face that is too clean, too bright or too sharp-edged for the head it sits on.",
      },
      {
        q: "Does Neo keep skin texture, wrinkles and freckles?",
        a: "Neo draws skin from your photo, and our enhancement model rebuilds pores and fine detail instead of smoothing them away. In the skin test, Neo's skin detail matched the original clip at 1080p; Magic Hour's free video face swap kept a third to a half of it.",
      },
      {
        q: "Does it still look real when the person turns or covers their face?",
        a: "Neo redraws the face in every frame, so turns, hands over the mouth and laughing close-ups are handled in the same pass. In our re-test of ten hard stock clips on {date}, full profiles, a dim profile turning back and an arm across the face became the new person in every frame, and so did the glasses-with-a-hand clip. Strong coloured light from one side and hands buried in the hair were the hardest; there, Fast often does better.",
      },
      {
        q: "How long does Neo take, and what does it cost?",
        a: "About {time} for a 10-second 1080p clip once it starts, for clips up to {max} seconds. The price in credits depends on length and output size and is shown before you start; a failed video is refunded automatically. A new account gets {grant} credits on sign-up.",
      },
    ],
    minutes: " min",
  },
  "zh-CN": {
    causesTitle: "为什么换脸看起来像贴上去的，Neo 又是怎么做的",
    causes: [
      {
        h: "小脸被放大",
        p: "传统换脸工具先生成约 128×128 像素的新脸，再拉伸贴上去。接着用人脸修复把模糊处涂成光滑均匀的皮肤，塑料感就是这么来的。",
        us: "Neo 按视频本身的尺寸画出人脸，我们的增强模型再在 1080p 或 4K 下重建真实的毛孔和细小毛发。",
      },
      {
        h: "脸和场景对不上",
        p: "贴上去的脸保留自己的光线和清晰度，所以比周围的头部更亮、更光滑或更干净，边缘也看得出来。",
        us: "因为脸是画进画面里的，它会跟着场景的光线方向、颜色、胶片颗粒和焦点走。",
      },
      {
        h: "转头、手和大笑",
        p: "头一转、手挡在脸前或嘴张得很大时，逐帧贴脸就会出错：某一帧露出原来的脸，或者新脸闪烁。",
        us: "Neo 保留视频里人物的表情和口型，每一帧都重新画脸，包括手放在脸上和占满画面的特写。",
      },
    ],
    skinTitle: "皮肤细节，实测数据",
    skinIntro:
      "皮肤细节指脸颊和额头上细微纹理的清晰度，取整段视频的平均值，每段视频的人脸都缩放到同样大小；数值越高，保留的真实纹理越多。两个工具用的是同样的视频和同一张 AI 生成的脸。",
    skinLink: "测试方法和原尺寸结果（英文）",
    skinCols: ["视频", "原视频", "Neo，NanoPocket（1080p）", "Magic Hour 免费版（640×360）"],
    skinClips: ["视频 1：室内微笑的男性", "视频 2：浅景深下微笑的女性"],
    hardLine: "Neo 和 Fast 在侧脸、戴眼镜且手挡在前面、彩色光线下逐段的表现：",
    hardLink: "十段高难度视频的复测（英文）",
    limitsTitle: "哪些情况下还可能不自然",
    limits: [
      "脸上有强烈的彩色光（舞台灯、夕阳）时，结果可能偏离你的照片；在我们的复测里，这种情况 Fast 比 Neo 表现更好。",
      "手埋在头发里或挡住大半张脸时，可参考的信息更少；一个模式没换上，就试试另一个。",
      "很小、很远的脸可画的细节很少；请选择人脸在画面里足够大的视频。",
    ],
    limitRefund: "视频生成失败时，积分会自动退回。规格和限制：",
    specsLink: "视频换脸规格说明（英文）",
    faqTitle: "关于 Neo 的常见问题",
    faq: [
      {
        q: "最真实的视频换脸是哪种？",
        a: "把新脸画进每一帧、而不是贴上去的那种。NanoPocket 的 Neo（{name} 里的 Best quality 模式）就是这样做的：它是我们自主训练、调优的扩散模型，之后再用我们自己的增强模型输出 1080p 或 4K。在我们公开的皮肤质感测试里，它保留的皮肤细节和原视频相当。",
      },
      {
        q: "为什么换脸视频看起来像贴上去的？",
        a: "通常是因为新脸生成得很小再被放大，然后被人脸修复抹平，而且它保留的是自己的光线，而不是场景的光线。结果就是这张脸对它所在的头来说太干净、太亮，或者边缘太锐利。",
      },
      {
        q: "Neo 会保留皮肤纹理、皱纹和雀斑吗？",
        a: "Neo 从你的照片中取皮肤，我们的增强模型会重建毛孔和细节，而不是把它们磨平。在皮肤质感测试中，Neo 在 1080p 下的皮肤细节和原视频一致；Magic Hour 的免费视频换脸只保留了三分之一到一半。",
      },
      {
        q: "人物转头或挡住脸时，看起来还真实吗？",
        a: "Neo 每一帧都重新画脸，所以转头、手捂嘴和大笑的特写都在同一次处理中完成。在我们{date}对十段高难度素材视频的复测中，完全侧脸、光线较暗时从侧面转回、手臂横过脸前的片段，每一帧都换成了新的人，戴眼镜且手挡在前面的片段也一样。一侧的强烈彩色光和手埋在头发里最难；这些情况下 Fast 往往表现更好。",
      },
      {
        q: "Neo 需要多久，要多少积分？",
        a: "开始处理后，一段 10 秒的 1080p 视频大约需要 {time}，支持最长 {max} 秒的视频。积分价格取决于时长和输出尺寸，开始前会显示；生成失败的视频会自动退回积分。新账号注册即送 {grant} 积分。",
      },
    ],
    minutes: " 分钟",
  },
  ja: {
    causesTitle: "顔の入れ替えが貼り付けたように見える理由と、Neo のやり方",
    causes: [
      {
        h: "小さな顔を引き伸ばす",
        p: "従来の顔入れ替えツールは新しい顔を約 128×128 ピクセルで作り、引き伸ばしてはめ込みます。そのぼやけを隠すために顔補正がつるつるで均一な肌を塗り重ね、それがプラスチックのような見た目の原因になります。",
        us: "Neo は動画そのもののスケールで顔を描き、独自の高画質化モデルが 1080p または 4K で本物らしい毛穴や細かな毛を再現します。",
      },
      {
        h: "場面になじまない顔",
        p: "貼り付けた顔は自分の光とシャープさを保つため、周りの頭より明るく、なめらかに、きれいに見え、境目もわかってしまいます。",
        us: "顔をフレームの中に描き込むので、場面の光の向き、色、フィルムの粒子感、ピントに合わせて仕上がります。",
      },
      {
        h: "顔の向き、手、笑い",
        p: "頭が回ったり、手が顔の前を通ったり、口を大きく開けたりすると、フレームごとの貼り付けはずれます。1 フレームだけ元の顔が見えたり、新しい顔がちらついたりします。",
        us: "Neo は動画の表情と口の動きをそのまま残し、すべてのフレームで顔を描き直します。顔に手を当てた場面や、画面いっぱいのアップも同じです。",
      },
    ],
    skinTitle: "肌のディテールを測定",
    skinIntro:
      "肌のディテールとは、頬と額の細かな質感のシャープさを動画全体で平均したもので、どの動画も顔を同じ大きさにそろえて比べています。数値が高いほど本物の質感が多く残っています。どちらのツールも同じ動画と、同じ AI 生成の顔を使いました。",
    skinLink: "測定方法とフルサイズの結果（英語）",
    skinCols: ["動画", "元の動画", "Neo、NanoPocket（1080p）", "Magic Hour 無料版（640×360）"],
    skinClips: ["動画 1：屋内で笑う男性", "動画 2：背景がぼけた中で笑う女性"],
    hardLine: "横顔、メガネの前に手がある場面、色の付いた照明で Neo と Fast がどうだったか、動画ごとの結果：",
    hardLink: "難しい動画 10 本の再テスト（英語）",
    limitsTitle: "まだ不自然に見えることがある場面",
    limits: [
      "顔に強い色の光（ステージ照明、夕日）が当たると、あなたの写真から離れることがあります。再テストでは、こうした場面は Neo より Fast のほうが安定していました。",
      "手が髪に埋もれていたり顔の大部分を隠していたりすると、描く手がかりが少なくなります。一方のモードでうまくいかなければ、もう一方を試してください。",
      "とても小さく遠い顔は描けるディテールが少なくなります。顔がある程度大きく映っている動画を選んでください。",
    ],
    limitRefund: "動画が失敗した場合、クレジットは自動で戻ります。仕様と制限：",
    specsLink: "動画の顔入れ替えの仕様（英語）",
    faqTitle: "Neo についてのよくある質問",
    faq: [
      {
        q: "いちばんリアルな動画の顔入れ替えは？",
        a: "新しい顔を貼り付けるのではなく、各フレームに描き込むものです。NanoPocket の Neo（{name} の Best quality）はそれを行う、自社で学習・調整した拡散モデルで、その後に独自の高画質化モデルで 1080p または 4K に仕上げます。公開している肌の質感テストでは、元の動画とほぼ同じ肌のディテールを保ちました。",
      },
      {
        q: "顔入れ替え動画が貼り付けたように見えるのはなぜ？",
        a: "たいていは、新しい顔を小さく作って引き伸ばし、顔補正でなめらかにしているからです。さらに、場面の光ではなく自分の光を保っているためです。その結果、乗っている頭に対してきれいすぎる、明るすぎる、輪郭がくっきりしすぎた顔になります。",
      },
      {
        q: "Neo は肌の質感、しわ、そばかすを残しますか？",
        a: "Neo はあなたの写真から肌を描き、高画質化モデルが毛穴や細かなディテールをならさずに再現します。肌の質感テストでは、Neo の肌のディテールは 1080p で元の動画と同等でした。Magic Hour の無料動画フェイススワップが残したのは、その 3 分の 1 から半分でした。",
      },
      {
        q: "顔の向きが変わったり、顔を隠したりしても自然ですか？",
        a: "Neo はすべてのフレームで顔を描き直すので、振り向き、口元の手、笑顔のアップも同じ処理で扱えます。{date}に行った難しいストック動画 10 本の再テストでは、真横の顔、暗い中で横から振り向く場面、腕が顔の前を横切る場面がすべてのフレームで新しい人物になり、メガネの前に手がある動画も同様でした。いちばん難しかったのは片側からの強い色の光と、髪に埋もれた手で、こうした場面では Fast のほうがうまくいくことがよくあります。",
      },
      {
        q: "Neo にかかる時間と料金は？",
        a: "処理が始まってから、10 秒の 1080p 動画で約 {time}です。動画は最長 {max} 秒まで対応します。クレジットの料金は長さと出力サイズで決まり、開始前に表示されます。失敗した動画は自動で返金されます。新しいアカウントには登録時に {grant} クレジットが付きます。",
      },
    ],
    minutes: " 分",
  },
  ko: {
    causesTitle: "얼굴 바꾸기가 붙여 넣은 것처럼 보이는 이유, 그리고 Neo의 방식",
    causes: [
      {
        h: "작은 얼굴을 늘린다",
        p: "기존 얼굴 바꾸기 도구는 새 얼굴을 약 128×128 픽셀로 만든 뒤 늘려서 맞춥니다. 그다음 얼굴 복원 기능이 흐릿함을 가리려고 매끈하고 고른 피부를 덧칠하는데, 플라스틱 같은 느낌은 여기서 생깁니다.",
        us: "Neo는 영상 자체의 크기로 얼굴을 그리고, 자체 화질 개선 모델이 1080p 또는 4K로 실제 같은 모공과 잔털을 다시 만듭니다.",
      },
      {
        h: "장면과 따로 노는 얼굴",
        p: "붙여 넣은 얼굴은 자기 조명과 선명도를 그대로 가지고 있어서 주변 머리보다 더 밝거나 매끄럽거나 깨끗해 보이고, 경계도 드러납니다.",
        us: "얼굴을 프레임 안에 그려 넣기 때문에 장면의 빛 방향, 색, 필름 그레인, 초점을 그대로 따릅니다.",
      },
      {
        h: "고개 돌리기, 손, 웃음",
        p: "고개를 돌리거나 손이 얼굴 앞을 지나가거나 입을 크게 벌리면 프레임별 붙여 넣기가 어긋납니다. 한 프레임 동안 원래 얼굴이 보이거나 새 얼굴이 깜박입니다.",
        us: "Neo는 영상 속 표정과 입 모양을 그대로 살리고 모든 프레임에서 얼굴을 다시 그립니다. 얼굴에 손을 댄 장면과 화면을 가득 채우는 클로즈업도 마찬가지입니다.",
      },
    ],
    skinTitle: "피부 디테일, 직접 측정",
    skinIntro:
      "피부 디테일은 뺨과 이마의 미세한 질감이 얼마나 선명한지를 영상 전체에서 평균 낸 값이며, 모든 영상의 얼굴을 같은 크기로 맞춰 비교했습니다. 값이 높을수록 실제 질감이 더 많이 남은 것입니다. 두 도구 모두 같은 영상과 같은 AI 생성 얼굴을 사용했습니다.",
    skinLink: "측정 방법과 원본 크기 결과(영어)",
    skinCols: ["영상", "원본", "Neo, NanoPocket(1080p)", "Magic Hour 무료(640×360)"],
    skinClips: ["영상 1: 실내에서 웃는 남성", "영상 2: 배경이 흐린 곳에서 웃는 여성"],
    hardLine: "옆얼굴, 안경 앞에 손이 있는 장면, 색이 있는 조명에서 Neo와 Fast의 결과를 영상별로:",
    hardLink: "어려운 영상 10개 재테스트(영어)",
    limitsTitle: "아직 어색해 보일 수 있는 경우",
    limits: [
      "얼굴에 강한 색 조명(무대 조명, 노을)이 비치면 결과가 사진과 달라질 수 있습니다. 재테스트에서는 이런 장면에서 Fast가 Neo보다 더 잘 버텼습니다.",
      "손이 머리카락 속에 묻혀 있거나 얼굴 대부분을 가리면 그릴 단서가 적어집니다. 한 모드가 실패하면 다른 모드를 써 보세요.",
      "아주 작고 먼 얼굴은 그릴 디테일이 거의 없습니다. 얼굴이 화면에서 어느 정도 크게 보이는 영상을 고르세요.",
    ],
    limitRefund: "영상이 실패하면 크레딧은 자동으로 돌아옵니다. 사양과 제한:",
    specsLink: "동영상 얼굴 바꾸기 사양(영어)",
    faqTitle: "Neo에 대한 질문",
    faq: [
      {
        q: "가장 사실적인 동영상 얼굴 바꾸기는?",
        a: "새 얼굴을 붙여 넣지 않고 프레임마다 그려 넣는 방식입니다. NanoPocket의 Neo({name}의 Best quality)는 자체적으로 학습하고 조정한 확산 모델로 이렇게 처리하고, 이어서 자체 화질 개선 모델로 1080p 또는 4K를 만듭니다. 공개한 피부 질감 테스트에서 원본 영상과 비슷한 피부 디테일을 유지했습니다.",
      },
      {
        q: "얼굴 바꾸기 영상은 왜 붙여 넣은 것처럼 보이나요?",
        a: "대개 새 얼굴을 작게 만들어 늘린 뒤 얼굴 복원으로 매끈하게 만들고, 장면의 조명이 아니라 자기 조명을 그대로 가지고 있기 때문입니다. 그 결과 얼굴이 머리에 비해 너무 깨끗하거나, 너무 밝거나, 윤곽이 너무 날카로워 보입니다.",
      },
      {
        q: "Neo는 피부 질감, 주름, 주근깨를 유지하나요?",
        a: "Neo는 사진에서 피부를 가져와 그리고, 화질 개선 모델은 모공과 세부 묘사를 뭉개지 않고 다시 만듭니다. 피부 질감 테스트에서 Neo의 피부 디테일은 1080p에서 원본 영상과 같았고, Magic Hour 무료 동영상 페이스 스왑은 그 3분의 1에서 절반 정도를 유지했습니다.",
      },
      {
        q: "고개를 돌리거나 얼굴을 가려도 자연스러운가요?",
        a: "Neo는 모든 프레임에서 얼굴을 다시 그리기 때문에 고개 돌리기, 입을 가린 손, 웃는 클로즈업도 같은 과정에서 처리됩니다. {date}에 어려운 스톡 영상 10개로 다시 테스트했을 때, 완전한 옆얼굴, 어두운 곳에서 옆으로 돌아서는 장면, 팔이 얼굴 앞을 가로지르는 장면이 모든 프레임에서 새 사람으로 바뀌었고, 안경 앞에 손이 있는 영상도 마찬가지였습니다. 한쪽에서 비치는 강한 색 조명과 머리카락 속에 묻힌 손이 가장 어려웠으며, 이런 경우에는 Fast가 더 잘 될 때가 많습니다.",
      },
      {
        q: "Neo는 얼마나 걸리고 비용은 얼마인가요?",
        a: "처리가 시작되면 10초짜리 1080p 영상에 약 {time}이 걸리며, 최대 {max}초 영상까지 지원합니다. 크레딧 가격은 길이와 출력 크기에 따라 정해지고 시작 전에 표시되며, 실패한 영상은 자동으로 환불됩니다. 새 계정은 가입할 때 {grant} 크레딧을 받습니다.",
      },
    ],
    minutes: "분",
  },
  es: {
    causesTitle: "Por qué los cambios de cara parecen pegados, y qué hace Neo en su lugar",
    causes: [
      {
        h: "Una cara pequeña, ampliada",
        p: "Los cambiadores de cara clásicos crean la cara nueva a unos 128×128 píxeles y la estiran para que encaje. Luego un restaurador facial pinta una piel limpia y uniforme para ocultar el desenfoque, y de ahí sale el aspecto de plástico.",
        us: "Neo dibuja la cara a la escala del propio vídeo, y nuestro modelo de mejora reconstruye poros y vello fino de aspecto real en 1080p o 4K.",
      },
      {
        h: "Una cara que ignora la escena",
        p: "Una cara pegada conserva su propia luz y nitidez, así que se ve más brillante, más lisa o más limpia que la cabeza que la rodea, y el borde se nota.",
        us: "Como la cara se dibuja dentro del fotograma, toma la dirección de la luz, el color, el grano y el enfoque de la escena.",
      },
      {
        h: "Giros, manos y risas",
        p: "Cuando la cabeza gira, una mano pasa por delante de la cara o la boca se abre mucho, el pegado fotograma a fotograma falla: la cara antigua asoma durante un fotograma o la nueva parpadea.",
        us: "Neo conserva la expresión y el movimiento de la boca del vídeo y vuelve a dibujar la cara en cada fotograma, también con manos en la cara y primeros planos que llenan el encuadre.",
      },
    ],
    skinTitle: "Detalle de piel, medido",
    skinIntro:
      "El detalle de piel es la nitidez de la textura fina en mejillas y frente, promediada en todo el clip, con la cara de cada vídeo escalada al mismo tamaño; cuanto más alto, más textura real se conserva. Los mismos clips y la misma cara generada con IA para las dos herramientas.",
    skinLink: "Método y resultados a tamaño completo (en inglés)",
    skinCols: ["Clip", "Original", "Neo, NanoPocket (1080p)", "Magic Hour gratis (640×360)"],
    skinClips: ["Clip 1: hombre sonriendo, en interior", "Clip 2: mujer sonriendo, fondo desenfocado"],
    hardLine: "Cómo les fue a Neo y a Fast con perfiles, gafas con una mano delante y luz de color, clip por clip:",
    hardLink: "diez clips difíciles, probados de nuevo (en inglés)",
    limitsTitle: "Dónde todavía puede notarse",
    limits: [
      "Una luz de color fuerte sobre la cara (focos de escenario, una puesta de sol) puede alejarla de tu foto; en nuestra nueva prueba, Fast aguantó mejor que Neo en esos casos.",
      "Las manos hundidas en el pelo o que tapan casi toda la cara dejan menos de dónde dibujar; si un modo falla, prueba el otro.",
      "Las caras muy pequeñas y lejanas dejan poco que dibujar; elige un clip en el que la cara se vea razonablemente grande.",
    ],
    limitRefund: "Si un vídeo falla, los créditos se devuelven automáticamente. Especificaciones y límites:",
    specsLink: "especificaciones del cambio de cara en vídeo (en inglés)",
    faqTitle: "Preguntas sobre Neo",
    faq: [
      {
        q: "¿Cuál es el cambio de cara en vídeo más realista?",
        a: "El que dibuja la cara nueva dentro de cada fotograma en lugar de pegarla encima. Neo de NanoPocket (Best quality en {name}) es un modelo de difusión entrenado y ajustado por nosotros que hace eso, seguido de nuestro propio modelo de mejora en 1080p o 4K. En nuestra prueba de piel publicada conservó casi tanto detalle de piel como el clip original.",
      },
      {
        q: "¿Por qué los vídeos con cambio de cara parecen pegados?",
        a: "Normalmente porque la cara nueva se crea pequeña y se amplía, luego un restaurador facial la suaviza, y además conserva su propia luz en lugar de la de la escena. El resultado es una cara demasiado limpia, demasiado brillante o con bordes demasiado marcados para la cabeza en la que está.",
      },
      {
        q: "¿Neo conserva la textura de la piel, las arrugas y las pecas?",
        a: "Neo toma la piel de tu foto, y nuestro modelo de mejora reconstruye poros y detalle fino en lugar de alisarlos. En la prueba de piel, el detalle de piel de Neo igualó al del clip original en 1080p; el cambio de cara en vídeo gratis de Magic Hour conservó entre un tercio y la mitad.",
      },
      {
        q: "¿Sigue pareciendo real cuando la persona gira o se tapa la cara?",
        a: "Neo vuelve a dibujar la cara en cada fotograma, así que los giros, las manos sobre la boca y los primeros planos riendo se resuelven en la misma pasada. En nuestra nueva prueba de diez clips de archivo difíciles, el {date}, los perfiles completos, un perfil con poca luz que se vuelve y un brazo cruzando la cara se convirtieron en la persona nueva en todos los fotogramas, y lo mismo el clip de gafas con una mano delante. Lo más difícil fue la luz de color fuerte desde un lado y las manos hundidas en el pelo; ahí Fast suele ir mejor.",
      },
      {
        q: "¿Cuánto tarda Neo y cuánto cuesta?",
        a: "Unos {time} para un clip de 10 segundos en 1080p una vez que empieza, para clips de hasta {max} segundos. El precio en créditos depende de la duración y del tamaño de salida y se muestra antes de empezar; si un vídeo falla, se reembolsa automáticamente. Una cuenta nueva recibe {grant} créditos al registrarse.",
      },
    ],
    minutes: " min",
  },
  "pt-BR": {
    causesTitle: "Por que trocas de rosto parecem coladas, e o que o Neo faz de diferente",
    causes: [
      {
        h: "Um rosto pequeno, ampliado",
        p: "Os trocadores de rosto clássicos criam o rosto novo com cerca de 128×128 pixels e o esticam para caber. Depois, um restaurador facial pinta uma pele limpa e uniforme para esconder o borrão, e é daí que vem o aspecto de plástico.",
        us: "O Neo desenha o rosto na escala do próprio vídeo, e nosso modelo de aprimoramento reconstrói poros e pelos finos com aparência real em 1080p ou 4K.",
      },
      {
        h: "Um rosto que ignora a cena",
        p: "Um rosto colado mantém a própria luz e nitidez, então parece mais claro, mais liso ou mais limpo que a cabeça ao redor, e a borda aparece.",
        us: "Como o rosto é desenhado dentro do quadro, ele assume a direção da luz, a cor, a granulação e o foco da cena.",
      },
      {
        h: "Viradas, mãos e risadas",
        p: "Quando a cabeça vira, uma mão passa na frente do rosto ou a boca abre muito, a colagem quadro a quadro escorrega: o rosto antigo aparece por um quadro, ou o novo pisca.",
        us: "O Neo mantém a expressão e o movimento da boca do vídeo e redesenha o rosto em cada quadro, inclusive com mãos no rosto e closes que enchem a tela.",
      },
    ],
    skinTitle: "Detalhe da pele, medido",
    skinIntro:
      "Detalhe da pele é a nitidez da textura fina nas bochechas e na testa, em média ao longo do clipe, com o rosto de cada vídeo ajustado ao mesmo tamanho; quanto maior, mais textura real foi mantida. Os mesmos clipes e o mesmo rosto gerado por IA para as duas ferramentas.",
    skinLink: "Método e resultados em tamanho real",
    skinCols: ["Clipe", "Original", "Neo, NanoPocket (1080p)", "Magic Hour grátis (640×360)"],
    skinClips: ["Clipe 1: homem sorrindo, em ambiente interno", "Clipe 2: mulher sorrindo, fundo desfocado"],
    hardLine: "Como o Neo e o Fast se saíram com perfis, óculos com uma mão na frente e luz colorida, clipe por clipe:",
    hardLink: "dez clipes difíceis, testados de novo (em inglês)",
    limitsTitle: "Onde ainda pode ficar estranho",
    limits: [
      "Luz colorida forte no rosto (luzes de palco, um pôr do sol) pode afastar o resultado da sua foto; no nosso novo teste, o Fast se saiu melhor que o Neo nesses casos.",
      "Mãos enterradas no cabelo ou cobrindo quase todo o rosto deixam menos de onde desenhar; se um modo falhar, tente o outro.",
      "Rostos muito pequenos e distantes deixam pouco para desenhar; escolha um clipe em que o rosto apareça razoavelmente grande.",
    ],
    limitRefund: "Se um vídeo falhar, os créditos voltam automaticamente. Especificações e limites:",
    specsLink: "especificações da troca de rosto em vídeo (em inglês)",
    faqTitle: "Perguntas sobre o Neo",
    faq: [
      {
        q: "Qual é a troca de rosto em vídeo mais realista?",
        a: "Aquela que desenha o rosto novo dentro de cada quadro em vez de colá-lo por cima. O Neo da NanoPocket (Best quality no {name}) é um modelo de difusão treinado e ajustado por nós que faz isso, seguido do nosso próprio modelo de aprimoramento em 1080p ou 4K. No nosso teste de pele publicado, ele manteve quase tanto detalhe de pele quanto o clipe original.",
      },
      {
        q: "Por que vídeos com troca de rosto parecem colados?",
        a: "Geralmente porque o rosto novo é criado pequeno e ampliado, depois suavizado por um restaurador facial, e porque mantém a própria luz em vez da luz da cena. O resultado é um rosto limpo demais, claro demais ou com bordas marcadas demais para a cabeça em que está.",
      },
      {
        q: "O Neo mantém a textura da pele, as rugas e as sardas?",
        a: "O Neo tira a pele da sua foto, e nosso modelo de aprimoramento reconstrói poros e detalhes finos em vez de alisá-los. No teste de pele, o detalhe de pele do Neo igualou o do clipe original em 1080p; a troca de rosto em vídeo grátis do Magic Hour manteve de um terço à metade disso.",
      },
      {
        q: "Continua parecendo real quando a pessoa vira ou cobre o rosto?",
        a: "O Neo redesenha o rosto em cada quadro, então viradas, mãos sobre a boca e closes rindo são resolvidos na mesma passada. No nosso novo teste com dez clipes de banco de imagens difíceis, em {date}, perfis completos, um perfil com pouca luz virando de volta e um braço passando na frente do rosto viraram a pessoa nova em todos os quadros, assim como o clipe de óculos com uma mão na frente. O mais difícil foram a luz colorida forte de um lado e as mãos enterradas no cabelo; nesses casos, o Fast costuma ir melhor.",
      },
      {
        q: "Quanto tempo o Neo leva e quanto custa?",
        a: "Cerca de {time} para um clipe de 10 segundos em 1080p depois que começa, para clipes de até {max} segundos. O preço em créditos depende da duração e do tamanho de saída e aparece antes de começar; um vídeo que falha é reembolsado automaticamente. Uma conta nova recebe {grant} créditos no cadastro.",
      },
    ],
    minutes: " min",
  },
  de: {
    causesTitle: "Warum Face-Swaps aufgeklebt wirken und was Neo anders macht",
    causes: [
      {
        h: "Ein kleines Gesicht, vergrößert",
        p: "Klassische Face-Swap-Tools erzeugen das neue Gesicht mit etwa 128×128 Pixeln und ziehen es auf die passende Größe. Danach malt eine Gesichtsrestaurierung glatte, gleichmäßige Haut darüber, um die Unschärfe zu verdecken – daher kommt der Plastiklook.",
        us: "Neo zeichnet das Gesicht im Maßstab des Videos selbst, und unser Verbesserungsmodell baut echt wirkende Poren und feine Härchen in 1080p oder 4K neu auf.",
      },
      {
        h: "Ein Gesicht, das die Szene ignoriert",
        p: "Ein aufgeklebtes Gesicht behält sein eigenes Licht und seine eigene Schärfe. Es wirkt heller, glatter oder sauberer als der Kopf drumherum, und die Kante ist zu sehen.",
        us: "Weil das Gesicht ins Bild hineingezeichnet wird, übernimmt es Lichtrichtung, Farbe, Filmkorn und Schärfe der Szene.",
      },
      {
        h: "Drehungen, Hände und Lachen",
        p: "Wenn sich der Kopf dreht, eine Hand vor dem Gesicht vorbeigeht oder der Mund weit aufgeht, verrutscht das Bild-für-Bild-Aufkleben: Für ein Bild scheint das alte Gesicht durch, oder das neue flackert.",
        us: "Neo behält Ausdruck und Mundbewegung aus dem Video und zeichnet das Gesicht in jedem Bild neu – auch mit Händen am Gesicht und bei Nahaufnahmen, die das ganze Bild füllen.",
      },
    ],
    skinTitle: "Hautdetails, gemessen",
    skinIntro:
      "Hautdetail ist die Schärfe der feinen Struktur auf Wangen und Stirn, gemittelt über den ganzen Clip, wobei das Gesicht in jedem Video auf dieselbe Größe skaliert wird; höher heißt, es bleibt mehr echte Struktur erhalten. Dieselben Clips und dasselbe KI-erzeugte Gesicht für beide Tools.",
    skinLink: "Methode und Ergebnisse in voller Größe (auf Englisch)",
    skinCols: ["Clip", "Original", "Neo, NanoPocket (1080p)", "Magic Hour kostenlos (640×360)"],
    skinClips: ["Clip 1: lächelnder Mann, drinnen", "Clip 2: lächelnde Frau, unscharfer Hintergrund"],
    hardLine: "Wie Neo und Fast bei Profilen, Brillen mit einer Hand davor und farbigem Licht abgeschnitten haben, Clip für Clip:",
    hardLink: "zehn schwierige Clips, erneut getestet (auf Englisch)",
    limitsTitle: "Wo es noch unnatürlich wirken kann",
    limits: [
      "Starkes farbiges Licht im Gesicht (Bühnenlicht, Sonnenuntergang) kann das Ergebnis von deinem Foto wegziehen; in unserem erneuten Test hielt Fast dort besser als Neo.",
      "Hände, die im Haar vergraben sind oder den größten Teil des Gesichts verdecken, lassen weniger Anhaltspunkte; wenn ein Modus danebenliegt, probiere den anderen.",
      "Sehr kleine, weit entfernte Gesichter lassen wenig zum Zeichnen; wähle einen Clip, in dem das Gesicht ausreichend groß im Bild ist.",
    ],
    limitRefund: "Wenn ein Video fehlschlägt, kommen die Credits automatisch zurück. Technische Daten und Grenzen:",
    specsLink: "Spezifikationen für Video-Face-Swap (auf Englisch)",
    faqTitle: "Fragen zu Neo",
    faq: [
      {
        q: "Was ist der realistischste Video-Face-Swap?",
        a: "Einer, der das neue Gesicht in jedes Bild hineinzeichnet, statt es aufzukleben. Neo von NanoPocket (Best quality in {name}) ist ein selbst trainiertes und abgestimmtes Diffusionsmodell, das genau das tut, gefolgt von unserem eigenen Verbesserungsmodell in 1080p oder 4K. In unserem veröffentlichten Hauttest blieb etwa so viel Hautdetail erhalten wie im Original-Clip.",
      },
      {
        q: "Warum wirken Face-Swap-Videos aufgeklebt?",
        a: "Meist, weil das neue Gesicht klein erzeugt und vergrößert, dann von einer Gesichtsrestaurierung geglättet wird und weil es sein eigenes Licht behält statt das der Szene. Das Ergebnis ist ein Gesicht, das für den Kopf, auf dem es sitzt, zu sauber, zu hell oder zu scharf umrandet ist.",
      },
      {
        q: "Behält Neo Hautstruktur, Falten und Sommersprossen?",
        a: "Neo nimmt die Haut aus deinem Foto, und unser Verbesserungsmodell baut Poren und feine Details neu auf, statt sie wegzuglätten. Im Hauttest entsprach Neos Hautdetail in 1080p dem Original-Clip; der kostenlose Video-Face-Swap von Magic Hour behielt ein Drittel bis die Hälfte davon.",
      },
      {
        q: "Wirkt es noch echt, wenn die Person sich dreht oder das Gesicht verdeckt?",
        a: "Neo zeichnet das Gesicht in jedem Bild neu, daher werden Drehungen, Hände vor dem Mund und lachende Nahaufnahmen im selben Durchgang verarbeitet. In unserem erneuten Test mit zehn schwierigen Stock-Clips am {date} wurden volle Profile, ein dunkles Profil, das sich zurückdreht, und ein Arm quer vor dem Gesicht in jedem Bild zur neuen Person, ebenso der Clip mit Brille und Hand davor. Am schwierigsten waren starkes farbiges Licht von einer Seite und im Haar vergrabene Hände; dort ist Fast oft besser.",
      },
      {
        q: "Wie lange braucht Neo und was kostet es?",
        a: "Etwa {time} für einen 10-Sekunden-Clip in 1080p, sobald er startet, für Clips bis {max} Sekunden. Der Preis in Credits hängt von Länge und Ausgabegröße ab und wird vor dem Start angezeigt; ein fehlgeschlagenes Video wird automatisch erstattet. Ein neues Konto bekommt bei der Registrierung {grant} Credits.",
      },
    ],
    minutes: " Min.",
  },
  fr: {
    causesTitle: "Pourquoi les échanges de visage ont l'air collés, et ce que fait Neo à la place",
    causes: [
      {
        h: "Un petit visage, agrandi",
        p: "Les outils d'échange de visage classiques créent le nouveau visage à environ 128×128 pixels puis l'étirent pour qu'il s'ajuste. Un restaurateur de visage peint ensuite une peau lisse et uniforme pour masquer le flou, d'où l'aspect plastique.",
        us: "Neo dessine le visage à l'échelle de la vidéo elle-même, et notre modèle d'amélioration reconstruit des pores et un duvet réalistes en 1080p ou en 4K.",
      },
      {
        h: "Un visage qui ignore la scène",
        p: "Un visage collé garde sa propre lumière et sa propre netteté : il paraît plus lumineux, plus lisse ou plus propre que la tête autour, et le contour se voit.",
        us: "Comme le visage est dessiné dans l'image, il prend la direction de la lumière, la couleur, le grain et la mise au point de la scène.",
      },
      {
        h: "Tête qui tourne, mains et rires",
        p: "Quand la tête tourne, qu'une main passe devant le visage ou que la bouche s'ouvre grand, le collage image par image dérape : l'ancien visage réapparaît le temps d'une image, ou le nouveau scintille.",
        us: "Neo garde l'expression et le mouvement de la bouche de la vidéo et redessine le visage à chaque image, y compris avec les mains sur le visage et les gros plans qui remplissent le cadre.",
      },
    ],
    skinTitle: "Le détail de la peau, mesuré",
    skinIntro:
      "Le détail de la peau correspond à la netteté de la texture fine des joues et du front, en moyenne sur tout le clip, avec le visage de chaque vidéo ramené à la même taille ; plus la valeur est élevée, plus la texture réelle est conservée. Mêmes clips et même visage généré par IA pour les deux outils.",
    skinLink: "Méthode et résultats en taille réelle (en anglais)",
    skinCols: ["Clip", "Original", "Neo, NanoPocket (1080p)", "Magic Hour gratuit (640×360)"],
    skinClips: ["Clip 1 : homme souriant, en intérieur", "Clip 2 : femme souriante, arrière-plan flou"],
    hardLine: "Comment Neo et Fast s'en sont sortis sur les profils, les lunettes avec une main devant et la lumière colorée, clip par clip :",
    hardLink: "dix clips difficiles, testés à nouveau (en anglais)",
    limitsTitle: "Là où le résultat peut encore sembler étrange",
    limits: [
      "Une lumière colorée forte sur le visage (projecteurs de scène, coucher de soleil) peut l'éloigner de votre photo ; lors de notre nouveau test, Fast a mieux tenu que Neo dans ces cas-là.",
      "Des mains enfouies dans les cheveux ou qui cachent presque tout le visage laissent moins d'informations ; si un mode échoue, essayez l'autre.",
      "Les visages très petits et lointains laissent peu de détails à dessiner ; choisissez un clip où le visage apparaît assez grand.",
    ],
    limitRefund: "Si une vidéo échoue, les crédits sont rendus automatiquement. Caractéristiques et limites :",
    specsLink: "caractéristiques de l'échange de visage vidéo (en anglais)",
    faqTitle: "Questions sur Neo",
    faq: [
      {
        q: "Quel est l'échange de visage vidéo le plus réaliste ?",
        a: "Celui qui dessine le nouveau visage dans chaque image au lieu de le coller par-dessus. Neo de NanoPocket (Best quality dans {name}) est un modèle de diffusion que nous avons entraîné et réglé nous-mêmes et qui fait exactement cela, suivi de notre propre modèle d'amélioration en 1080p ou en 4K. Dans notre test de peau publié, il a conservé à peu près autant de détail de peau que le clip d'origine.",
      },
      {
        q: "Pourquoi les vidéos d'échange de visage ont-elles l'air collées ?",
        a: "En général parce que le nouveau visage est créé petit puis agrandi, ensuite lissé par un restaurateur de visage, et parce qu'il garde sa propre lumière au lieu de celle de la scène. Le résultat est un visage trop propre, trop lumineux ou aux contours trop nets pour la tête qui le porte.",
      },
      {
        q: "Neo conserve-t-il la texture de la peau, les rides et les taches de rousseur ?",
        a: "Neo reprend la peau de votre photo, et notre modèle d'amélioration reconstruit les pores et les détails fins au lieu de les lisser. Dans le test de peau, le détail de peau de Neo égalait celui du clip d'origine en 1080p ; l'échange de visage vidéo gratuit de Magic Hour en conservait d'un tiers à la moitié.",
      },
      {
        q: "Le résultat reste-t-il réaliste quand la personne tourne la tête ou cache son visage ?",
        a: "Neo redessine le visage à chaque image, donc les rotations, les mains devant la bouche et les gros plans en train de rire sont traités dans la même passe. Lors de notre nouveau test de dix clips d'archive difficiles, le {date}, les profils complets, un profil peu éclairé qui se retourne et un bras passant devant le visage sont devenus la nouvelle personne à chaque image, tout comme le clip avec des lunettes et une main devant. Le plus difficile : une forte lumière colorée venant d'un côté et des mains enfouies dans les cheveux ; là, Fast fait souvent mieux.",
      },
      {
        q: "Combien de temps prend Neo, et combien ça coûte ?",
        a: "Environ {time} pour un clip de 10 secondes en 1080p une fois le traitement lancé, pour des clips jusqu'à {max} secondes. Le prix en crédits dépend de la durée et de la taille de sortie et s'affiche avant de commencer ; une vidéo qui échoue est remboursée automatiquement. Un nouveau compte reçoit {grant} crédits à l'inscription.",
      },
    ],
    minutes: " min",
  },
};
