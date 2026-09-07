import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { EstimateSnapshot } from "@/lib/estimate-snapshot";

export interface SaveEstimateInput {
  projectName: string;
  mode: string;
  currency: string;
  customSymbol: string;
  totalArea: number;
  tilesToBuy: number;
  boxesRequired: number;
  totalCost: number;
  snapshot: EstimateSnapshot;
}

export interface SavedEstimateRow {
  id: string;
  project_name: string;
  mode: string;
  currency: string;
  custom_symbol: string;
  total_area: number;
  tiles_to_buy: number;
  boxes_required: number;
  total_cost: number;
  snapshot: EstimateSnapshot;
  created_at: string;
}

export const saveEstimate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: SaveEstimateInput) => input)
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("saved_estimates")
      .insert({
        user_id: context.userId,
        project_name: data.projectName?.trim() || "Untitled project",
        mode: data.mode,
        currency: data.currency,
        custom_symbol: data.customSymbol ?? "",
        total_area: data.totalArea,
        tiles_to_buy: Math.round(data.tilesToBuy),
        boxes_required: Math.round(data.boxesRequired),
        total_cost: data.totalCost,
        snapshot: data.snapshot as never,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

export const listEstimates = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("saved_estimates")
      .select(
        "id, project_name, mode, currency, custom_symbol, total_area, tiles_to_buy, boxes_required, total_cost, snapshot, created_at",
      )
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as SavedEstimateRow[];
  });

export const getEstimate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("saved_estimates")
      .select(
        "id, project_name, mode, currency, custom_symbol, total_area, tiles_to_buy, boxes_required, total_cost, snapshot, created_at",
      )
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (row ?? null) as unknown as SavedEstimateRow | null;
  });

export const deleteEstimate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("saved_estimates")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
