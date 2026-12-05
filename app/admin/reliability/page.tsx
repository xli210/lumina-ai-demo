import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, TriangleAlert } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { Navbar } from "../../components/navbar";
import { Footer } from "../../components/footer";
import { getHolds } from "@/lib/reliability-server";
import { getBackends, getWaiting, type Backend, type Waiting } from "@/lib/queue-server";
import { settleStaleEdits } from "@/lib/imageedit-server";
import {
  REASON_LABELS,
  WINDOWS,
  classify,
  decided,
  errorRate,
  fmtRate,
  modeOf,
  parseWindow,
  releaseReason,
  successRate,
  summarise,
  summariseVendors,
  vendorOf,
  SERVICE_LABELS,
  type Group,
  type HoldRow,
  type Tally,
  type WindowKey,
} from "@/lib/reliability";

/**
 * /admin/reliability — how each hosted service is doing, by mode.
 *
 * Built from the credit holds: every render reserves credits and then captures them (it
 * was delivered) or releases them (it was not), so the table already records the service,
 * the mode and the outcome of every attempt.
 *
 * Success rate = delivered / (delivered + our failures). Renders the person cancelled or
 * walked away from, and ones nobody settled, are shown but left out of the rate: they say
 * nothing about whether the service works.
 */

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Service reliability — admin",
  robots: { index: false, follow: false, nocache: true },
};

/** Right-aligned column header, shared by every table on the page. */
const th = "px-4 py-3 text-right font-semibold text-foreground";

function rateTone(r: number | null): string {
  if (r === null) return "text-muted-foreground";
  if (r >= 0.97) return "text-emerald-500";
  if (r >= 0.9) return "text-amber-500";
  return "text-rose-500";
}

function Cell({ n, dim }: { n: number; dim?: boolean }) {
  return <td className={`px-4 py-3 text-right tabular-nums ${dim && n === 0 ? "text-muted-foreground/50" : "text-foreground"}`}>{n}</td>;
}

function Row({ g }: { g: Group }) {
  const t = g.tally;
  const sr = successRate(t);
  const er = errorRate(t);
  const total = g.mode === null;
  return (
    <tr className={`border-b border-border last:border-0 ${total ? "bg-muted/30" : ""}`}>
      <td className="px-4 py-3">
        {total ? (
          <span className="font-semibold text-foreground">{g.label}</span>
        ) : (
          <span className="pl-4 text-muted-foreground">↳ {g.mode}</span>
        )}
      </td>
      <Cell n={t.total} />
      <Cell n={t.success} />
      <Cell n={t.system_failure} dim />
      <Cell n={t.cancelled} dim />
      <Cell n={t.expired} dim />
      <Cell n={t.in_flight} dim />
      <td className={`px-4 py-3 text-right font-semibold tabular-nums ${rateTone(sr)}`}>{fmtRate(sr)}</td>
      <td className={`px-4 py-3 text-right tabular-nums ${er !== null && er > 0.03 ? "text-rose-500" : "text-muted-foreground"}`}>{fmtRate(er)}</td>
    </tr>
  );
}

