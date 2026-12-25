import { PresenterLaunchPage, presenterMetadata } from "./launch-page";

// The English AI Presenter page. The layout is in ./launch-page.tsx, the generator in ./generator.tsx, the words in ./copy.ts;
// translations live at /<locale>/ai-presenter (app/[locale]/ai-presenter/page.tsx). A 404 when NEXT_PUBLIC_PRESENTER_SITE=0.

export const dynamic = "force-dynamic";
export const metadata = presenterMetadata("en");

export default function AiPresenterPage() {
  return <PresenterLaunchPage locale="en" />;
}
