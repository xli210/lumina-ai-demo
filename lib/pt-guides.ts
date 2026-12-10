import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS, HEAD_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { FACESTUDIO_V_MAX_SECONDS, FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import {
  FREE_VIDEO_HEAD_SWAP_BEST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_FAST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_SECONDS,
  PHOTO_FACE_SWAP_MAX_SIZE,
} from "@/lib/free-tier";
import {
  HEADSWAP_PRO_BATCH_MAX,
  HEADSWAP_PRO_CREDITS_PER_IMAGE,
  HEADSWAP_PRO_LATEST_NAME,
  HEADSWAP_PRO_MAX_PEOPLE,
  HEADSWAP_PRO_MAX_VARIATIONS,
  HEADSWAP_PRO_NAME,
} from "@/lib/headswap-pro";

/**
 * Brazilian Portuguese versions of the three head swap guides (lib/blog-posts-head-swap-guides.ts), at
 * /pt-BR/guides/<same slug>. Written 2026-11-29: ChatGPT stopped sending Brazilian visitors around 11/13, and its
 * indexer had fetched the Portuguese pages only 8 times in November (never /pt-BR/head-swap), so these are linked
 * from a footer row on every English and Portuguese page.
 *
 * The facts, figures and limits are the English guides' own, from the same constants; change both together. Links go
 * to the Portuguese page where there is one (TRANSLATED_PAGES in lib/i18n/locales.ts) and to the English page
 * otherwise (/video-head-swap, the English blog posts).
 */

export interface PtGuide {
  /** Same as the English guide's slug under /blog. */
  slug: string;
  title: string;
  /** A shorter <title> when `title` (also the page's H1) is over Bing's 70 characters with " | NanoPocket". */
  metaTitle?: string;
  description: string;
  date: string;
  keywords: string[];
  content: string;
  cta: { title: string; body: string; href: string; label: string };
}

const DATE = "2026-11-29";
const PRO_FREE = Math.floor(SIGNUP_GRANT_CREDITS / HEADSWAP_PRO_CREDITS_PER_IMAGE);
const HEAD_MAX = FACESTUDIO_V_MAX_SECONDS.head;
const FACE_VIDEO_MAX = FACESTUDIO_V_MAX_SECONDS.full;
const FACE_VIDEO_FREE = FACESTUDIO_V_MAX_SECONDS.free;

export const PT_GUIDES: PtGuide[] = [
  {
    slug: "how-to-head-swap-a-photo-online",
    metaTitle: "Como trocar a cabeça inteira com o cabelo numa foto",
    title: "Como trocar a cabeça inteira, com o cabelo, em uma foto online",
    description:
      "Passo a passo para trocar a cabeça em uma foto com IA: o que enviar, como escolher uma pessoa numa foto em grupo, dicas de resultado natural e créditos.",
    date: DATE,
    keywords: [
      "trocar cabeça em foto",
      "como trocar a cabeça de uma foto",
      "troca de cabeça online",
      "colocar minha cabeça em outro corpo",
      "troca de cabeça com ia",
      "trocar cabeça com cabelo",
    ],
    cta: {
      title: "Experimente trocar a cabeça em uma foto",
      body: `Contas novas recebem ${SIGNUP_GRANT_CREDITS} créditos grátis, o suficiente para ${PRO_FREE} trocas de cabeça. O preço aparece antes de cada troca e, se a troca falhar, você não paga nada.`,
      href: "/pt-BR/headswap-pro",
      label: `Abrir o ${HEADSWAP_PRO_NAME}`,
    },
    content: `## Resposta rápida

Envie ao [${HEADSWAP_PRO_NAME}](/pt-BR/headswap-pro) a foto que você quer mudar e uma foto nítida e de frente da nova cabeça, clique na pessoa que quer trocar e aperte **Trocar cabeça**. A nova cabeça vem com o rosto, o cabelo e o formato da cabeça e é redesenhada na pose e na iluminação da foto original. O corpo, a roupa, o fundo e todas as outras pessoas continuam exatamente como estavam. Um retrato leva cerca de 40 segundos, e o resultado mantém a resolução da sua foto.

Desde 4 de dezembro de 2026 a ferramenta usa o ${HEADSWAP_PRO_LATEST_NAME} por padrão. Ele mantém com mais fidelidade a semelhança da nova cabeça, reproduz a pele com a luz e a cor da própria foto, mantém a pose original em ângulos acentuados e, em fotos de grupo, reconstrói o fundo atrás da cabeça para não sobrar rastro do cabelo antigo. O modelo 1.0 ainda pode ser escolhido na ferramenta, pelo mesmo preço.

É isso que a diferencia da troca de rosto, que muda só o rosto e mantém o cabelo original. Se não tiver certeza de qual você precisa, veja [troca de cabeça ou troca de rosto](/pt-BR/guides/head-swap-vs-face-swap-which-to-use).

## O que você precisa

- **A foto da cena:** qualquer retrato ou foto em grupo em que apareça o rosto da pessoa que você quer trocar.
- **A nova cabeça:** uma foto nítida, de frente, com a cabeça e o cabelo inteiros à vista. O rosto e o penteado vêm junto com ela.
- As duas em JPG, PNG ou WebP, com até 25 MB cada.
- Uma conta gratuita da NanoPocket (e-mail, sem cartão).

## Passo a passo

1. Abra o [${HEADSWAP_PRO_NAME}](/pt-BR/headswap-pro) e envie a foto da cena. A ferramenta encontra as pessoas automaticamente.
2. Numa foto em grupo, clique na pessoa que quer trocar. Só a cabeça dela muda. Para trocar várias pessoas de uma vez, use a [página de grupo](/headswap-pro/group.html) descrita abaixo.
3. Envie a nova cabeça.
4. Escolha de 1 a ${HEADSWAP_PRO_MAX_VARIATIONS} variações e aperte **Trocar cabeça**. Cada variação custa ${HEADSWAP_PRO_CREDITS_PER_IMAGE} créditos, e o botão mostra o total antes de você apertar.
5. Arraste o controle deslizante para comparar o antes e o depois e baixe a versão de que mais gostar.

Por até 3 horas dá para testar outras cabeças na foto enviada sem enviá-la de novo, e as imagens prontas ficam salvas em Minhas imagens. As fotos enviadas e os resultados ficam em armazenamento privado até você pedir a exclusão ou apagar a conta (veja a [política de privacidade](/privacy)), e nunca são usados para treinar modelos.

## Como conseguir um resultado natural

- **Se possível, use o mesmo ângulo.** A nova cabeça é refeita na pose da cabeça que ela substitui, seja virada de lado, inclinada para trás ou até vista de baixo, mas uma referência com ângulo e iluminação parecidos se integra melhor.
- **Deixe a cabeça à vista.** A cabeça que será trocada deve aparecer grande o bastante, sem mãos, celular ou objetos na frente.
- **Use uma referência limpa.** O rosto deve aparecer inteiro na foto da nova cabeça.
- **Peça variações.** Várias versões da mesma troca saem um pouco diferentes. Pedir ${HEADSWAP_PRO_MAX_VARIATIONS} de uma vez e escolher a melhor costuma ser mais rápido do que refazer uma de cada vez.

## Várias pessoas na mesma foto

A [página de grupo](/headswap-pro/group.html) do ${HEADSWAP_PRO_NAME} dá uma cabeça nova a cada uma de até ${HEADSWAP_PRO_MAX_PEOPLE} pessoas numa foto, cada uma com sua referência, por ${HEADSWAP_PRO_CREDITS_PER_IMAGE} créditos por pessoa por tentativa. Lá você também pode clicar em uma pessoa só. Quem você não escolher continua exatamente como estava.

Para trocar só o rosto, o [${FACE_STUDIO_NAME}](/pt-BR/face-studio) aceita até ${FACESTUDIO_MAX_FACES} rostos em uma foto, cada um com sua referência, e tem um modo de cabeça inteira que custa ${HEAD_SWAP_CREDITS} créditos por cabeça. Quando a conta já comprou créditos, o resultado mantém a resolução original, até ${PHOTO_FACE_SWAP_MAX_SIZE}; antes disso, as fotos saem com até ${FREE_PHOTO_MAX_SIDE} px no lado maior e uma pequena marca no canto.

## Quanto custa

- ${HEADSWAP_PRO_NAME}: ${HEADSWAP_PRO_CREDITS_PER_IMAGE} créditos por imagem, o mesmo no modelo 2.0 e no 1.0. Os ${SIGNUP_GRANT_CREDITS} créditos grátis do cadastro dão para ${PRO_FREE} trocas de cabeça.
- Troca em grupo: ${HEADSWAP_PRO_CREDITS_PER_IMAGE} créditos por pessoa por tentativa; três pessoas numa tentativa custam ${HEADSWAP_PRO_CREDITS_PER_IMAGE * 3} créditos.
- A mesma cabeça em várias fotos: depois que a conta compra créditos, o [modo em lote](/headswap-pro/batch.html) coloca a cabeça em até ${HEADSWAP_PRO_BATCH_MAX} fotos seguidas, pelos mesmos ${HEADSWAP_PRO_CREDITS_PER_IMAGE} créditos por foto.
- Uma troca que falha não custa nada.
- Os resultados de uma conta que nunca comprou créditos levam uma pequena marca d'água da NanoPocket.ai. Compre créditos uma vez e os resultados seguintes saem sem marca d'água, qualquer que seja o seu saldo.

## Por que o cabelo também pode mudar

Toda troca de cabeça da NanoPocket usa um modelo de difusão. Uma ferramenta comum de troca de rosto cola só a parte interna de um novo rosto e mantém o cabelo e o contorno originais; um modelo de difusão redesenha a cabeça inteira, então o cabelo, a linha do cabelo e o formato da cabeça também podem mudar. Os detalhes estão em [Diffusion Head Swap vs GAN Face Swap](/blog/diffusion-head-swap-vs-gan-face-swap) (em inglês).

## Use rostos que você tem direito de usar

Troque o seu próprio rosto, ou um rosto que você tem permissão para usar. Não publique a troca de uma pessoa real sem o consentimento dela.

Todas as ferramentas de troca de cabeça, para foto e vídeo, estão em [/pt-BR/head-swap](/pt-BR/head-swap).`,
  },
  {
    slug: "how-to-do-a-video-head-swap",
    metaTitle: "Como fazer troca de cabeça em vídeo: Best ou Fast",
    title: "Como fazer uma troca de cabeça em vídeo: duração do clipe, Headswap Best ou Fast e créditos",
    description:
      "Como trocar a cabeça inteira, com o cabelo, em um vídeo: preparar o clipe, Headswap Best ou Fast, duração máxima, créditos e o que fazer se der errado.",
    date: DATE,
    keywords: [
      "troca de cabeça em vídeo",
      "como trocar a cabeça em um vídeo",
      "trocar cabeça em vídeo online",
      "troca de cabeça em vídeo com ia",
      "trocar cabeça em vídeo grátis",
      "headswap best ou fast",
    ],
    cta: {
      title: "Experimente trocar a cabeça em um vídeo",
      body: `Contas novas recebem ${SIGNUP_GRANT_CREDITS} créditos grátis, o suficiente para uma troca de cabeça de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos. O preço aparece antes de começar e, se o vídeo falhar, os créditos são devolvidos.`,
      href: "/pt-BR/facestudio-v",
      label: `Abrir o ${FACESTUDIO_V_NAME}`,
    },
    content: `## Resposta rápida

Abra o [${FACESTUDIO_V_NAME}](/pt-BR/facestudio-v), escolha **Headswap Best** ou **Headswap Fast**, envie um clipe curto e uma foto nítida, de frente, da nova cabeça, confira o preço e aperte **Criar vídeo**. A cabeça inteira da pessoa (rosto, cabelo e formato da cabeça) é substituída pela da foto. O corpo, a roupa, o fundo, todas as outras pessoas na cena e o som original continuam como foram gravados.

Um clipe pode ter até ${HEAD_MAX} segundos em uma conta que já comprou créditos, e até ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos em uma conta que ainda não comprou. O resultado sai em 1080p ou 4K.

## Prepare o clipe

- **Corte antes.** Só conta a parte de que você precisa. A duração é contada pelos quadros, com no máximo 30 quadros por segundo, então um clipe de 60 fps conta como se tivesse o dobro da duração.
- **Deixe a cabeça à vista.** A pessoa cuja cabeça você vai trocar deve aparecer grande no quadro, sem ficar muito tempo escondida atrás de mãos, microfone ou objetos.
- **Cuidado com a luz.** Com contraluz forte ou reflexo de lente, a troca de cabeça em vídeo pode perder o rastro da cabeça por um instante.
- **Escolha bem a referência.** Uma foto nítida, de frente, com a cabeça e o cabelo inteiros à vista funciona melhor.

## Headswap Best ou Headswap Fast

Os dois são modelos de difusão que redesenham a cabeça inteira. Os créditos abaixo valem para 1080p, uma pessoa e 30 fps; em 4K, o custo em créditos é o dobro do de 1080p, e o preço exato do seu clipe aparece antes de começar.

| | Headswap Best | Headswap Fast |
| --- | --- | --- |
| Clipe de 5 segundos | 149 créditos | 102 créditos |
| Clipe de 10 segundos | 218 créditos | 143 créditos |
| Clipe de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos, conta que nunca comprou créditos | ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} créditos | ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} créditos |
| Tempo por 100 quadros | cerca de 81 a 95 s | cerca de 42 a 60 s |

O Headswap Best é para quem quer a melhor qualidade. O Headswap Fast é cerca de 40% mais rápido e usa cerca de 35% menos créditos, com uma qualidade que pode ser um pouco menor, o que faz dele uma boa primeira tentativa em um clipe novo. Os tempos foram medidos nas nossas GPUs com os modelos já carregados e não incluem a espera na fila. Resultados dos dois lado a lado estão em [/video-head-swap](/video-head-swap) (em inglês).

## Passo a passo

1. Entre com uma conta gratuita da NanoPocket e abra o [${FACESTUDIO_V_NAME}](/pt-BR/facestudio-v).
2. Escolha Headswap Best ou Headswap Fast.
3. Envie o clipe e depois a foto da nova cabeça. Se houver várias pessoas na cena, escolha qual delas vai ser trocada.
4. Confira o preço e confirme que você tem direito de usar o rosto.
5. Aperte **Criar vídeo**. Depois de iniciada, a troca de cabeça não pode ser cancelada; os pedidos entram em uma fila, então seu clipe pode ter que esperar a vez.

## Se der errado ou ficar estranho

- **Se o vídeo falhar, você não paga nada:** os créditos são devolvidos.
- **A cabeça pisca ou some por um instante:** veja se há contraluz, reflexo ou algo passando na frente do rosto nesses quadros e, se puder, corte esses trechos.
- **A nova cabeça não se parece com a foto:** tente uma referência mais nítida e mais frontal, com o cabelo inteiro à vista.

## Vídeos grátis e a marca d'água

Contas novas recebem ${SIGNUP_GRANT_CREDITS} créditos grátis, o suficiente para uma troca de cabeça de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos. Os vídeos de uma conta que nunca comprou créditos levam uma marca d'água da NanoPocket que se move lentamente e ficam na fila atrás dos vídeos de quem já comprou. Uma compra de créditos remove a marca dos vídeos seguintes e libera a duração completa de ${HEAD_MAX} segundos.

## Precisa de mais de ${HEAD_MAX} segundos?

A troca de **rosto** em vídeo aceita até ${FACE_VIDEO_MAX} segundos. Ela mantém o cabelo e o formato da cabeça originais e muda só o rosto, o que muitas vezes basta quando as duas pessoas têm cabelos parecidos. Veja [how to swap a face in a video](/blog/how-to-swap-a-face-in-a-video) (em inglês).

## Use rostos que você tem direito de usar

O estúdio pede essa confirmação antes de cada vídeo. Não publique a troca de uma pessoa real sem a permissão dela.`,
  },
  {
    slug: "head-swap-vs-face-swap-which-to-use",
    title: "Troca de cabeça ou troca de rosto: qual usar?",
    description:
      "A troca de rosto muda o rosto e mantém o cabelo; a de cabeça muda rosto, cabelo e formato. Como escolher entre elas em fotos e vídeos, com limites e créditos.",
    date: DATE,
    keywords: [
      "troca de cabeça ou troca de rosto",
      "diferença entre troca de cabeça e troca de rosto",
      "face swap ou head swap",
      "trocar rosto e cabelo",
      "trocar rosto em foto",
      "trocar cabeça inteira",
    ],
    cta: {
      title: "Experimente as duas",
      body: `Contas novas recebem ${SIGNUP_GRANT_CREDITS} créditos grátis, e quem está logado ganha ${DAILY_FREE_FACE_SWAPS} troca de rosto grátis em foto por dia. Cada ferramenta mostra o preço antes de começar.`,
      href: "/pt-BR/head-swap",
      label: "Ver todas as ferramentas de troca de cabeça",
    },
    content: `## Resposta rápida

- A **troca de rosto** substitui o rosto e mantém tudo em volta: o cabelo, a linha do cabelo, as orelhas e o formato da cabeça originais.
- A **troca de cabeça** substitui tudo isso: o rosto, o cabelo e o formato da cabeça vêm da nova foto.

Escolha a troca de cabeça quando o cabelo ou o contorno da cabeça importarem, ou quando as duas pessoas forem muito diferentes. Escolha a troca de rosto quando o cabelo puder ficar como está, quando você quiser o resultado mais rápido e barato ou quando o vídeo tiver mais de ${HEAD_MAX} segundos.

## Lado a lado

| | Troca de rosto | Troca de cabeça |
| --- | --- | --- |
| O que muda | O rosto | Rosto, cabelo e formato da cabeça |
| Ferramenta para foto | [${FACE_STUDIO_NAME}](/pt-BR/face-studio) | [${HEADSWAP_PRO_NAME}](/pt-BR/headswap-pro), ou o modo cabeça inteira do ${FACE_STUDIO_NAME} |
| Créditos por foto | ${FACE_SWAP_CREDITS} por rosto | ${HEADSWAP_PRO_CREDITS_PER_IMAGE} por imagem (${HEADSWAP_PRO_NAME}), ${HEAD_SWAP_CREDITS} por cabeça (modo cabeça inteira) |
| Grátis em foto | ${DAILY_FREE_FACE_SWAPS} troca de rosto grátis em foto por dia, além dos créditos do cadastro | Os créditos do cadastro: ${PRO_FREE} trocas de cabeça |
| Ferramenta para vídeo | ${FACESTUDIO_V_NAME}: qualidade Fast ou Best | ${FACESTUDIO_V_NAME}: Headswap Fast ou Headswap Best |
| Duração máxima do vídeo | ${FACE_VIDEO_MAX} segundos (${FACE_VIDEO_FREE} antes da primeira compra de créditos) | ${HEAD_MAX} segundos (${FREE_VIDEO_HEAD_SWAP_SECONDS} antes da primeira compra de créditos) |

## Quando a troca de rosto é a melhor escolha

- **O cabelo deve continuar o mesmo.** Fotos com fantasia, um visual de personagem, uma foto de equipe em que cada um mantém o próprio corte.
- **Os rostos já são parecidos** no formato e na linha do cabelo, então só os traços precisam mudar.
- **O vídeo é longo.** A troca de rosto em vídeo aceita até ${FACE_VIDEO_MAX} segundos.
- **Você quer gastar menos.** Uma troca de rosto em foto custa ${FACE_SWAP_CREDITS} créditos, e uma por dia é grátis.

## Quando a troca de cabeça é a melhor escolha

- **O cabelo faz parte do visual:** outro penteado, outra cor ou outro comprimento.
- **Os formatos de cabeça são muito diferentes.** Uma troca de rosto pode parecer uma máscara quando o novo rosto fica dentro do contorno errado; a troca de cabeça redesenha o contorno também.
- **Você quer que a pessoa inteira se pareça com a foto,** não só o rosto.
- **Você quer trocar uma ou várias pessoas numa foto em grupo.** O ${HEADSWAP_PRO_NAME} encontra todo mundo na imagem e muda só a pessoa em que você clicar, ou até ${HEADSWAP_PRO_MAX_PEOPLE} pessoas de uma vez na [página de grupo](/headswap-pro/group.html).

## Por que a troca de cabeça pode mudar o cabelo

A maioria das ferramentas de troca de rosto usa GANs, que colam a parte interna de um novo rosto sobre a cabeça original. Toda troca de cabeça da NanoPocket, em foto e em vídeo, usa um modelo de difusão que redesenha a cabeça inteira na pose e na iluminação do original. É isso que permite mudar o cabelo e o formato da cabeça. [Diffusion Head Swap vs GAN Face Swap](/blog/diffusion-head-swap-vs-gan-face-swap) (em inglês) explica a diferença com mais detalhes.

## Guias passo a passo

- [Como trocar a cabeça inteira em uma foto](/pt-BR/guides/how-to-head-swap-a-photo-online)
- [Como fazer uma troca de cabeça em vídeo](/pt-BR/guides/how-to-do-a-video-head-swap)
- [How to swap a face in a video](/blog/how-to-swap-a-face-in-a-video) (em inglês)

Seja qual for a sua escolha, use um rosto só se tiver direito de usá-lo.`,
  },
];

export function ptGuideFor(slug: string): PtGuide | undefined {
  return PT_GUIDES.find((g) => g.slug === slug);
}
