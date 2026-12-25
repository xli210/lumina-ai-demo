import { NextResponse } from "next/server";

import { bearerToken, verifyStudioToken } from "@/lib/facestudio-v-server";
import { isUploadKind, PRESENTER_UPLOAD, presenterIsOpen } from "@/lib/presenter";
import { presenterKeyIsTheirs, presenterUploadKey } from "@/lib/presenter-server";
import { presignR2Delete, presignR2Put, r2DownloadsConfig } from "@/lib/r2-sign";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 15;

const UPLOAD_TTL_SECONDS = 15 * 60;
const headers = { "cache-control": "no-store" };

/**
 * POST   /api/presenter/upload {kind: video|image|audio, content_type, size} -> {url, key, headers}: a presigned PUT, so the browser puts the
 *        file in storage itself (a phone video is far over what this server may receive). Then /api/presenter/import hands it to the studio.
 * DELETE /api/presenter/upload {key}: the page is done with its upload (the studio has its own copy): removed from storage.
 * Both need the person's studio token (Authorization: Bearer); the key is in a folder tied to their account (lib/presenter-server.ts).
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!presenterIsOpen()) return NextResponse.json({ error: "AI Presenter is not open yet." }, { status: 404, headers });
  const uid = verifyStudioToken(bearerToken(request));
  if (!uid) return NextResponse.json({ error: "Your sign-in has expired. Please reload the page." }, { status: 401, headers });
  const cfg = r2DownloadsConfig();
  if (!cfg) return NextResponse.json({ error: "Uploads are being set up. Please try again in a few minutes." }, { status: 503, headers });
  let b: { kind?: unknown; content_type?: unknown; size?: unknown } = {};
  try {
    b = (await request.json()) as typeof b;
  } catch {
    /* refused below */
  }
  if (!isUploadKind(b.kind)) return NextResponse.json({ error: "Unknown upload." }, { status: 400, headers });
  const rule = PRESENTER_UPLOAD[b.kind];
  const ct = typeof b.content_type === "string" ? b.content_type.toLowerCase() : "";
  const ext = rule.types[ct];
  if (!ext) return NextResponse.json({ error: "Please use a supported file type.", code: "bad_type" }, { status: 400, headers });
  const size = Number(b.size);
  if (!Number.isFinite(size) || size <= 0) return NextResponse.json({ error: "That file is empty." }, { status: 400, headers });
  if (size > rule.maxBytes) {
    return NextResponse.json({ error: `That file is too large (at most ${Math.round(rule.maxBytes / 1048576)} MB).`, code: "too_big" }, { status: 413, headers });
  }
  const key = presenterUploadKey(uid, ext);
  return NextResponse.json({ url: presignR2Put(cfg, key, { expiresIn: UPLOAD_TTL_SECONDS }), key, headers: { "Content-Type": ct } }, { headers });
}

export async function DELETE(request: Request): Promise<NextResponse> {
  if (!presenterIsOpen()) return NextResponse.json({ error: "AI Presenter is not open yet." }, { status: 404, headers });
  const uid = verifyStudioToken(bearerToken(request));
  if (!uid) return NextResponse.json({ error: "Your sign-in has expired. Please reload the page." }, { status: 401, headers });
  const cfg = r2DownloadsConfig();
  let b: { key?: unknown } = {};
  try {
    b = (await request.json()) as typeof b;
  } catch {
    /* refused below */
  }
  if (!cfg || !presenterKeyIsTheirs(uid, b.key)) return NextResponse.json({ error: "Not found." }, { status: 404, headers });
  try {
    await fetch(presignR2Delete(cfg, b.key, { expiresIn: 60 }), { method: "DELETE", signal: AbortSignal.timeout(10000) });
  } catch {
    /* storage's own expiry takes it later */
  }
  return NextResponse.json({ ok: true }, { headers });
}
