import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClickToPlayVideo } from "./click-to-play-video";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { PRESENTER_MIN_CREDITS, PRESENTER_OPEN, PRESENTER_PATH } from "@/lib/presenter";

/**
 * The AI Avatar launch on the homepages (app/page.tsx in English, app/[locale]/page.tsx in the others), above the Neo banner: what it
 * is, the price, and its film (public/ai-presenter/hero.mp4, made by the live studio). Hidden when NEXT_PUBLIC_PRESENTER_SITE=0.
 * The avatars are stock footage of real people (no signed consent): say "real, filmed person", never that they agreed to anything.
 */
type Words = { kicker: string; title: string; body: string; cta: string; examples: string; badge: string; play: string };
const W: Record<AppLocale, Words> = {
  en: { badge: "NEW", kicker: "AI Avatar", title: "Type a script. A real person says it.", body: "Pick a filmed person, write what they should say and choose one of 9 voices in 10 languages. In two to three minutes you get a 1080p video with the lips matched to every word. Or use your own recording, your own video, or your photo on one of the avatars.", cta: "Make an avatar video", examples: "See examples", play: "Play the film" },
  "zh-CN": { badge: "新品", kicker: "AI 数字人", title: "输入文案，真人出镜替你说。", body: "选一位实拍的真人，写下要说的话，从 9 个声音、10 种语言里挑一个。2–3 分钟拿到 1080p 视频，口型逐字对上。也可以用自己的录音、自己的视频，或把你的照片放到数字人身上。", cta: "做一条数字人视频", examples: "看示例", play: "播放视频" },
  ja: { badge: "新登場", kicker: "AIアバター", title: "台本を入力。実在の人物が話します。", body: "撮影した人物を選び、話す内容を書いて、10言語・9種類の声から選ぶだけ。2〜3分で、口の動きが一語ずつ合った1080p動画が完成します。自分の録音や動画、自分の写真をアバターに使うこともできます。", cta: "アバター動画を作る", examples: "作例を見る", play: "動画を再生" },
  ko: { badge: "신규", kicker: "AI 아바타", title: "대본을 입력하세요. 실제 사람이 말합니다.", body: "촬영한 인물을 고르고, 할 말을 쓰고, 10개 언어·9가지 목소리 중 하나를 고르세요. 2~3분이면 입 모양이 한 마디씩 맞는 1080p 영상이 나옵니다. 내 녹음, 내 영상, 아바타에 내 사진을 쓸 수도 있습니다.", cta: "아바타 영상 만들기", examples: "예시 보기", play: "영상 재생" },
  es: { badge: "NUEVO", kicker: "Avatar IA", title: "Escribe un guion. Una persona real lo dice.", body: "Elige a una persona grabada, escribe lo que debe decir y elige una de 9 voces en 10 idiomas. En dos o tres minutos tienes un vídeo 1080p con los labios ajustados a cada palabra. También con tu propia grabación, tu propio vídeo o tu foto sobre un avatar.", cta: "Crear un vídeo con avatar", examples: "Ver ejemplos", play: "Reproducir el vídeo" },
  "pt-BR": { badge: "NOVO", kicker: "Avatar IA", title: "Digite um roteiro. Uma pessoa real fala.", body: "Escolha uma pessoa filmada, escreva o que ela deve dizer e escolha uma de 9 vozes em 10 idiomas. Em dois a três minutos você recebe um vídeo 1080p com os lábios sincronizados a cada palavra. Também com sua gravação, seu vídeo ou sua foto em um avatar.", cta: "Criar um vídeo com avatar", examples: "Ver exemplos", play: "Reproduzir o vídeo" },
  de: { badge: "NEU", kicker: "KI-Avatar", title: "Skript eingeben. Ein echter Mensch spricht es.", body: "Wählen Sie eine gefilmte Person, schreiben Sie den Text und wählen Sie eine von 9 Stimmen in 10 Sprachen. In zwei bis drei Minuten haben Sie ein 1080p-Video mit lippensynchronem Mund. Auch mit Ihrer eigenen Aufnahme, Ihrem eigenen Video oder Ihrem Foto auf einem Avatar.", cta: "Avatar-Video erstellen", examples: "Beispiele ansehen", play: "Video abspielen" },
  fr: { badge: "NOUVEAU", kicker: "Avatar IA", title: "Tapez un script. Une vraie personne le dit.", body: "Choisissez une personne filmée, écrivez son texte et choisissez une des 9 voix en 10 langues. En deux à trois minutes, vous obtenez une vidéo 1080p aux lèvres synchronisées sur chaque mot. Aussi avec votre propre enregistrement, votre propre vidéo ou votre photo sur un avatar.", cta: "Créer une vidéo avatar", examples: "Voir des exemples", play: "Lire la vidéo" },
};
const FROM: Record<AppLocale, (n: number) => string> = {
  en: (n) => `From ${n} credits`, "zh-CN": (n) => `${n} 积分起`, ja: (n) => `${n} クレジットから`, ko: (n) => `${n} 크레딧부터`,
  es: (n) => `Desde ${n} créditos`, "pt-BR": (n) => `A partir de ${n} créditos`, de: (n) => `Ab ${n} Credits`, fr: (n) => `Dès ${n} crédits`,
};

export function AvatarAnnouncement({ locale = "en" }: { locale?: AppLocale }) {
  if (!PRESENTER_OPEN) return null;
  const c = W[locale] ?? W.en;
  const page = translatedOrEnglish(PRESENTER_PATH, locale);
  return (
    <section id="ai-avatar-launch" className="px-6 pt-16 sm:pt-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 rounded-3xl border border-primary/30 bg-primary/5 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">{c.badge}</span>
            {c.kicker}
          </p>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl" style={{ textWrap: "balance" }}>
            {c.title}
          </h2>
          <p className="mb-3 max-w-prose text-sm leading-relaxed text-foreground/85 sm:text-base">{c.body}</p>
          <p className="mb-5 text-sm font-medium text-muted-foreground">{FROM[locale](PRESENTER_MIN_CREDITS)}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild className="rounded-full bg-foreground text-background">
              <Link href={`${page}#make`}>
                {c.cta} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href={`${page}#examples`}>{c.examples}</Link>
            </Button>
          </div>
        </div>
        <div className="relative min-w-0 overflow-hidden rounded-2xl bg-black">
          <ClickToPlayVideo src="/ai-presenter/hero.mp4" poster="/ai-presenter/hero-poster.jpg" label={c.play} />
        </div>
      </div>
    </section>
  );
}
