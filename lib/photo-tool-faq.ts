import type { AppLocale } from "@/lib/i18n/locales";
import { SPOTEDIT2_CREDITS_FROM as FROM, SPOTEDIT2_CREDITS_MAX as TO, SPOTEDIT2_NAME as SE } from "@/lib/spotedit2";

/**
 * One FAQ answer for the photo face swap pages (/face-swap and /<locale>/face-swap) about what the studio does
 * around a swap and the pages did not say (12/17 feature-gap audit): My faces (11/24, up to 20, asks first, shared
 * with Nano HeadSwap Pro), Fix a detail (12/14, the result opens in SpotEdit 2.0, charged as one edit) and closing the
 * page while it renders (11/28, the result lands in My images). UI names are the tool's own translations in
 * public/i18n/tools-<locale>.json. /face-studio has its own longer answers in FACE_STUDIO_FAQ.
 */
export const PHOTO_TOOL_FAQ: Record<AppLocale, { q: string; a: string }> = {
  en: {
    q: "Can it remember my face, and fix a small detail afterwards?",
    a: `Yes to both. The studio can keep a face you use often in My faces (it asks first, up to 20 faces, also used by Nano HeadSwap Pro), so next time it is one click instead of an upload. Under each result, Fix a detail opens the image in ${SE} to change one spot, such as a stray hair, and keep the rest; that costs one ${SE} edit, ${FROM} to ${TO} credits by photo size. You can also close the page while a swap renders: the result waits in My images.`,
  },
  "zh-CN": {
    q: "能记住我常用的脸吗?换完还能修一处细节吗?",
    a: `都可以。工具可以把你常用的脸保存在“我的人脸”里(会先征求你同意,最多 20 张,Nano HeadSwap Pro 里也能用),下次一键选用,不用再上传。每个结果下面都有“修一处细节”,会用 ${SE} 打开这张图,只改一处(比如一缕乱发),其余保持不变;按一次 ${SE} 编辑计费,根据照片大小为 ${FROM} 到 ${TO} 积分。换脸运行期间也可以关掉页面,结果会保存在“我的图片”里。`,
  },
  ja: {
    q: "よく使う顔を覚えておけますか?スワップ後に細部だけ直せますか?",
    a: `どちらもできます。よく使う顔はマイフェイスに保存できます(保存前に確認、最大 20 件、Nano HeadSwap Pro でも使えます)。次回はアップロードせずワンクリックで選べます。各結果の下の「細部を直す」を押すと ${SE} で画像が開き、はみ出た髪など一か所だけを変えて、ほかはそのまま残せます。料金は ${SE} の編集1回分で、写真のサイズに応じて ${FROM}〜${TO} クレジットです。処理中にページを閉じても、結果はマイ画像に保存されます。`,
  },
  ko: {
    q: "자주 쓰는 얼굴을 기억해 두고, 스왑 후 작은 부분만 고칠 수 있나요?",
    a: `둘 다 됩니다. 자주 쓰는 얼굴은 내 얼굴에 저장할 수 있습니다(저장 전에 묻고, 최대 20개, Nano HeadSwap Pro에서도 사용). 다음에는 업로드 없이 한 번의 클릭으로 고릅니다. 각 결과 아래의 세부 수정을 누르면 ${SE}에서 이미지가 열려, 삐져나온 머리카락처럼 한 곳만 바꾸고 나머지는 그대로 둘 수 있습니다. ${SE} 편집 1회 요금으로, 사진 크기에 따라 ${FROM}~${TO} 크레딧입니다. 처리 중에 페이지를 닫아도 결과는 내 이미지에 저장됩니다.`,
  },
  es: {
    q: "¿Puede recordar mi cara y corregir un detalle después?",
    a: `Sí, las dos cosas. El estudio puede guardar una cara que usas a menudo en Mis caras (pregunta antes, hasta 20 caras, también en Nano HeadSwap Pro), así la próxima vez es un clic en lugar de subirla. Debajo de cada resultado, Corregir un detalle abre la imagen en ${SE} para cambiar un solo punto, como un mechón suelto, y conservar el resto; cuesta una edición de ${SE}, de ${FROM} a ${TO} créditos según el tamaño de la foto. También puedes cerrar la página mientras se procesa: el resultado te espera en Mis imágenes.`,
  },
  "pt-BR": {
    q: "Dá para guardar meu rosto e corrigir um detalhe depois?",
    a: `Sim, as duas coisas. O estúdio pode guardar um rosto que você usa sempre em Meus rostos (pergunta antes, até 20 rostos, também no Nano HeadSwap Pro), então na próxima vez é um clique em vez de um envio. Abaixo de cada resultado, Corrigir um detalhe abre a imagem no ${SE} para mudar um só ponto, como um fio de cabelo solto, e manter o resto; custa uma edição do ${SE}, de ${FROM} a ${TO} créditos conforme o tamanho da foto. Você também pode fechar a página enquanto a troca processa: o resultado fica em Minhas imagens.`,
  },
  de: {
    q: "Kann es mein Gesicht speichern und danach ein Detail korrigieren?",
    a: `Ja, beides. Das Studio kann ein oft genutztes Gesicht unter Meine Gesichter behalten (es fragt vorher, bis zu 20 Gesichter, auch in Nano HeadSwap Pro), sodass es beim nächsten Mal ein Klick statt eines Uploads ist. Unter jedem Ergebnis öffnet „Ein Detail korrigieren“ das Bild in ${SE}, um eine einzige Stelle zu ändern, etwa eine abstehende Strähne, und den Rest zu behalten; das kostet eine ${SE}-Bearbeitung, je nach Fotogröße ${FROM} bis ${TO} Credits. Du kannst die Seite auch schließen, während der Tausch läuft: Das Ergebnis wartet unter Meine Bilder.`,
  },
  fr: {
    q: "Peut-il garder mon visage en mémoire et corriger un détail ensuite ?",
    a: `Oui, les deux. Le studio peut garder un visage que vous utilisez souvent dans Mes visages (il demande avant, jusqu'à 20 visages, aussi dans Nano HeadSwap Pro) : la fois suivante, c'est un clic au lieu d'un envoi. Sous chaque résultat, Corriger un détail ouvre l'image dans ${SE} pour changer un seul endroit, comme une mèche rebelle, et garder le reste ; cela coûte une modification ${SE}, de ${FROM} à ${TO} crédits selon la taille de la photo. Vous pouvez aussi fermer la page pendant le rendu : le résultat vous attend dans Mes images.`,
  },
};
