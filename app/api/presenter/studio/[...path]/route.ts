import { NextResponse } from "next/server";

import { bearerToken, studioConfig, verifyStudioToken } from "@/lib/facestudio-v-server";
import { allowedStudioCall, presenterBodyOk, presenterIsOpen } from "@/lib/presenter";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * /api/presenter/studio/<path> -> the video studio's /api/<path>, for the AI Presenter page on this site.
 *
 * The studio only answers its own pages (same origin, its sign-in cookie). This route is how a page on nanopocket.ai reaches it:
 * the person's studio token is checked here, the studio's access key is added here (it never reaches the browser), and only
 * the presenter's own calls pass (lib/presenter.ts allowedStudioCall): its catalogue, a quote, a run, and following or stopping
 * a job. A quote or a run must be for the presenter. Billing is not done here: the page reserves and settles through
 * /api/facestudio-v/{hold,job,settle} exactly as the studio's own page does, and the studio checks the reservation's token.
 */
async function forward(request: Request, ctx: { params: Promise<{ path: string[] }> }): Promise<NextResponse> {
  const headers = { "cache-control": "no-store" };
  if (!presenterIsOpen()) return NextResponse.json({ error: "AI Presenter is not open yet." }, { status: 404, headers });
  const path = ((await ctx.params).path ?? []).join("/");
  if (!allowedStudioCall(request.method, path)) return NextResponse.json({ error: "Not found." }, { status: 404, headers });
  // The catalogue (presenters, voices, limits) is shown to visitors who are not signed in yet; everything else needs the token.
  if (!(request.method === "GET" && path === "presenter") && !verifyStudioToken(bearerToken(request))) {
    return NextResponse.json({ error: "Your sign-in has expired. Please reload the page." }, { status: 401, headers });
  }
  const cfg = studioConfig();
  if (!cfg) return NextResponse.json({ error: "The studio is being set up. Please try again in a few minutes." }, { status: 503, headers });

  let body: string | undefined;
  if (request.method === "POST" && (path === "quote" || path === "run")) {
    let parsed: unknown = null;
    try {
      parsed = await request.json();
    } catch {
      /* refused below */
    }
    if (!presenterBodyOk(parsed)) return NextResponse.json({ error: "This page only makes presenter videos." }, { status: 400, headers });
    body = JSON.stringify(parsed);
  }

  const fwd: Record<string, string> = { cookie: `studio_auth=${cfg.key}` };
  if (body !== undefined) fwd["content-type"] = "application/json";
  const ip = request.headers.get("x-real-ip") || (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (ip) fwd["x-forwarded-for"] = ip; // (the studio counts some limits per visitor; without this every visitor would be this server)

  let r: Response;
  try {
    r = await fetch(`${cfg.origin}/api/${path}`, {
      method: request.method,
      headers: fwd,
      body: request.method === "POST" ? body ?? "{}" : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
  } catch {
    return NextResponse.json({ error: "The studio did not answer. Please try again in a moment." }, { status: 502, headers });
  }
  const text = await r.text();
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    json = { error: `The studio answered ${r.status}.` };
  }
  return NextResponse.json(json, { status: r.status, headers });
}

export const GET = forward;
export const POST = forward;