function Queues({ waiting, backends, failed }: { waiting: Waiting[]; backends: Backend[]; failed: string | null }) {
  const lab = (s: string) => SERVICE_LABELS[s] ?? s;
  const late = (w: Waiting) => w.oldestMin !== null && w.oldestMin >= 15;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[360px] text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 font-semibold text-foreground">Open renders (last 24 h)</th>
              <th className="px-4 py-3 text-right font-semibold text-foreground">Open</th>
              <th className="px-4 py-3 text-right font-semibold text-foreground">Oldest</th>
            </tr>
          </thead>
          <tbody>
            {failed !== null ? (
              <tr><td colSpan={3} className="px-4 py-3 text-amber-500">{failed}</td></tr>
            ) : (
              waiting.map((w) => (
                <tr key={w.service} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-foreground">{lab(w.service)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-foreground">{w.open}</td>
                  <td className={`px-4 py-3 text-right tabular-nums ${late(w) ? "text-rose-500" : "text-muted-foreground"}`}>
                    {w.oldestMin === null ? "-" : `${w.oldestMin} min`}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="glass rounded-2xl p-4 text-sm">
        <p className="mb-2 font-semibold text-foreground">The backends</p>
        <ul className="space-y-3">
          {backends.map((b) => (
            <li key={b.name}>
              <p className="text-foreground">{b.name}</p>
              {b.note !== null ? (
                <p className="text-amber-500">{b.note}</p>
              ) : (
                <p className="tabular-nums text-muted-foreground">
                  <span className={b.inQueue !== null && b.inQueue > 5 ? "font-semibold text-rose-500" : "text-foreground"}>{b.inQueue ?? "?"}</span> in queue ·{" "}
                  <span className="text-foreground">{b.inProgress ?? "?"}</span> running
                  {b.workers !== null && Object.keys(b.workers).length > 0 && <> · workers {Object.entries(b.workers).map(([k, v]) => `${k} ${v}`).join(", ")}</>}
                  {Object.keys(b.extra).length > 0 && <> · {Object.entries(b.extra).map(([k, v]) => `${k} ${v}`).join(", ")}</>}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Failures({ rows }: { rows: HoldRow[] }) {
  const failed = rows.filter((h) => classify(h) === "system_failure").slice(0, 10);
  if (failed.length === 0) {
    return <p className="text-sm text-muted-foreground">No failed renders in this window.</p>;
  }
  return (
    <div className="glass overflow-x-auto rounded-2xl">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="px-4 py-3 font-semibold text-foreground">When (UTC)</th>
            <th className="px-4 py-3 font-semibold text-foreground">Service</th>
            <th className="px-4 py-3 font-semibold text-foreground">Mode</th>
            <th className="px-4 py-3 font-semibold text-foreground">Vendor</th>
            <th className="px-4 py-3 font-semibold text-foreground">Why</th>
            <th className="px-4 py-3 text-right font-semibold text-foreground">Credits returned</th>
            <th className="px-4 py-3 font-semibold text-foreground">Account</th>
          </tr>
        </thead>
        <tbody>
          {failed.map((h) => {
            const r = releaseReason(h);
            return (
              <tr key={h.id} className="border-b border-border last:border-0">
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-muted-foreground">
                  {new Date(h.created_at).toLocaleString("en-US", { timeZone: "UTC", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}
                </td>
                <td className="px-4 py-3 text-foreground">{SERVICE_LABELS[h.service] ?? h.service}</td>
                <td className="px-4 py-3 text-muted-foreground">{modeOf(h)}</td>
                <td className="px-4 py-3 text-muted-foreground">{vendorOf(h)}</td>
                <td className="px-4 py-3 text-foreground">
                  {REASON_LABELS[r] ?? r}
                  <span className="ml-2 font-mono text-[11px] text-muted-foreground">{r}</span>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{h.amount}</td>
                <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">{h.user_id.slice(0, 8)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** One row per GPU vendor, and one per mode inside it. */
function VendorTable({ groups, empty }: { groups: Group[]; empty: string }) {
  if (groups.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="glass overflow-x-auto rounded-2xl">
      <table className="w-full min-w-[820px] text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="px-4 py-3 font-semibold text-foreground">Vendor / mode</th>
            <th className={th}>Renders</th>
            <th className={th}>Delivered</th>
            <th className={th}>Failed</th>
            <th className={th}>Cancelled</th>
            <th className={th}>Expired</th>
            <th className={th}>Running</th>
            <th className={th}>Success</th>
            <th className={th}>Error</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => (
            <Row key={`${g.service}-${g.mode ?? "total"}`} g={g} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Reasons({ groups }: { groups: Group[] }) {
  const totals: Tally["reasons"] = {};
  for (const g of groups) {
    if (g.mode !== null) continue;
    for (const [k, v] of Object.entries(g.tally.reasons)) totals[k] = (totals[k] ?? 0) + v;
  }
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {entries.map(([k, v]) => (
        <li key={k} className="rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground">
          {REASON_LABELS[k] ?? k} <span className="font-semibold tabular-nums">× {v}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function ReliabilityPage({ searchParams }: { searchParams: Promise<{ w?: string }> }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/admin/reliability");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "admin") redirect("/account");

  const { w } = await searchParams;
  const win: WindowKey = parseWindow(w);

  let rows: HoldRow[] = [];
  let truncated = false;
  let failure: string | null = null;
  try {
    // So "Running" means running: a SpotEdit edit whose page was closed is otherwise settled only when someone returns.
    await settleStaleEdits(20).catch((err: unknown) => {
      console.error("[reliability] settling stale edits failed:", err instanceof Error ? err.message : err);
    });
    ({ rows, truncated } = await getHolds(win));
  } catch (err: unknown) {
    failure = err instanceof Error ? err.message : "Unknown error";
    console.error("[admin/reliability] failed:", failure);
  }

  let waiting: Waiting[] = [];
  let waitingFailed: string | null = null;
  const backendsP = getBackends().catch(() => [] as Backend[]);
  try {
    waiting = await getWaiting();
  } catch (err: unknown) {
    waitingFailed = err instanceof Error ? err.message : "Unknown error";
  }
  const backends = await backendsP;

  const groups = summarise(rows);
  const noVendors = { groups: [] as Group[], ownToCloud: 0, cloudToOwn: 0 };
  let vendors = noVendors;
  let headswapVendors = noVendors;
  let vendorsFailed: string | null = null;
  try {
    vendors = summariseVendors(rows);
    headswapVendors = summariseVendors(rows, "headswap-pro");
  } catch (err: unknown) {
    vendorsFailed = err instanceof Error ? err.message : "Unknown error";
    console.error("[admin/reliability] vendor tables failed:", vendorsFailed);
  }
  const overall = groups.filter((g) => g.mode === null);
  const sum = overall.reduce(
    (a, g) => ({ total: a.total + g.tally.total, success: a.success + g.tally.success, fail: a.fail + g.tally.system_failure }),
    { total: 0, success: 0, fail: 0 }
  );
  const overallRate = sum.success + sum.fail === 0 ? null : sum.success / (sum.success + sum.fail);

  return (
    <main className="relative min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-28">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Admin Console
        </Link>
        <h1 className="mt-3 text-3xl font-bold text-foreground">Service reliability</h1>
        <p className="mt-1 text-muted-foreground">How many renders each service and mode ran, and how many were delivered.</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {(Object.keys(WINDOWS) as WindowKey[]).map((k) => (
            <Link
              key={k}
              href={`/admin/reliability?w=${k}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                k === win ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {WINDOWS[k].label}
            </Link>
          ))}
        </div>

        {failure !== null ? (
          <div className="glass mt-8 flex items-start gap-3 rounded-2xl p-6">
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <p className="font-medium text-foreground">Could not load the renders</p>
              <p className="mt-1 text-sm text-muted-foreground">{failure}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="glass rounded-2xl p-5">
                <p className="text-sm text-muted-foreground">Renders, {WINDOWS[win].label.toLowerCase()}</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{sum.total}</p>
                <p className="mt-1.5 text-xs text-muted-foreground">attempts that reserved credits</p>
              </div>
              <div className="glass rounded-2xl p-5">
                <p className="text-sm text-muted-foreground">Success rate</p>
                <p className={`mt-1 text-2xl font-bold tabular-nums ${rateTone(overallRate)}`}>{fmtRate(overallRate)}</p>
                <p className="mt-1.5 text-xs text-muted-foreground">{sum.success} delivered of {sum.success + sum.fail} that finished</p>
              </div>
              <div className="glass rounded-2xl p-5">
                <p className="text-sm text-muted-foreground">Failed on our side</p>
                <p className={`mt-1 text-2xl font-bold tabular-nums ${sum.fail > 0 ? "text-rose-500" : "text-foreground"}`}>{sum.fail}</p>
                <p className="mt-1.5 text-xs text-muted-foreground">credits were returned automatically</p>
              </div>
            </div>

            <h2 className="mb-1 mt-10 text-xl font-bold text-foreground">Queues now</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Live, whatever the window above. Open renders are reservations not yet settled; a long wait on the oldest means a job is stuck or a GPU is slow to start. The backends are RunPod&apos;s own counts (images), the studio&apos;s queue (video), and each GPU vendor the studio sends video to.
            </p>
            <Queues waiting={waiting} backends={backends} failed={waitingFailed} />

            <h2 className="mb-1 mt-10 text-xl font-bold text-foreground">By service and mode</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Success rate is delivered ÷ (delivered + failed on our side). Cancelled and expired renders are listed but left out of the rate.
            </p>
            {groups.length === 0 ? (
              <p className="text-sm text-muted-foreground">No renders in this window.</p>
            ) : (
              <div className="glass overflow-x-auto rounded-2xl">
                <table className="w-full min-w-[820px] text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="px-4 py-3 font-semibold text-foreground">Service / mode</th>
                      <th className={th}>Renders</th>
                      <th className={th}>Delivered</th>
                      <th className={th}>Failed</th>
                      <th className={th}>Cancelled</th>
                      <th className={th}>Expired</th>
                      <th className={th}>Running</th>
                      <th className={th}>Success</th>
                      <th className={th}>Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groups.map((g) => (
                      <Row key={`${g.service}-${g.mode ?? "total"}`} g={g} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {truncated && (
              <p className="mt-2 text-xs text-amber-500">This window holds more than 20,000 renders; the oldest are left out.</p>
            )}

            <h2 className="mb-1 mt-10 text-xl font-bold text-foreground">Video FaceSwap by GPU vendor</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              A video counts for the vendor that finished it. The lab GPU was the RTX 5090 until 2026-11-11 and is an RTX 4090 since 2026-11-13. Handed from the lab GPU to RunPod: <span className={vendors.ownToCloud > 0 ? "font-semibold text-rose-500" : "text-foreground"}>{vendors.ownToCloud}</span> (delivered, so not failures above, but each is a fault of the lab GPU&apos;s). Moved from RunPod&apos;s queue to the lab GPU: <span className="text-foreground">{vendors.cloudToOwn}</span>.
            </p>
            {vendorsFailed !== null && <p className="mb-2 text-sm text-amber-500">Vendor tables could not be worked out: {vendorsFailed}</p>}
            <VendorTable groups={vendors.groups} empty="No videos in this window." />

            <h2 className="mb-1 mt-10 text-xl font-bold text-foreground">HeadSwap Pro by GPU vendor</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              From the gateway&apos;s job id: a swap the lab worker took (RTX 5090 GPU 0 until 2026-11-11, RTX 4090 GPU 1 since 2026-11-13) counts for the lab GPU, even when the lab handed it on to RunPod; the rest went straight to RunPod. A swap that never reached a job has no vendor. Group swaps (one job per person) and free accounts&apos; swaps that waited in the line (since 2026-12-04) have their own rows, because their job id does not say where they ran.
              Rows inside each vendor, and HeadSwap Pro&apos;s rows in the tables above, are split by model (Nano HeadSwap Pro 1.0 or 2.0, the default since 2026-12-04) and by page (one person, group, batch). Swaps reserved before the 1.0 / 2.0 pages went live (15:20 PT on 2026-12-04) all ran on 1.0; those from then until reservations recorded the model (19:29 PT) say &ldquo;Pro 1.0 or 2.0 (not recorded)&rdquo;; a later one with &ldquo;Model not recorded&rdquo; came from a tool page left open from before. A group job (id starting g-) counts as Group even when the page was not recorded.
            </p>
            <VendorTable groups={headswapVendors.groups} empty="No HeadSwap Pro swaps in this window." />

            <h2 className="mb-3 mt-10 text-xl font-bold text-foreground">Why renders failed</h2>
            <Reasons groups={groups} />
            {overall.every((g) => decided(g.tally) === g.tally.success) && <p className="text-sm text-muted-foreground">No failures to explain.</p>}

            <h2 className="mb-3 mt-10 text-xl font-bold text-foreground">Latest failures</h2>
            <Failures rows={rows} />

            <p className="mt-10 text-xs text-muted-foreground">
              Read from the credit holds, so it covers renders that were paid for in credits. Video FaceSwap 2.5 Online records its mode only on renders started after this was added; earlier ones show as &ldquo;Mode not recorded&rdquo;, and its vendor only since the RTX 5090 was split out; a render still running or never settled has no vendor yet. An
              &ldquo;expired&rdquo; render was never settled by the page, so it may have finished or failed; it is not counted either way. Generated {new Date().toLocaleString("en-US", { timeZone: "UTC" })} UTC.
            </p>
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}
