import { NextResponse } from "next/server";

import { bearerToken, studioConfig, verifyStudioToken } from "@/lib/facestudio-v-server";
import { isUploadKind, presenterIsOpen } from "@/lib/presenter";
import { presenterKeyIsTheirs } from "@/lib/presenter-server";
import { presignR2Get, r2DownloadsConfig } from "@/lib/r2-sign";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const headers = { "cache-control": "no-store" };

/**
 * POST /api/presenter/import {key, kind, name?} -> {job}: the studio fetches the person's upload from storage (a read link made here, an hour long)
 * and takes it in, in the background. The page follows GET /api/presenter/studio/jobs/<job>; its result says {kind, id, ...} (a video's own check
 * in "problem", a photo's "face", a recording's "seconds"). Only a key from this account's own folder is accepted, so nobody can hand the
 * studio someone else's file, and the studio itself fetches from our storage only.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!presenterIsOpen()) return NextResponse.json({ error: "AI Presenter is not open yet." }, { status: 404, headers });
  const uid = verifyStudioToken(bearerToken(request));
  if (!uid) return NextResponse.json({ error: "Your sign-in has expired. Please reload the page." }, { status: 401, headers });
  const studio = studioConfig();
  const r2 = r2DownloadsConfig();
  if (!studio || !r2) return NextResponse.json({ error: "The studio is being set up. Please try again in a few minutes." }, { status: 503, headers });
  let b: { key?: unknown; kind?: unknown; name?: unknown } = {};
  try {
    b = (await request.json()) as typeof b;
  } catch {
    /* refused below */
  }
  if (!isUploadKind(b.kind) || !presenterKeyIsTheirs(uid, b.key)) return NextResponse.json({ error: "Not found." }, { status: 404, headers });
  const name = typeof b.name === "string" ? b.name.slice(0, 120) : undefined;
  const fwd: Record<string, string> = { cookie: `studio_auth=${studio.key}`, "content-type": "application/json" };
  const ip = request.headers.get("x-real-ip") || (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (ip) fwd["x-forwarded-for"] = ip;
  let r: Response;
  try {
    r = await fetch(`${studio.origin}/api/presenter/fetch`, {
      method: "POST",
      headers: fwd,
      body: JSON.stringify({ kind: b.kind, url: presignR2Get(r2, b.key, { expiresIn: 3600 }), name }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    return NextResponse.json({ error: "The studio did not answer. Please try again in a moment." }, { status: 502, headers });
  }
  let json: unknown;
  try {
    json = await r.json();
  } catch {
    json = { error: `The studio answered ${r.status}.` };
  }
  return NextResponse.json(json, { status: r.status, headers });
}
