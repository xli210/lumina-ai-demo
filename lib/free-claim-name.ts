import type { createAdminClient } from "@/lib/supabase/admin";
import { numberedNameWindowMs, sameNameOtherNumber } from "@/lib/farm-rules";

/** A limit so that a bad reply cannot keep this looping (as in lib/free-claim-alias.ts). */
const MAX_PAGES = 50;
const PER_PAGE = 1000;
const LONGEST_WINDOW_MS = numberedNameWindowMs("x".repeat(64));

/**
 * True when an account whose address is the same name with another number at the end (same domain) was opened close to this one
 * and already had the free credits. The rule itself is sameNameOtherNumber in lib/farm-rules.ts.
 *
 * auth.users can only be read page by page, newest first: reading stops at the first page that reaches back past the longest window,
 * so one page is normally enough. If the pages ever come in another order, they are all read.
 */
export async function numberedNameOfClaimedAccount(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
  email: string | null | undefined,
  createdAt: string | null | undefined
): Promise<boolean> {
  const mine = Date.parse(createdAt ?? "");
  if (!email || !Number.isFinite(mine) || numberedNameWindowMs(email) === 0) return false;

  const sameName: string[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: PER_PAGE });
    if (error) throw new Error(`listUsers failed: ${error.message}`);
    const users = data.users;
    for (const user of users) {
      const theirs = Date.parse(user.created_at);
      if (user.id !== userId && theirs <= mine && sameNameOtherNumber(email, user.email, mine - theirs)) sameName.push(user.id);
    }
    if (users.length < PER_PAGE) break;
    const first = Date.parse(users[0].created_at);
    const last = Date.parse(users[users.length - 1].created_at);
    if (first > last && last < mine - LONGEST_WINDOW_MS) break;
  }
  if (sameName.length === 0) return false;

  const { data, error } = await supabase
    .from("free_credit_claims")
    .select("user_id")
    .in("user_id", sameName)
    .in("outcome", ["granted", "grandfathered"])
    .limit(1);
  if (error) throw new Error(`free claim lookup failed: ${error.message}`);
  const refuse = (data ?? []).length > 0;
  if (refuse) console.warn("[free-claim] free credits withheld: the same name with another number already had them");
  return refuse;
}
