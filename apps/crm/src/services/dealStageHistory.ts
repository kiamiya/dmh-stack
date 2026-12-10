import type { SupabaseClient } from "@supabase/supabase-js";

/** Ligne du journal des étapes d'une opportunité (migration 060). */
export interface DealStageChangeRow {
  id: string;
  deal_id: string;
  old_stage_name: string | null;
  new_stage_name: string | null;
  changed_by: string | null;
  changed_at: string;
}

export async function listDealStageHistory(client: SupabaseClient, dealId: string): Promise<DealStageChangeRow[]> {
  const { data, error } = await client
    .from("deal_stage_history")
    .select("id, deal_id, old_stage_name, new_stage_name, changed_by, changed_at")
    .eq("deal_id", dealId)
    .order("changed_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as DealStageChangeRow[];
}
