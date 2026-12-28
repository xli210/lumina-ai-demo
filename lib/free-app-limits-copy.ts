import type { AppLocale } from "@/lib/i18n/locales";

/**
 * "Where it fits and where it fails" for the free desktop apps in the other languages, translated 2026-12-28 from the
 * "Honest scope, known limits" block of each English page (app/apps/<slug>/page.tsx, scope + limitations). Left out on
 * purpose: the methodology and external references (they stay on the English page), comparisons with named rival
 * products, version numbers and roadmap items.
 */

type Loc = Exclude<AppLocale, "en">;
export type FreeAppKey = "faceswap" | "facialedit" | "imagetryon";
type Block = { best: string[]; not: string[]; limits: [string, string][] };

export const FREE_APP_LIMITS_UI: Record<Loc, { heading: string; lead: string; best: string; not: string; limits: string }> = {
  "zh-CN": { heading: "适合什么，哪里还会出错", lead: "上面介绍了它能做什么；这里写的是什么时候适合用它、在哪些情况下会失败。内容来自我们的内部测试，测试方法见英文完整页面。", best: "适合", not: "不建议用于", limits: "已知限制" },
  ja: { heading: "向いている用途と、まだ苦手なこと", lead: "上ではできることを紹介しました。ここでは、どんなときに向いていて、どんな場合に失敗するかを書いています。内容は社内テストによるもので、測り方は英語の完全版ページにあります。", best: "向いている用途", not: "おすすめしない用途", limits: "わかっている制限" },
  ko: { heading: "잘 맞는 경우와 아직 안 되는 경우", lead: "위에서는 할 수 있는 일을 소개했습니다. 여기서는 언제 쓰기 좋은지, 어떤 경우에 실패하는지 적었습니다. 내부 테스트 결과이며, 측정 방법은 영어 전체 페이지에 있습니다.", best: "잘 맞는 경우", not: "권장하지 않는 경우", limits: "알려진 제한" },
  es: { heading: "Para qué sirve y dónde todavía falla", lead: "Arriba se explica lo que puede hacer; aquí, cuándo es la herramienta adecuada y en qué casos falla. Viene de nuestras pruebas internas; cómo se midió está en la página completa en inglés.", best: "Ideal para", not: "No recomendado para", limits: "Limitaciones conocidas" },
  "pt-BR": { heading: "Para que serve e onde ainda falha", lead: "Acima está o que ele faz; aqui, quando ele é a ferramenta certa e em que casos falha. Vem dos nossos testes internos; como medimos está na página completa em inglês.", best: "Ideal para", not: "Não recomendado para", limits: "Limitações conhecidas" },
  de: { heading: "Wofür es passt und wo es noch scheitert", lead: "Oben steht, was es kann; hier, wann es das richtige Werkzeug ist und wo es scheitert. Die Angaben stammen aus unseren internen Tests; wie gemessen wurde, steht auf der vollständigen englischen Seite.", best: "Gut geeignet für", not: "Nicht empfohlen für", limits: "Bekannte Grenzen" },
  fr: { heading: "Pour quoi il convient, et où il échoue encore", lead: "Plus haut, ce qu'il sait faire ; ici, quand c'est le bon outil et dans quels cas il échoue. Ces points viennent de nos tests internes ; la méthode est décrite sur la page complète en anglais.", best: "Idéal pour", not: "Déconseillé pour", limits: "Limites connues" },
};

