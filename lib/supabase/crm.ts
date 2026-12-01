import type { SupabaseClient } from "@supabase/supabase-js";

export async function syncCrmContact(supabase: SupabaseClient, countSignIn = false) {
  const { error } = await supabase.rpc("sync_crm_contact", { p_count_sign_in: countSignIn });
  if (error) {
    console.error("CRM contact sync failed", { code: error.code, message: error.message });
    return false;
  }
  return true;
}
