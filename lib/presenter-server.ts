import "server-only";

import { createHash, randomUUID } from "node:crypto";

/**
 * Where a person's presenter uploads go in storage (the R2_DOWNLOADS bucket the site already lets browsers PUT to, as My faces does):
 * presenter/input/<16 hex of sha256(user id)>/<date>-<uuid>.<ext>. The folder is tied to the account, so the import route can tell a key
 * the person was given from anybody else's, without keeping a list. The studio fetches the file once; the page then deletes it.
 */
export const PRESENTER_INPUT_ROOT = "presenter/input";

export function presenterUserFolder(userId: string): string {
  return `${PRESENTER_INPUT_ROOT}/${createHash("sha256").update(userId).digest("hex").slice(0, 16)}/`;
}

export function presenterUploadKey(userId: string, ext: string, now = new Date()): string {
  const day = now.toISOString().slice(0, 10).replace(/-/g, "");
  return `${presenterUserFolder(userId)}${day}-${randomUUID()}.${ext}`;
}

/** A key this account was given: its own folder, one plain file name, nothing that climbs out. */
export function presenterKeyIsTheirs(userId: string, key: unknown): key is string {
  if (typeof key !== "string") return false;
  const folder = presenterUserFolder(userId);
  return key.startsWith(folder) && /^[0-9]{8}-[0-9a-f-]{36}\.[a-z0-9]{2,5}$/.test(key.slice(folder.length));
}