export const FREE_APP_LIMITS: Record<FreeAppKey, Record<Loc, Block>> = {
  faceswap: {
    "zh-CN": {
      best: ["想要一键安装的 Windows 程序的爱好者和创作者", "照片和视频里的单人换脸", "最多约 6 张脸的合影", "想用桌面应用、而不是自己跑 Python 脚本的人"],
      not: ["实时摄像头直播", "Mac（只支持 Windows + NVIDIA 显卡）", "任何未经本人同意使用其肖像的用途，明确禁止", "低于 360p 的素材，面部关键点不可靠"],
      limits: [["侧脸超过 75°", "接近完全侧脸时，相似度会下降。尽量用 60° 以内的角度；单人照片也可以用 Nano FaceStudio Pro 的换头。"], ["视频里的强烈运动模糊", "连续 3 帧以上模糊时，可能会短暂闪烁。可以剪掉模糊的部分，或先去模糊。"], ["光线和参考照片差别很大", "色温不一致时，换上的脸可能偏色。让参考照片的光线接近，或在后期调色。"], ["合影超过 6 张脸", "最多能检测 16 张脸，但同时换 6 张以上不在我们的测试范围内，不作保证。"]],
    },
    ja: {
      best: ["ワンクリックで入れられる Windows アプリがほしい趣味の人やクリエイター", "写真や動画での 1 人の顔の入れ替え", "顔が 6 人ほどまでの集合写真", "Python のスクリプトではなくデスクトップアプリを使いたい人"],
      not: ["リアルタイムのウェブカメラ配信", "Mac（Windows と NVIDIA のみ対応）", "本人の同意のない肖像の使用（明確に禁止）", "360p 未満の素材（顔の特徴点が不安定）"],
      limits: [["75° を超える横顔", "真横に近いと似ている度合いが下がります。60° 以内で撮るか、1 人の写真なら Nano FaceStudio Pro の頭の入れ替えを使ってください。"], ["動画の強いブレ", "3 フレーム以上続けてブレると、一瞬ちらつくことがあります。ブレた部分をカットするか、先にブレを補正してください。"], ["参考写真と大きく違う照明", "色温度が合わないと、入れ替えた顔に色かぶりが出ることがあります。参考写真の光を合わせるか、あとで色を補正してください。"], ["6 人を超える集合写真", "顔は 16 人まで検出しますが、6 人を超えて同時に入れ替える場合はテストの範囲外で、保証していません。"]],
    },
    ko: {
      best: ["클릭 한 번으로 설치되는 Windows 앱을 원하는 취미 사용자와 크리에이터", "사진과 영상에서 한 사람 얼굴 바꾸기", "얼굴이 6명 정도까지인 단체 사진", "Python 스크립트 대신 데스크톱 앱을 쓰고 싶은 사람"],
      not: ["실시간 웹캠 방송", "Mac(Windows + NVIDIA만 지원)", "동의 없는 초상 사용(명시적으로 금지)", "360p 미만 소스(얼굴 특징점이 불안정)"],
      limits: [["75°를 넘는 옆얼굴", "거의 옆모습이면 닮은 정도가 떨어집니다. 60° 이내로 찍거나, 한 사람 사진이라면 Nano FaceStudio Pro의 머리 바꾸기를 쓰세요."], ["영상의 심한 모션 블러", "3프레임 이상 연속으로 흐리면 잠깐 깜박일 수 있습니다. 흐린 부분을 잘라내거나 먼저 블러를 줄이세요."], ["참고 사진과 크게 다른 조명", "색온도가 다르면 바꾼 얼굴에 색이 끼일 수 있습니다. 참고 사진의 조명을 맞추거나 후보정으로 색을 맞추세요."], ["6명이 넘는 단체 사진", "얼굴은 16명까지 찾지만, 6명 넘게 동시에 바꾸는 것은 테스트 범위 밖이라 보장하지 않습니다."]],
    },
    es: {
      best: ["Aficionados y creadores que quieren un instalador de Windows de un clic", "Cambiar una cara en fotos y vídeos", "Retratos de grupo de hasta unas 6 caras", "Quien prefiere una aplicación de escritorio a un script de Python"],
      not: ["Streaming de webcam en tiempo real", "Mac (solo Windows con NVIDIA)", "Cualquier uso de la imagen de alguien sin su consentimiento: prohibido", "Material de menos de 360p, donde los puntos de la cara no son fiables"],
      limits: [["Perfiles de más de 75°", "En caras casi de perfil, el parecido baja. Graba a 60° o menos, o usa el cambio de cabeza de Nano FaceStudio Pro en fotos de una persona."], ["Mucho desenfoque de movimiento en vídeo", "Si la cara está borrosa 3 fotogramas seguidos o más, puede parpadear un momento. Recorta esa parte o reduce el desenfoque antes."], ["Luz muy distinta de la foto de referencia", "Si la temperatura de color no coincide, la cara cambiada puede tener una dominante de color. Iguala la luz de la referencia o corrige el color después."], ["Fotos de grupo con más de 6 caras", "Detecta hasta 16 caras, pero cambiar más de 6 a la vez queda fuera de nuestras pruebas y no está garantizado."]],
    },
    "pt-BR": {
      best: ["Hobbistas e criadores que querem um instalador de Windows de um clique", "Troca de um rosto em fotos e vídeos", "Retratos em grupo com até umas 6 pessoas", "Quem prefere um aplicativo de desktop a um script em Python"],
      not: ["Transmissão ao vivo pela webcam", "Mac (só Windows com NVIDIA)", "Qualquer uso da imagem de alguém sem consentimento: proibido", "Material abaixo de 360p, em que os pontos do rosto não são confiáveis"],
      limits: [["Perfis acima de 75°", "Em rostos quase de perfil, a semelhança cai. Grave a até 60°, ou use a troca de cabeça do Nano FaceStudio Pro em fotos de uma pessoa."], ["Muito borrão de movimento no vídeo", "Se o rosto fica borrado por 3 quadros seguidos ou mais, pode tremer por um instante. Corte esse trecho ou reduza o borrão antes."], ["Luz muito diferente da foto de referência", "Se a temperatura de cor não bate, o rosto trocado pode ficar com um tom de cor. Aproxime a luz da referência ou corrija a cor depois."], ["Fotos em grupo com mais de 6 rostos", "Ele detecta até 16 rostos, mas trocar mais de 6 de uma vez fica fora dos nossos testes e não é garantido."]],
    },
    de: {
      best: ["Hobbyisten und Creator, die ein Windows-Programm mit Ein-Klick-Installation wollen", "Ein Gesicht in Fotos und Videos tauschen", "Gruppenporträts mit bis zu etwa 6 Gesichtern", "Alle, die eine Desktop-App statt eines Python-Skripts wollen"],
      not: ["Echtzeit-Webcam-Streaming", "Mac (nur Windows mit NVIDIA)", "Jede Nutzung eines Gesichts ohne Einwilligung – ausdrücklich verboten", "Material unter 360p, bei dem die Gesichtspunkte unzuverlässig sind"],
      limits: [["Profile über 75°", "Bei fast seitlichen Gesichtern sinkt die Ähnlichkeit. Bleib bei 60° oder weniger, oder nutze bei Fotos einer Person den Kopftausch in Nano FaceStudio Pro."], ["Starke Bewegungsunschärfe im Video", "Ist das Gesicht 3 Bilder oder länger unscharf, kann es kurz flackern. Schneide die Stelle heraus oder reduziere die Unschärfe vorher."], ["Licht ganz anders als auf dem Referenzfoto", "Passt die Farbtemperatur nicht, kann das getauschte Gesicht einen Farbstich bekommen. Gleiche das Licht der Referenz an oder korrigiere die Farbe danach."], ["Gruppenfotos mit mehr als 6 Gesichtern", "Bis zu 16 Gesichter werden erkannt, aber mehr als 6 gleichzeitig zu tauschen liegt außerhalb unserer Tests und ist nicht zugesichert."]],
    },
    fr: {
      best: ["Amateurs et créateurs qui veulent un installateur Windows en un clic", "Échanger un visage sur des photos et des vidéos", "Portraits de groupe jusqu'à 6 visages environ", "Ceux qui préfèrent une application de bureau à un script Python"],
      not: ["Diffusion webcam en temps réel", "Mac (Windows avec NVIDIA uniquement)", "Toute utilisation de l'image d'une personne sans son accord : interdite", "Sources en dessous de 360p, où les points du visage ne sont pas fiables"],
      limits: [["Profils au-delà de 75°", "Sur un visage presque de profil, la ressemblance baisse. Restez sous 60°, ou utilisez l'échange de tête de Nano FaceStudio Pro sur les photos d'une seule personne."], ["Flou de mouvement fort en vidéo", "Si le visage est flou sur 3 images de suite ou plus, il peut scintiller un instant. Coupez ce passage ou réduisez le flou avant."], ["Lumière très différente de la photo de référence", "Si la température de couleur ne correspond pas, le visage échangé peut prendre une dominante. Rapprochez la lumière de la référence ou corrigez la couleur ensuite."], ["Photos de groupe de plus de 6 visages", "Jusqu'à 16 visages sont détectés, mais en échanger plus de 6 à la fois sort de nos tests et n'est pas garanti."]],
    },
  },
  facialedit: {
    "zh-CN": {
      best: ["时间紧的电商和杂志人像修图", "证件照和头像修正（闭眼、表情不自然）", "需要逐个人物修图的婚礼和活动摄影师", "不能上传肖像的工作室（签了保密协议或合同艺人）"],
      not: ["生成整张新人像（请用 Nano ImageEdit）", "身体和姿势编辑：只改头部和脸", "冒充他人等不当用途", "Mac（只支持 Windows）", "超过约 70° 的侧脸，关键点不可靠"],
      limits: [["侧脸或角度很大的人像", "身份保持在约 70° 以内测试过；超过后关键点检测不可靠，编辑可能让脸部结构变形。"], ["合影逐脸处理", "合影里每张脸单独处理一遍，所以 6 人合影大约是单人时间的 6 倍。"], ["修图强度太高会过度磨皮", "强度超过约 0.7 会开始抹掉雀斑、细纹等个人特征；杂志类修图建议不超过 0.5。"], ["浓妆或遮住脸的眼镜", "很重的舞台妆、反光墨镜或整脸的 VR 头显可能让身份识别失效，结果会变得千人一面。"], ["只支持 Windows", "有受支持的 NVIDIA 显卡时用显卡，否则用 CPU，会慢一些。"]],
    },
    ja: {
      best: ["締め切りの厳しい EC や雑誌のポートレート補正", "証明写真や顔写真の修正（目を閉じている、表情が硬い）", "人ごとに補正したい結婚式やイベントのカメラマン", "肖像をアップロードできないスタジオ（NDA や契約タレント）"],
      not: ["新しいポートレートを丸ごと作ること（Nano ImageEdit をお使いください）", "体やポーズの編集（頭と顔だけです）", "なりすましなど不適切な用途", "Mac（Windows のみ）", "約 70° を超える横顔（特徴点が不安定）"],
      limits: [["横顔や角度の大きいポートレート", "本人らしさの保持は約 70° までテストしています。それを超えると特徴点の検出が不安定になり、顔の形がゆがむことがあります。"], ["集合写真は 1 人ずつ処理", "集合写真では顔を 1 人ずつ処理するので、6 人なら 1 人のときの約 6 倍の時間がかかります。"], ["補正を強くしすぎると肌がのっぺりする", "強さを約 0.7 より上げると、そばかすや細かいしわなどの個性が消え始めます。雑誌の仕事では 0.5 以下をおすすめします。"], ["濃いメイクや顔を覆うメガネ", "舞台用の濃いメイク、ミラーサングラス、顔全体を覆う VR ゴーグルがあると、本人の認識がうまくいかず、ありきたりな顔に寄ることがあります。"], ["Windows のみ", "対応する NVIDIA GPU があればそれを使い、なければ CPU で動くので遅くなります。"]],
    },
    ko: {
      best: ["마감이 급한 쇼핑몰·잡지 인물 보정", "증명사진·프로필 사진 수정(감은 눈, 어색한 표정)", "사람별로 보정해야 하는 웨딩·행사 사진가", "인물 사진을 올릴 수 없는 스튜디오(NDA, 계약 모델)"],
      not: ["새 인물 사진을 통째로 만드는 일(Nano ImageEdit를 쓰세요)", "몸과 자세 편집(머리와 얼굴만)", "사칭 같은 부적절한 용도", "Mac(Windows만 지원)", "약 70°를 넘는 옆얼굴(특징점이 불안정)"],
      limits: [["옆얼굴이나 각도가 큰 인물 사진", "본인다움 유지는 약 70°까지 테스트했습니다. 그 이상은 특징점 검출이 불안정해 얼굴 구조가 틀어질 수 있습니다."], ["단체 사진은 한 사람씩 처리", "단체 사진의 얼굴은 하나씩 따로 처리하므로 6명이면 1명일 때의 약 6배 시간이 걸립니다."], ["보정을 너무 세게 하면 피부가 뭉개짐", "강도를 약 0.7 넘게 올리면 주근깨, 잔주름 같은 개성이 지워지기 시작합니다. 잡지 작업에는 0.5 이하를 권합니다."], ["짙은 화장이나 얼굴을 가리는 안경", "무대 화장, 미러 선글라스, 얼굴 전체를 덮는 VR 헤드셋은 신원 인식을 방해해 평범한 얼굴 쪽으로 바뀔 수 있습니다."], ["Windows만 지원", "지원되는 NVIDIA GPU가 있으면 그것을 쓰고, 없으면 CPU로 돌아가 더 느립니다."]],
    },
    es: {
      best: ["Retoque de retratos para e-commerce y editorial con plazos ajustados", "Corregir fotos de carné y perfiles (ojos cerrados, expresión rígida)", "Fotógrafos de bodas y eventos que retocan persona por persona", "Estudios que no pueden subir retratos (NDA o talento con contrato)"],
      not: ["Crear un retrato nuevo entero (usa Nano ImageEdit)", "Editar el cuerpo o la pose: solo cabeza y cara", "Usos indebidos como suplantar a alguien", "Mac (solo Windows)", "Perfiles de más de unos 70°, donde los puntos de la cara no son fiables"],
      limits: [["Retratos de perfil o muy girados", "El parecido se ha probado hasta unos 70°; más allá, la detección de la cara deja de ser fiable y la edición puede deformar la estructura del rostro."], ["En grupo, cara por cara", "Cada cara de un grupo se edita por separado, así que un grupo de 6 tarda unas 6 veces lo que una persona."], ["Un retoque muy fuerte puede alisar de más", "Por encima de 0,7 de intensidad empiezan a desaparecer pecas y arrugas finas; para trabajo editorial recomendamos 0,5 o menos."], ["Maquillaje intenso o gafas que tapan la cara", "Maquillaje teatral, gafas de espejo o visores de realidad virtual pueden engañar al reconocimiento, y el resultado tiende a una cara genérica."], ["Solo Windows", "Usa una GPU NVIDIA compatible si la encuentra y, si no, la CPU, que es más lenta."]],
    },
    "pt-BR": {
      best: ["Retoque de retratos para e-commerce e editorial com prazo apertado", "Corrigir fotos de documento e de perfil (olhos fechados, expressão travada)", "Fotógrafos de casamento e eventos que retocam pessoa por pessoa", "Estúdios que não podem enviar retratos (NDA ou talentos com contrato)"],
      not: ["Criar um retrato novo inteiro (use o Nano ImageEdit)", "Editar corpo ou pose: só cabeça e rosto", "Usos indevidos, como se passar por alguém", "Mac (só Windows)", "Perfis acima de uns 70°, em que os pontos do rosto não são confiáveis"],
      limits: [["Retratos de perfil ou muito virados", "A semelhança foi testada até uns 70°; acima disso a detecção do rosto fica pouco confiável e a edição pode deformar a estrutura do rosto."], ["Em grupo, rosto por rosto", "Cada rosto de uma foto em grupo é editado separadamente, então um grupo de 6 leva umas 6 vezes o tempo de uma pessoa."], ["Retoque forte demais pode alisar demais", "Acima de 0,7 de intensidade, sardas e rugas finas começam a sumir; para trabalho editorial recomendamos até 0,5."], ["Maquiagem pesada ou óculos que cobrem o rosto", "Maquiagem de palco, óculos espelhados ou óculos de realidade virtual podem confundir o reconhecimento, e o resultado puxa para um rosto genérico."], ["Só Windows", "Usa uma GPU NVIDIA compatível se encontrar uma; senão roda na CPU, mais devagar."]],
    },
    de: {
      best: ["Porträtretusche für E-Commerce und Redaktion unter Zeitdruck", "Bewerbungs- und Profilfotos korrigieren (geschlossene Augen, steifer Ausdruck)", "Hochzeits- und Eventfotografen, die Person für Person retuschieren", "Studios, die Porträts nicht hochladen dürfen (NDA, Vertragsmodels)"],
      not: ["Ganz neue Porträts erzeugen (dafür Nano ImageEdit)", "Körper oder Pose bearbeiten – nur Kopf und Gesicht", "Missbrauch wie das Ausgeben als andere Person", "Mac (nur Windows)", "Profile über etwa 70°, bei denen die Gesichtspunkte unzuverlässig sind"],
      limits: [["Porträts im Profil oder stark gedreht", "Die Ähnlichkeit ist bis etwa 70° getestet; darüber wird die Gesichtserkennung unzuverlässig und die Bearbeitung kann die Gesichtsform verzerren."], ["In Gruppen Gesicht für Gesicht", "Jedes Gesicht in einem Gruppenfoto wird einzeln bearbeitet, eine Gruppe von 6 dauert also etwa 6-mal so lange wie eine Person."], ["Zu starke Retusche glättet zu sehr", "Ab einer Stärke von etwa 0,7 verschwinden Sommersprossen und feine Falten; für redaktionelle Arbeit empfehlen wir höchstens 0,5."], ["Starkes Make-up oder Brillen, die das Gesicht verdecken", "Bühnen-Make-up, verspiegelte Sonnenbrillen oder VR-Headsets können die Erkennung täuschen; das Ergebnis wird dann zu einem allgemeinen Gesicht."], ["Nur Windows", "Mit einer unterstützten NVIDIA-GPU läuft es darauf, sonst auf der CPU, und dann langsamer."]],
    },
    fr: {
      best: ["Retouche de portraits e-commerce et éditoriale dans des délais serrés", "Corriger photos d'identité et portraits de profil (yeux fermés, expression figée)", "Photographes de mariage et d'événements qui retouchent personne par personne", "Studios qui ne peuvent pas envoyer de portraits en ligne (NDA, talents sous contrat)"],
      not: ["Créer un portrait entièrement nouveau (utilisez Nano ImageEdit)", "Modifier le corps ou la pose : tête et visage seulement", "Usages abusifs comme l'usurpation d'identité", "Mac (Windows uniquement)", "Profils au-delà de 70° environ, où les points du visage ne sont pas fiables"],
      limits: [["Portraits de profil ou très tournés", "La ressemblance est testée jusqu'à 70° environ ; au-delà, la détection du visage devient peu fiable et la retouche peut déformer le visage."], ["En groupe, visage par visage", "Chaque visage d'une photo de groupe est traité séparément : un groupe de 6 prend environ 6 fois le temps d'une personne."], ["Une retouche trop forte lisse trop", "Au-dessus de 0,7 d'intensité, taches de rousseur et ridules commencent à disparaître ; pour l'éditorial, nous conseillons 0,5 au plus."], ["Maquillage épais ou lunettes qui couvrent le visage", "Maquillage de scène, lunettes miroir ou casque de réalité virtuelle peuvent tromper la reconnaissance, et le résultat tend vers un visage générique."], ["Windows uniquement", "Il utilise une carte NVIDIA compatible s'il en trouve une, sinon le processeur, plus lent."]],
    },
  },
  imagetryon: {
    "zh-CN": {
      best: ["电商：在同一张模特照上试穿多件商品", "博主和创作者在两次拍摄之间换搭配", "造型师在实际试衣前先看效果", "品牌不重拍就做出不同地区的商品图"],
      not: ["立体结构复杂的服装（束身衣、裙撑）", "鞋子（目前只支持上身和全身）", "人物照片超过 4K 时的印刷级电商图", "Mac（只支持 Windows + NVIDIA）", "任何未经本人同意使用其肖像的用途，明确禁止"],
      limits: [["不支持鞋子", "支持上衣、连衣裙、外套和全身造型；鞋子目前不支持，可能保留人物原来的鞋。"], ["立体结构复杂的服装", "束身衣、裙撑、带内衬骨架的礼服等可能丢失合身的细节。尽量用更贴身的参考服装。"], ["姿势或体型差别很大", "把高个模特身上的衣服换到差别很大的体型（比如坐着的人）上，比例会保持，但服装轮廓可能变软。参考照片的姿势尽量接近。"], ["重复图案会偏移", "大格子、条纹等重复图案可能在身上稍有偏移；做营销图没问题，还达不到面料复制的印刷要求。"], ["人物至少要露出头到大腿中部", "试穿需要看到躯干和臀部；只有头像或特写不支持。"]],
    },
    ja: {
      best: ["EC：1 枚のモデル写真で複数の商品を試着", "インフルエンサーやクリエイターが撮影の合間に服を入れ替える", "スタイリストが実際の試着の前に着こなしを試す", "撮り直しなしで地域ごとの商品画像を作るブランド"],
      not: ["立体的な構造の服（コルセット、パニエ）", "靴（今は上半身と全身のみ）", "人物写真が 4K を超える印刷品質の EC 画像", "Mac（Windows と NVIDIA のみ）", "本人の同意のない肖像の使用（明確に禁止）"],
      limits: [["靴は対象外", "トップス、ワンピース、ジャケット、全身のコーディネートに対応しています。靴はまだ対応しておらず、元の靴がそのまま残ることがあります。"], ["立体的な構造の服", "コルセット、パニエ、芯の入ったフォーマルウェアなどは、フィット感の細部が失われることがあります。体に近い形の参考服を使ってください。"], ["ポーズや体型が大きく違う", "背の高いモデルが着た服を、座っている人など体型の大きく違う人に移すと、体の比率は保たれますが服のシルエットが甘くなることがあります。ポーズの近い参考写真を使ってください。"], ["繰り返し柄のずれ", "大きなチェックやストライプなどの柄は、胴の上で少しずれることがあります。広告用には十分ですが、生地の再現のような印刷品質にはまだ届きません。"], ["人物は頭から太ももの中ほどまで必要", "試着には胴と腰が写っている必要があります。顔だけやアップの写真には対応していません。"]],
    },
    ko: {
      best: ["쇼핑몰: 모델 사진 한 장에 여러 상품 입혀 보기", "인플루언서·크리에이터가 촬영 사이에 옷 바꾸기", "실제 피팅 전에 코디를 미리 보는 스타일리스트", "재촬영 없이 지역별 상품 이미지를 만드는 브랜드"],
      not: ["입체 구조가 복잡한 옷(코르셋, 페티코트)", "신발(지금은 상체와 전신만)", "인물 사진이 4K를 넘는 인쇄 품질 쇼핑몰 이미지", "Mac(Windows + NVIDIA만)", "동의 없는 초상 사용(명시적으로 금지)"],
      limits: [["신발은 지원하지 않음", "상의, 원피스, 재킷, 전신 코디를 지원합니다. 신발은 아직 지원하지 않아 원래 신발이 남을 수 있습니다."], ["입체 구조가 복잡한 옷", "코르셋, 페티코트, 심이 들어간 정장 등은 핏의 디테일이 사라질 수 있습니다. 몸에 더 붙는 참고 옷을 쓰세요."], ["자세나 체형이 크게 다를 때", "키 큰 모델이 입은 옷을 앉아 있는 사람처럼 체형이 크게 다른 사람에게 옮기면 비율은 유지되지만 옷의 실루엣이 흐려질 수 있습니다. 자세가 비슷한 참고 사진을 쓰세요."], ["반복 무늬가 밀릴 수 있음", "큰 체크나 줄무늬 같은 반복 무늬는 몸통에서 조금 밀릴 수 있습니다. 마케팅용으로는 괜찮지만 원단 재현 수준의 인쇄 품질은 아닙니다."], ["인물은 머리부터 허벅지 중간까지 보여야 함", "입혀 보기에는 몸통과 엉덩이가 보여야 합니다. 얼굴만 나온 사진이나 클로즈업은 지원하지 않습니다."]],
    },
    es: {
      best: ["E-commerce: probar varios productos sobre una misma foto de modelo", "Influencers y creadores que cambian de look entre sesiones", "Estilistas que prueban looks antes de la prueba real", "Marcas que adaptan fotos de catálogo por país sin repetir la sesión"],
      not: ["Prendas con estructura 3D compleja (corsés, miriñaques)", "Calzado (por ahora solo parte superior y cuerpo entero)", "E-commerce con calidad de impresión sobre fotos de más de 4K", "Mac (solo Windows con NVIDIA)", "Cualquier uso de la imagen de alguien sin su consentimiento: prohibido"],
      limits: [["El calzado no está incluido", "Funciona con camisetas, vestidos, chaquetas y looks de cuerpo entero. Los zapatos aún no, y pueden quedarse los originales."], ["Prendas con estructura 3D compleja", "Corsés, miriñaques o ropa de gala con ballenas pueden perder detalle de ajuste. Usa una prenda de referencia más ceñida si puedes."], ["Pose o tipo de cuerpo muy distintos", "Pasar una prenda de una modelo alta a un cuerpo muy distinto (por ejemplo, alguien sentado) conserva las proporciones, pero puede suavizar la silueta de la prenda. Busca una referencia con una pose parecida."], ["Los estampados repetidos se desplazan", "Cuadros grandes o rayas pueden moverse un poco sobre el torso. Sirve para marketing, pero aún no para reproducir tejidos con calidad de impresión."], ["La persona debe verse al menos de la cabeza a medio muslo", "La prueba necesita ver el torso y la cadera. No funciona con fotos solo de la cara ni con primeros planos."]],
    },
    "pt-BR": {
      best: ["E-commerce: provar vários produtos numa mesma foto de modelo", "Influenciadores e criadores que trocam de look entre ensaios", "Estilistas que testam looks antes da prova real", "Marcas que adaptam fotos de catálogo por país sem refazer o ensaio"],
      not: ["Roupas com estrutura 3D complexa (espartilhos, anáguas armadas)", "Calçados (por enquanto só parte de cima e corpo inteiro)", "E-commerce com qualidade de impressão em fotos acima de 4K", "Mac (só Windows com NVIDIA)", "Qualquer uso da imagem de alguém sem consentimento: proibido"],
      limits: [["Calçados não estão incluídos", "Funciona com blusas, vestidos, jaquetas e looks de corpo inteiro. Sapatos ainda não, e os originais podem continuar."], ["Roupas com estrutura 3D complexa", "Espartilhos, anáguas armadas ou roupas de gala com barbatanas podem perder detalhes do caimento. Use uma roupa de referência mais justa, se puder."], ["Pose ou tipo de corpo muito diferentes", "Passar uma roupa de uma modelo alta para um corpo muito diferente (por exemplo, alguém sentado) mantém as proporções, mas pode suavizar a silhueta da roupa. Use uma referência com pose parecida."], ["Estampas repetidas podem se deslocar", "Xadrez grande ou listras podem se mexer um pouco no tronco. Serve para marketing, mas ainda não para reproduzir tecidos com qualidade de impressão."], ["A pessoa precisa aparecer pelo menos da cabeça até o meio da coxa", "A prova precisa ver o tronco e o quadril. Não funciona com fotos só do rosto nem com closes."]],
    },
    de: {
      best: ["E-Commerce: mehrere Artikel auf einem Modelfoto anprobieren", "Influencer und Creator, die zwischen Shootings Outfits tauschen", "Stylisten, die Looks vor der echten Anprobe ausprobieren", "Marken, die Katalogbilder ohne neues Shooting für andere Länder anpassen"],
      not: ["Kleidung mit komplexer 3D-Struktur (Korsagen, Reifröcke)", "Schuhe (derzeit nur Oberkörper und ganzer Körper)", "E-Commerce in Druckqualität bei Personenfotos über 4K", "Mac (nur Windows mit NVIDIA)", "Jede Nutzung eines Gesichts ohne Einwilligung – ausdrücklich verboten"],
      limits: [["Schuhe sind nicht dabei", "Oberteile, Kleider, Jacken und Ganzkörper-Looks funktionieren. Schuhe noch nicht; die ursprünglichen Schuhe können bleiben."], ["Kleidung mit komplexer 3D-Struktur", "Korsagen, Reifröcke oder Abendkleidung mit Stäbchen können Details der Passform verlieren. Nimm wenn möglich ein enger anliegendes Referenzteil."], ["Sehr unterschiedliche Pose oder Statur", "Wird Kleidung von einem großen Model auf eine sehr andere Statur übertragen (etwa eine sitzende Person), bleiben die Proportionen, aber die Silhouette kann weicher werden. Nimm eine Referenz mit ähnlicher Pose."], ["Wiederholte Muster verschieben sich", "Große Karos oder Streifen können sich am Oberkörper leicht verschieben. Für Marketing reicht das, für Stoffreproduktion in Druckqualität noch nicht."], ["Die Person muss mindestens vom Kopf bis zur Mitte der Oberschenkel zu sehen sein", "Für die Anprobe müssen Oberkörper und Hüfte sichtbar sein. Reine Gesichtsfotos und Nahaufnahmen gehen nicht."]],
    },
    fr: {
      best: ["E-commerce : essayer plusieurs articles sur une même photo de mannequin", "Influenceurs et créateurs qui changent de tenue entre deux séances", "Stylistes qui testent des looks avant l'essayage réel", "Marques qui adaptent leurs visuels de catalogue par pays sans refaire de séance"],
      not: ["Vêtements à structure 3D complexe (corsets, crinolines)", "Chaussures (pour l'instant haut du corps et corps entier seulement)", "E-commerce en qualité impression sur des photos de plus de 4K", "Mac (Windows avec NVIDIA uniquement)", "Toute utilisation de l'image d'une personne sans son accord : interdite"],
      limits: [["Les chaussures ne sont pas prises en charge", "Hauts, robes, vestes et tenues complètes fonctionnent. Les chaussures pas encore : celles d'origine peuvent rester."], ["Vêtements à structure 3D complexe", "Corsets, crinolines ou tenues de soirée baleinées peuvent perdre des détails de coupe. Prenez si possible un vêtement de référence plus ajusté."], ["Pose ou morphologie très différentes", "Transférer un vêtement porté par un grand mannequin sur une morphologie très différente (une personne assise, par exemple) garde les proportions mais peut adoucir la silhouette. Choisissez une référence de pose proche."], ["Les motifs répétés se décalent", "Grands carreaux ou rayures peuvent se décaler un peu sur le torse. Suffisant pour le marketing, pas encore pour reproduire un tissu en qualité impression."], ["La personne doit être visible au moins de la tête à mi-cuisse", "L'essayage a besoin du torse et des hanches. Les photos de visage seul et les gros plans ne sont pas pris en charge."]],
    },
  },
};
