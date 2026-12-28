import type { AppLocale } from "@/lib/i18n/locales";
import { FREE_APP_LIMITS, FREE_APP_LIMITS_UI, type FreeAppKey } from "@/lib/free-app-limits-copy";

/** "Where it fits and where it fails" on a translated free desktop app page (words: lib/free-app-limits-copy.ts). */
export function FreeAppLimits({ app, locale }: { app: FreeAppKey; locale: Exclude<AppLocale, "en"> }) {
  const ui = FREE_APP_LIMITS_UI[locale];
  const c = FREE_APP_LIMITS[app][locale];
  return (
    <section className="px-6 pb-14">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground">{ui.heading}</h2>
        <p className="mb-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">{ui.lead}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-base font-semibold text-foreground">{ui.best}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
              {c.best.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-base font-semibold text-foreground">{ui.not}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
              {c.not.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
        </div>
        <h3 className="mt-8 text-lg font-semibold text-foreground">{ui.limits}</h3>
        <dl className="mt-3 grid gap-4 sm:grid-cols-2">
          {c.limits.map(([t, b]) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-5">
              <dt className="text-sm font-semibold text-foreground">{t}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
