import type { HsLocale } from "./copy";

/**
 * "HeadSwap Pro 2.0 at a glance" in the other languages (the English block is in ./launch-page.tsx), translated
 * 2026-12-28. Placeholders: {c} credits an image, {grant} sign-up credits, {free} free head swaps, {max} people in a
 * group, {vars} variations per run, {batch} photos per batch, {date} the day 2.0 became the default.
 * Link texts: [skin test, video head swap, FaceSwap Pro, pricing, head swap test]; "(English)" where the page is English.
 */
type G = { heading: string; lead: string; labels: string[]; values: string[]; sources: string; updated: string; related: string; links: string[] };

export const HS_GLANCE: Record<Exclude<HsLocale, "en">, G> = {
  "zh-CN": {
    heading: "HeadSwap Pro 2.0 一览",
    lead: "Nano HeadSwap Pro 2.0 是在线的照片换头工具。它把一个人的整个头部（脸、头发和头型）换成另一张照片里的头，身体、姿势、光线和其他人都保持不变，并按照片原分辨率返回。每张 {c} 积分，换失败不收费，新账号的 {grant} 免费积分可以换 {free} 次。",
    labels: ["改变什么", "新头", "一张照片里的人数", "光线和角度", "输出尺寸", "每次生成", "价格", "很多张照片", "水印", "模型"],
    values: ["整个头部：脸、头发和头型。身体、衣服、姿势、背景和你没选的人都保持原样。", "一张清晰的正脸照片，脸部完整露出。存过的脸可以在“我的人脸”里重复使用。", "一个人，或者在合照页面最多 {max} 人，每人一个新头，一次完成。", "新头会带上你照片的光线和颜色，并按被替换的头的姿势重建，包括侧面和仰拍。", "照片原分辨率。支持 JPG、PNG、WebP，最大 25 MB。", "每次最多 {vars} 个版本，每个按一张计费。", "每张 {c} 积分，开始前会显示。按次付费：没有订阅，账号存在期间积分不过期。", "批量处理一次把同一个新头放进最多 {batch} 张照片，适用于已购买过积分的账号。", "账号第一次购买积分之前，结果带一个小的 NanoPocket.ai 标记；之后不再带。", "扩散模型。自{date}起默认使用 2.0；工具里仍可选择 1.0。"],
    sources: "限制和价格以工具本身为准。对比：同样 5 张照片分别用 HeadSwap Pro、VidMage、Magic Hour、HeadSwap.app 和 Vidnoz 处理（换头对比测试），以及与其他换脸工具的皮肤细节测试。",
    updated: "最后更新", related: "相关页面：",
    links: ["皮肤细节测试（英文）", "视频换头（英文）", "保留头发的换脸（英文）", "价格", "换头对比测试：5 个工具、同样的照片（英文）"],
  },
  ja: {
    heading: "HeadSwap Pro 2.0 の概要",
    lead: "Nano HeadSwap Pro 2.0 は、写真の頭を入れ替えるオンラインツールです。人物の頭全体（顔、髪、頭の形）を 1 枚の写真の頭に入れ替え、体、ポーズ、光、ほかの人はそのまま残し、元の解像度で写真を返します。1 枚 {c} クレジットで、失敗した入れ替えは無料。新しいアカウントの {grant} 無料クレジットで {free} 回入れ替えられます。",
    labels: ["変わるところ", "新しい頭", "1 枚の写真の人数", "光と角度", "出力サイズ", "1 回の生成数", "料金", "たくさんの写真", "透かし", "モデル"],
    values: ["頭全体：顔、髪、頭の形。体、服、ポーズ、背景、選ばなかった人はそのままです。", "顔がはっきり写った正面の写真 1 枚。保存した顔は「マイフェイス」からまた使えます。", "1 人、または集合写真のページで最大 {max} 人。それぞれに新しい頭を 1 回で。", "新しい頭は写真の光と色をまとい、入れ替える頭のポーズで作り直されます。横顔や下からのアングルも含みます。", "写真そのままの解像度。JPG、PNG、WebP で 25 MB まで。", "1 回に最大 {vars} パターン。1 パターンごとに 1 枚分の料金です。", "1 枚 {c} クレジットで、始める前に表示されます。使った分だけ：サブスクリプションはなく、アカウントがある限りクレジットに期限はありません。", "一括処理で、1 つの新しい頭を最大 {batch} 枚の写真に入れられます。クレジットを購入したことのあるアカウント向けです。", "一度クレジットを購入するまでは小さな NanoPocket.ai のマークが入ります。その後は入りません。", "拡散モデル。{date} から 2.0 が標準で、ツールでは 1.0 も選べます。"],
    sources: "制限と料金はツールそのものの値です。比較：同じ 5 枚の写真を HeadSwap Pro、VidMage、Magic Hour、HeadSwap.app、Vidnoz にかけたテスト（頭の入れ替えテスト）と、ほかの顔入れ替えとの肌の質感テスト。",
    updated: "最終更新", related: "関連ページ：",
    links: ["肌の質感テスト（英語）", "動画の頭の入れ替え（英語）", "髪を残す顔の入れ替え（英語）", "料金", "頭の入れ替えテスト：5 つのツール、同じ写真（英語）"],
  },
  ko: {
    heading: "HeadSwap Pro 2.0 한눈에 보기",
    lead: "Nano HeadSwap Pro 2.0은 사진용 온라인 머리 바꾸기입니다. 사람의 머리 전체(얼굴, 머리카락, 머리 모양)를 사진 한 장의 머리로 바꾸고, 몸, 자세, 조명, 다른 사람은 그대로 두며, 사진을 원래 해상도로 돌려줍니다. 한 장에 {c} 크레딧이고 실패하면 비용이 없으며, 새 계정의 무료 {grant} 크레딧으로 {free}번 바꿀 수 있습니다.",
    labels: ["바뀌는 것", "새 머리", "한 사진의 인원", "조명과 각도", "출력 크기", "한 번에 만드는 수", "가격", "여러 장의 사진", "워터마크", "모델"],
    values: ["머리 전체: 얼굴, 머리카락, 머리 모양. 몸, 옷, 자세, 배경, 고르지 않은 사람은 그대로입니다.", "얼굴이 다 보이는 선명한 정면 사진 한 장. 저장한 얼굴은 '내 얼굴'에서 다시 쓸 수 있습니다.", "한 명, 또는 단체 사진 페이지에서 최대 {max}명이 각자 새 머리를 한 번에.", "새 머리는 사진의 조명과 색을 받고, 바뀌는 머리의 자세에 맞춰 다시 만들어집니다. 옆모습과 아래에서 찍은 사진도 포함됩니다.", "사진 원래 해상도. JPG, PNG, WebP, 최대 25MB.", "한 번에 최대 {vars}가지, 하나마다 한 장 요금입니다.", "한 장에 {c} 크레딧, 시작 전에 표시됩니다. 쓴 만큼만: 구독이 없고, 계정이 있는 동안 크레딧은 만료되지 않습니다.", "일괄 처리로 새 머리 하나를 최대 {batch}장의 사진에 넣습니다. 크레딧을 구매한 적 있는 계정용입니다.", "크레딧을 한 번 구매하기 전까지는 작은 NanoPocket.ai 표시가 들어가고, 그 뒤로는 없습니다.", "확산 모델. {date}부터 2.0이 기본이며, 도구에서 1.0도 고를 수 있습니다."],
    sources: "제한과 가격은 도구 자체의 값입니다. 비교: 같은 사진 5장을 HeadSwap Pro, VidMage, Magic Hour, HeadSwap.app, Vidnoz로 처리한 테스트(머리 바꾸기 테스트)와 다른 얼굴 바꾸기와의 피부 디테일 테스트.",
    updated: "마지막 업데이트", related: "관련 페이지:",
    links: ["피부 디테일 테스트(영어)", "동영상 머리 바꾸기(영어)", "머리카락을 살리는 얼굴 바꾸기(영어)", "가격", "머리 바꾸기 테스트: 도구 5개, 같은 사진(영어)"],
  },
  es: {
    heading: "HeadSwap Pro 2.0 en resumen",
    lead: "Nano HeadSwap Pro 2.0 es un cambio de cabeza online para fotos. Cambia la cabeza entera de una persona (cara, pelo y forma de la cabeza) por la de una foto, mantiene el cuerpo, la pose, la luz y a los demás, y devuelve la foto a su propia resolución. Cuesta {c} créditos por imagen, un cambio fallido no cuesta nada y los {grant} créditos gratis de una cuenta nueva alcanzan para {free} cambios de cabeza.",
    labels: ["Qué cambia", "Cabeza nueva", "Personas en una foto", "Luz y ángulo", "Tamaño del resultado", "Versiones por pasada", "Precio", "Muchas fotos", "Marca de agua", "Modelo"],
    values: ["La cabeza entera: cara, pelo y forma de la cabeza. El cuerpo, la ropa, la pose, el fondo y quien no elegiste se quedan como estaban.", "Una foto nítida de frente con la cara completa. Las caras guardadas se pueden reutilizar desde Mis caras.", "Una persona, o hasta {max} en la página de grupos, cada una con su cabeza nueva, de una vez.", "La cabeza nueva toma la luz y el color de tu foto y se rehace en la pose de la cabeza que reemplaza, incluidos perfiles y tomas desde abajo.", "La resolución de tu foto. JPG, PNG o WebP de hasta 25 MB.", "Hasta {vars} versiones, cada una cobrada como una imagen.", "{c} créditos por imagen, a la vista antes de empezar. Pago por uso: sin suscripción, y los créditos no caducan mientras exista tu cuenta.", "Batch pone una misma cabeza nueva en hasta {batch} fotos, para cuentas que han comprado créditos.", "Una pequeña marca de NanoPocket.ai hasta que la cuenta compra créditos una vez; después, resultados limpios.", "Un modelo de difusión. La versión 2.0 es la predeterminada desde el {date}; la 1.0 aún se puede elegir en la herramienta."],
    sources: "Los límites y precios son los de la propia herramienta. Comparaciones: las mismas cinco fotos pasadas por HeadSwap Pro, VidMage, Magic Hour, HeadSwap.app y Vidnoz (prueba de cambio de cabeza), y una prueba de detalle de piel frente a otros cambios de cara.",
    updated: "Última actualización:", related: "Relacionado:",
    links: ["Prueba de detalle de piel (en inglés)", "Cambio de cabeza en vídeo (en inglés)", "Cambio de cara que conserva el pelo (en inglés)", "Precios", "Prueba de cambio de cabeza: 5 herramientas, las mismas fotos (en inglés)"],
  },
  "pt-BR": {
    heading: "HeadSwap Pro 2.0 em resumo",
    lead: "O Nano HeadSwap Pro 2.0 é uma troca de cabeça online para fotos. Ele troca a cabeça inteira de uma pessoa (rosto, cabelo e formato da cabeça) pela de uma foto, mantém o corpo, a pose, a luz e as outras pessoas, e devolve a foto na resolução original. Custa {c} créditos por imagem, uma troca que falha não custa nada, e os {grant} créditos grátis de uma conta nova dão para {free} trocas de cabeça.",
    labels: ["O que muda", "Cabeça nova", "Pessoas numa foto", "Luz e ângulo", "Tamanho do resultado", "Versões por rodada", "Preço", "Muitas fotos", "Marca d'água", "Modelo"],
    values: ["A cabeça inteira: rosto, cabelo e formato da cabeça. Corpo, roupas, pose, fundo e quem você não escolheu ficam como estavam.", "Uma foto nítida, de frente, com o rosto todo à mostra. Rostos salvos podem ser usados de novo em Meus rostos.", "Uma pessoa, ou até {max} na página de grupo, cada uma com sua cabeça nova, de uma vez.", "A cabeça nova pega a luz e a cor da sua foto e é refeita na pose da cabeça que substitui, inclusive perfis e fotos de baixo para cima.", "A resolução da sua foto. JPG, PNG ou WebP de até 25 MB.", "Até {vars} versões, cada uma cobrada como uma imagem.", "{c} créditos por imagem, mostrados antes de começar. Pague pelo uso: sem assinatura, e os créditos não expiram enquanto a conta existir.", "O Batch coloca uma mesma cabeça nova em até {batch} fotos, para contas que já compraram créditos.", "Uma pequena marca NanoPocket.ai até a conta comprar créditos uma vez; depois, resultados limpos.", "Um modelo de difusão. A versão 2.0 é a padrão desde {date}; a 1.0 ainda pode ser escolhida na ferramenta."],
    sources: "Limites e preços são os da própria ferramenta. Comparações: as mesmas cinco fotos passadas pelo HeadSwap Pro, VidMage, Magic Hour, HeadSwap.app e Vidnoz (teste de troca de cabeça), e um teste de detalhe da pele contra outras trocas de rosto.",
    updated: "Última atualização:", related: "Relacionado:",
    links: ["Teste de detalhe da pele", "Troca de cabeça em vídeo (em inglês)", "Troca de rosto que mantém o cabelo (em inglês)", "Preços", "Teste de troca de cabeça: 5 ferramentas, as mesmas fotos (em inglês)"],
  },
  de: {
    heading: "HeadSwap Pro 2.0 auf einen Blick",
    lead: "Nano HeadSwap Pro 2.0 ist ein Online-Kopftausch für Fotos. Er ersetzt den ganzen Kopf einer Person (Gesicht, Haare und Kopfform) durch den Kopf aus einem Foto, behält Körper, Pose, Licht und alle anderen und liefert das Foto in seiner eigenen Auflösung. Ein Bild kostet {c} Credits, ein fehlgeschlagener Tausch nichts, und die {grant} kostenlosen Credits eines neuen Kontos reichen für {free} Kopftausche.",
    labels: ["Was sich ändert", "Neuer Kopf", "Personen in einem Foto", "Licht und Winkel", "Ausgabegröße", "Varianten pro Durchgang", "Preis", "Viele Fotos", "Wasserzeichen", "Modell"],
    values: ["Der ganze Kopf: Gesicht, Haare und Kopfform. Körper, Kleidung, Pose, Hintergrund und alle, die du nicht ausgewählt hast, bleiben, wie sie waren.", "Ein klares Foto von vorn mit vollständig sichtbarem Gesicht. Gespeicherte Gesichter lassen sich unter Meine Gesichter wiederverwenden.", "Eine Person, oder auf der Gruppenseite bis zu {max}, jede mit eigenem neuem Kopf, in einem Durchgang.", "Der neue Kopf übernimmt Licht und Farbe deines Fotos und wird in der Haltung des ersetzten Kopfes neu aufgebaut, auch bei Seitenansichten und Aufnahmen von unten.", "Die Auflösung deines Fotos. JPG, PNG oder WebP bis 25 MB.", "Bis zu {vars} Varianten, jede wie ein Bild berechnet.", "{c} Credits pro Bild, vor dem Start angezeigt. Bezahlung pro Nutzung: kein Abo, und Credits verfallen nicht, solange dein Konto besteht.", "Batch setzt einen neuen Kopf in bis zu {batch} Fotos, für Konten, die Credits gekauft haben.", "Ein kleines NanoPocket.ai-Zeichen, bis ein Konto einmal Credits gekauft hat; danach saubere Ergebnisse.", "Ein Diffusionsmodell. Version 2.0 ist seit dem {date} Standard; 1.0 lässt sich im Tool weiterhin wählen."],
    sources: "Grenzen und Preise sind die des Tools selbst. Vergleiche: dieselben fünf Fotos durch HeadSwap Pro, VidMage, Magic Hour, HeadSwap.app und Vidnoz (Kopftausch-Test) und ein Hautdetail-Test gegen andere Face-Swaps.",
    updated: "Zuletzt aktualisiert:", related: "Verwandt:",
    links: ["Hautdetail-Test (auf Englisch)", "Kopftausch im Video (auf Englisch)", "Face-Swap, der die Haare behält (auf Englisch)", "Preise", "Kopftausch-Test: 5 Tools, dieselben Fotos (auf Englisch)"],
  },
  fr: {
    heading: "HeadSwap Pro 2.0 en bref",
    lead: "Nano HeadSwap Pro 2.0 est un échange de tête en ligne pour les photos. Il remplace toute la tête d'une personne (visage, cheveux et forme de la tête) par celle d'une photo, garde le corps, la pose, la lumière et les autres personnes, et rend la photo à sa propre résolution. Il coûte {c} crédits par image, un échange raté ne coûte rien, et les {grant} crédits gratuits d'un nouveau compte couvrent {free} échanges de tête.",
    labels: ["Ce qui change", "Nouvelle tête", "Personnes sur une photo", "Lumière et angle", "Taille du résultat", "Versions par passe", "Prix", "Beaucoup de photos", "Filigrane", "Modèle"],
    values: ["Toute la tête : visage, cheveux et forme de la tête. Le corps, les vêtements, la pose, l'arrière-plan et les personnes non choisies restent tels quels.", "Une photo nette de face, visage entièrement visible. Les visages enregistrés se réutilisent depuis Mes visages.", "Une personne, ou jusqu'à {max} sur la page de groupe, chacune avec sa nouvelle tête, en une seule fois.", "La nouvelle tête prend la lumière et la couleur de votre photo et est reconstruite dans la pose de la tête remplacée, y compris de profil et en contre-plongée.", "La résolution de votre photo. JPG, PNG ou WebP jusqu'à 25 Mo.", "Jusqu'à {vars} versions, chacune facturée comme une image.", "{c} crédits par image, affichés avant de commencer. Paiement à l'usage : sans abonnement, et les crédits n'expirent pas tant que votre compte existe.", "Batch place une même nouvelle tête dans jusqu'à {batch} photos, pour les comptes qui ont acheté des crédits.", "Une petite marque NanoPocket.ai jusqu'au premier achat de crédits du compte ; des résultats propres ensuite.", "Un modèle de diffusion. La version 2.0 est celle par défaut depuis le {date} ; la 1.0 reste disponible dans l'outil."],
    sources: "Les limites et les prix sont ceux de l'outil. Comparaisons : les cinq mêmes photos passées dans HeadSwap Pro, VidMage, Magic Hour, HeadSwap.app et Vidnoz (test d'échange de tête), et un test de détail de la peau face à d'autres échanges de visage.",
    updated: "Dernière mise à jour :", related: "Voir aussi :",
    links: ["Test de détail de la peau (en anglais)", "Échange de tête en vidéo (en anglais)", "Échange de visage qui garde les cheveux (en anglais)", "Tarifs", "Test d'échange de tête : 5 outils, les mêmes photos (en anglais)"],
  },
};
