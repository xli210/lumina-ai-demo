"use server";

import { createClient } from "@/lib/supabase/server";
import { isProUseCase } from "@/lib/pro-member";

/**
 * Save the answer to "What do you mostly use NanoPocket for?" from the Pro card in /account.
 *
 * Kept in the account's own metadata (no table): pro_use_case and when it was given. Read it with
 * `select raw_user_meta_data->>'pro_use_case' from auth.users`.
 */
export async function saveProUseCase(useCase: string): Promise<{ ok: boolean }> {
  if (!isProUseCase(useCase)) return { ok: false };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  const { error } = await supabase.auth.updateUser({
    data: { pro_use_case: useCase, pro_use_case_at: new Date().toISOString() },
  });
  if (error) {
    console.error("[pro] saving the use case failed:", error.message);
    return { ok: false };
  }
  return { ok: true };
}
